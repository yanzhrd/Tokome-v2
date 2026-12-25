<?php
declare(strict_types=1);

/**
 * TOKOME - Penyimpanan data terenkripsi (AES-256-GCM lewat ekstensi PHP openssl).
 *
 * Data yang dienkripsi (semuanya satu tingkat di atas public_html):
 *  - tokome_orders/TKM-*.json   data pesanan
 *  - tokome_users/g*.json       data pengguna dan saldo DOMPETME
 *  - tokome_sessions/*.json     sesi login
 *  - tokome_orders/digiflazz.log dan tokome_orders/dompetme.log
 *
 * Format file di disk: "TOKOMEENC1:" + base64( IV 12 byte | tag 16 byte | ciphertext ).
 * Nama file tetap berekstensi .json agar kompatibel, tetapi isinya bukan JSON lagi.
 *
 * Kunci: tokome_secret.key (32 byte acak) di folder yang sama dengan tokome_config.php,
 * dibuat otomatis saat pertama dibutuhkan, izin 0600.
 *
 * Aturan keamanan:
 *  - Bila kunci hilang padahal sudah ada data terenkripsi, kunci baru TIDAK dibuat.
 *    Pembacaan/penulisan gagal dan error dicatat, sehingga data lama tidak tertimpa.
 *  - Data lama yang masih berupa JSON biasa tetap bisa dibaca, lalu ditulis ulang
 *    dalam bentuk terenkripsi saat disimpan berikutnya.
 *  - Semua pembaca/penulis memakai fungsi di file ini.
 *
 * File ini hanya boleh di-include, tidak dipanggil langsung.
 */

const TOKOME_ENC_PREFIX = 'TOKOMEENC1:';
const TOKOME_ENC_CIPHER = 'aes-256-gcm';

function tokome_crypto_root(): string {
    global $root;
    if (isset($root) && is_string($root) && $root !== '') {
        return $root;
    }
    return dirname(__DIR__, 2);
}

function tokome_crypto_key_path(): string {
    return tokome_crypto_root() . '/tokome_secret.key';
}

function tokome_crypto_log(string $message): void {
    error_log('TOKOME enkripsi: ' . $message);
    $f = tokome_crypto_root() . '/tokome_crypto_error.log';
    @file_put_contents($f, '[' . date('c') . '] ' . $message . PHP_EOL, FILE_APPEND | LOCK_EX);
    @chmod($f, 0600);
}

function tokome_crypto_is_encrypted(string $raw): bool {
    return strncmp($raw, TOKOME_ENC_PREFIX, strlen(TOKOME_ENC_PREFIX)) === 0;
}

/** Apakah sudah ada data terenkripsi yang tersimpan? */
function tokome_crypto_encrypted_data_exists(): bool {
    $base = tokome_crypto_root();
    $files = [];
    foreach (['tokome_orders', 'tokome_orders/topups', 'tokome_users', 'tokome_sessions'] as $d) {
        foreach (glob($base . '/' . $d . '/*') ?: [] as $f) {
            if (is_file($f)) {
                $files[] = $f;
            }
        }
    }
    foreach ($files as $f) {
        $h = @fopen($f, 'rb');
        if ($h === false) {
            continue;
        }
        $head = (string) fread($h, strlen(TOKOME_ENC_PREFIX));
        fclose($h);
        if (tokome_crypto_is_encrypted($head)) {
            return true;
        }
    }
    return false;
}

function tokome_crypto_read_key_file(string $path): ?string {
    $raw = @file_get_contents($path);
    if (!is_string($raw)) {
        return null;
    }
    $raw = trim($raw);
    if (strlen($raw) === 64 && ctype_xdigit($raw)) {
        $bin = hex2bin($raw);
        return $bin === false ? null : $bin;
    }
    if (strlen($raw) === 32) {
        return $raw;
    }
    return null;
}

/**
 * Ambil kunci enkripsi. Mengembalikan 32 byte kunci, atau null bila tidak aman dipakai.
 */
function tokome_crypto_key(): ?string {
    static $cached = null;
    static $failed = false;
    if ($cached !== null) {
        return $cached;
    }
    if ($failed) {
        return null;
    }

    $path = tokome_crypto_key_path();
    if (is_file($path)) {
        $k = tokome_crypto_read_key_file($path);
        if ($k === null) {
            tokome_crypto_log('tokome_secret.key ada tetapi isinya tidak valid. Kunci tidak diganti; data tidak dibaca/ditulis.');
            $failed = true;
            return null;
        }
        $cached = $k;
        return $cached;
    }

    if (!function_exists('openssl_encrypt') || !in_array(TOKOME_ENC_CIPHER, openssl_get_cipher_methods(), true)) {
        tokome_crypto_log('Ekstensi PHP openssl / AES-256-GCM tidak tersedia.');
        $failed = true;
        return null;
    }

    $lockPath = tokome_crypto_root() . '/.tokome_secret.lock';
    $lp = @fopen($lockPath, 'c');
    if ($lp === false || !flock($lp, LOCK_EX)) {
        if ($lp !== false) {
            fclose($lp);
        }
        tokome_crypto_log('Tidak dapat mengunci pembuatan kunci enkripsi.');
        return null;
    }
    @chmod($lockPath, 0600);
    try {
        // Periksa ulang setelah mendapat kunci (proses lain mungkin baru membuatnya).
        clearstatcache(true, $path);
        if (is_file($path)) {
            $k = tokome_crypto_read_key_file($path);
            if ($k === null) {
                tokome_crypto_log('tokome_secret.key ada tetapi isinya tidak valid. Kunci tidak diganti.');
                $failed = true;
                return null;
            }
            $cached = $k;
            return $cached;
        }

        if (tokome_crypto_encrypted_data_exists()) {
            tokome_crypto_log('tokome_secret.key TIDAK DITEMUKAN padahal ada data terenkripsi. Kunci baru tidak dibuat agar data lama tidak tertimpa. Kembalikan tokome_secret.key dari cadangan.');
            $failed = true;
            return null;
        }

        $k = random_bytes(32);
        $tmp = $path . '.tmp.' . bin2hex(random_bytes(4));
        if (@file_put_contents($tmp, bin2hex($k) . "\n") === false) {
            tokome_crypto_log('Kunci enkripsi tidak dapat ditulis di ' . dirname($path) . '.');
            $failed = true;
            return null;
        }
        @chmod($tmp, 0600);
        if (!@rename($tmp, $path)) {
            @unlink($tmp);
            tokome_crypto_log('Kunci enkripsi tidak dapat disimpan.');
            $failed = true;
            return null;
        }
        @chmod($path, 0600);
        $cached = $k;
        return $cached;
    } finally {
        flock($lp, LOCK_UN);
        fclose($lp);
    }
}

function tokome_crypto_encrypt(string $plain): ?string {
    $key = tokome_crypto_key();
    if ($key === null) {
        return null;
    }
    $iv = random_bytes(12);
    $tag = '';
    $ct = openssl_encrypt($plain, TOKOME_ENC_CIPHER, $key, OPENSSL_RAW_DATA, $iv, $tag, '', 16);
    if ($ct === false || strlen($tag) !== 16) {
        tokome_crypto_log('Gagal mengenkripsi data.');
        return null;
    }
    return TOKOME_ENC_PREFIX . base64_encode($iv . $tag . $ct);
}

function tokome_crypto_decrypt(string $blob): ?string {
    $key = tokome_crypto_key();
    if ($key === null) {
        return null;
    }
    $bin = base64_decode(trim(substr($blob, strlen(TOKOME_ENC_PREFIX))), true);
    if ($bin === false || strlen($bin) < 28) {
        tokome_crypto_log('Data terenkripsi rusak (format).');
        return null;
    }
    $iv = substr($bin, 0, 12);
    $tag = substr($bin, 12, 16);
    $ct = substr($bin, 28);
    $plain = openssl_decrypt($ct, TOKOME_ENC_CIPHER, $key, OPENSSL_RAW_DATA, $iv, $tag);
    if ($plain === false) {
        tokome_crypto_log('Gagal mendekripsi data (kunci salah atau data diubah).');
        return null;
    }
    return $plain;
}

/**
 * Ubah isi mentah file menjadi teks JSON/teks asli.
 * Mengembalikan [status, teks] dengan status: 'encrypted' | 'plain' | 'empty' | 'error'.
 */
function tokome_store_unwrap(string $raw): array {
    if (trim($raw) === '') {
        return ['empty', ''];
    }
    if (tokome_crypto_is_encrypted(ltrim($raw))) {
        $plain = tokome_crypto_decrypt(ltrim($raw));
        return $plain === null ? ['error', ''] : ['encrypted', $plain];
    }
    return ['plain', $raw];
}

/** Baca file JSON (terenkripsi atau JSON lama). Null bila tidak ada / tidak bisa dibaca. */
function tokome_store_read_json(string $file): ?array {
    if (!is_file($file)) {
        return null;
    }
    $fp = @fopen($file, 'rb');
    if ($fp === false) {
        return null;
    }
    $locked = flock($fp, LOCK_SH);
    $raw = (string) stream_get_contents($fp);
    if ($locked) {
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    [$st, $text] = tokome_store_unwrap($raw);
    if ($st === 'error' || $st === 'empty') {
        return null;
    }
    $data = json_decode($text, true);
    return is_array($data) ? $data : null;
}

/** Tulis file JSON dalam bentuk terenkripsi (tulis file sementara lalu rename = atomik). */
function tokome_store_write_json(string $file, array $data): bool {
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        return false;
    }
    $blob = tokome_crypto_encrypt($json);
    if ($blob === null) {
        return false;
    }
    $tmp = $file . '.tmp.' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, $blob, LOCK_EX) === false) {
        @unlink($tmp);
        return false;
    }
    @chmod($tmp, 0600);
    if (!@rename($tmp, $file)) {
        @unlink($tmp);
        return false;
    }
    @chmod($file, 0600);
    return true;
}

/**
 * Tulis ulang isi file yang sedang dikunci (handle terbuka 'c+'/'r+').
 * Mengembalikan false bila enkripsi gagal; dalam hal itu isi lama TIDAK diubah.
 */
function tokome_store_rewrite_locked($fp, array $data): bool {
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        return false;
    }
    $blob = tokome_crypto_encrypt($json);
    if ($blob === null) {
        return false;
    }
    ftruncate($fp, 0);
    rewind($fp);
    $n = fwrite($fp, $blob);
    fflush($fp);
    return $n === strlen($blob);
}

/** Tambahkan satu baris ke file log, disimpan terenkripsi. Log lama berupa teks biasa ikut dienkripsi. */
function tokome_store_append_log(string $file, string $line): bool {
    $fp = @fopen($file, 'c+');
    if ($fp === false) {
        return false;
    }
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        return false;
    }
    $raw = (string) stream_get_contents($fp);
    [$st, $text] = tokome_store_unwrap($raw);
    if ($st === 'error') {
        // Jangan timpa log terenkripsi yang tidak bisa dibuka (misalnya kunci hilang).
        flock($fp, LOCK_UN);
        fclose($fp);
        return false;
    }
    $blob = tokome_crypto_encrypt($text . $line);
    if ($blob === null) {
        flock($fp, LOCK_UN);
        fclose($fp);
        return false;
    }
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, $blob);
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    @chmod($file, 0600);
    return true;
}
