<?php
declare(strict_types=1);

/**
 * TOKOME - Isi ulang saldo DOMPETME lewat iPaymu.
 *
 * Alur:
 *  1. Pengguna login memilih nominal di Profil Saya. api/topup_create.php membuat
 *     pembayaran iPaymu (API v2 redirect) dan mengembalikan redirect_url.
 *  2. Pembeli memilih metode (VA, QRIS, e-wallet, kartu, sesuai yang aktif di akun iPaymu)
 *     di halaman iPaymu.
 *  3. Saldo HANYA bertambah saat notifikasi iPaymu yang tanda tangannya sah menyatakan
 *     lunas DAN nominal yang dibayar sama dengan nominal isi ulang. Halaman kembali
 *     dari browser (api/topup_status.php) hanya membaca status, tidak pernah mengkredit.
 *  4. Setiap isi ulang dikreditkan paling banyak satu kali, walaupun notifikasi berulang.
 *
 * Isi ulang BUKAN pembelian produk: tidak pernah dikirim ke Digiflazz dan tidak masuk
 * riwayat pembelian produk. Catatannya disimpan di tokome_orders/topups/TOP-*.json
 * (satu tingkat di atas public_html, terenkripsi lewat store.php).
 *
 * File ini hanya boleh di-include, tidak dipanggil langsung.
 */

require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/wallet.php';

const TOPUP_MIN = 10000;
const TOPUP_MAX = 1000000;
const TOPUP_STEP = 1000;
const TOPUP_PRESETS = [10000, 20000, 50000, 100000, 200000, 500000];

function topup_dir(): string {
    global $root;
    return $root . '/tokome_orders/topups';
}

function topup_path(string $id): ?string {
    if (!preg_match('/^TOP-[A-F0-9]{16}$/', $id)) {
        return null;
    }
    return topup_dir() . '/' . $id . '.json';
}

function topup_rules(): array {
    return [
        'min'     => TOPUP_MIN,
        'max'     => TOPUP_MAX,
        'step'    => TOPUP_STEP,
        'presets' => TOPUP_PRESETS,
    ];
}

/**
 * Validasi nominal di server. Hanya bilangan bulat (angka JSON atau teks digit).
 * Mengembalikan [nominal|null, pesan error].
 */
function topup_validate_amount($v): array {
    $rp = static fn(int $n): string => 'Rp ' . number_format($n, 0, ',', '.');
    $range = 'Nominal isi ulang harus ' . $rp(TOPUP_MIN) . ' sampai ' . $rp(TOPUP_MAX) . ', kelipatan ' . $rp(TOPUP_STEP) . '.';
    if (is_int($v)) {
        $n = $v;
    } elseif (is_string($v) && preg_match('/^[0-9]{1,9}$/', trim($v))) {
        $n = (int) trim($v);
    } else {
        return [null, 'Nominal isi ulang tidak valid. ' . $range];
    }
    if ($n < TOPUP_MIN || $n > TOPUP_MAX || $n % TOPUP_STEP !== 0) {
        return [null, $range];
    }
    return [$n, ''];
}

function topup_status_public(array $t): array {
    $st = (string) ($t['status'] ?? 'pending');
    if ($st === 'paid' && !empty($t['credited'])) {
        return ['paid', 'Berhasil'];
    }
    if ($st === 'paid') {
        return ['review', 'Dibayar · Perlu Bantuan'];
    }
    if ($st === 'failed') {
        return ['failed', 'Gagal / Kedaluwarsa'];
    }
    return ['pending', 'Menunggu Pembayaran'];
}

/** Bentuk isi ulang yang boleh dilihat pemiliknya. */
function topup_public(array $t): array {
    [$s, $l] = topup_status_public($t);
    return [
        'id'        => (string) ($t['id'] ?? ''),
        'amount'    => (int) ($t['amount'] ?? 0),
        'status'    => $s,
        'label'     => $l,
        'credited'  => !empty($t['credited']),
        'channel'   => (string) ($t['payment_channel'] ?? ''),
        'created'   => (string) ($t['created'] ?? ''),
        'paid_at'   => (string) ($t['paid_at'] ?? ''),
    ];
}

/** Semua isi ulang milik satu pengguna, terbaru dulu. */
function topup_list_for_user(string $userId): array {
    $out = [];
    foreach (glob(topup_dir() . '/TOP-*.json') ?: [] as $f) {
        $t = tokome_store_read_json($f);
        if (!is_array($t) || !is_string($t['user_id'] ?? null) || !hash_equals($userId, $t['user_id'])) {
            continue;
        }
        $out[] = topup_public($t);
    }
    usort($out, static fn(array $a, array $b): int => strcmp($b['created'], $a['created']));
    return $out;
}

/**
 * Proses notifikasi iPaymu untuk satu isi ulang. Dipanggil HANYA setelah tanda tangan
 * notifikasi diverifikasi oleh notification.php.
 */
function topup_handle_notification(string $id, array $n): void {
    $file = topup_path($id);
    if ($file === null || !is_file($file)) {
        out(404, ['error' => 'Isi ulang tidak ditemukan.']);
    }

    $fp = @fopen($file, 'c+');
    if ($fp === false || !flock($fp, LOCK_EX)) {
        if (is_resource($fp)) {
            fclose($fp);
        }
        out(500, ['error' => 'Gagal membuka data isi ulang.']);
    }
    $raw = (string) stream_get_contents($fp);
    [$state, $text] = tokome_store_unwrap($raw);
    $t = $state === 'error' ? null : json_decode($text, true);
    if (!is_array($t) || !isset($t['amount'], $t['user_id']) || ($t['kind'] ?? '') !== 'wallet_topup') {
        flock($fp, LOCK_UN);
        fclose($fp);
        out(500, ['error' => 'Data isi ulang rusak.']);
    }

    $callbackSid = is_string($n['sid'] ?? null) ? trim($n['sid']) : '';
    if (!empty($t['ipaymu_session_id']) && $callbackSid !== '' && !hash_equals((string) $t['ipaymu_session_id'], $callbackSid)) {
        flock($fp, LOCK_UN);
        fclose($fp);
        out(400, ['error' => 'Session ID tidak cocok.']);
    }

    // Nominal: prioritaskan sub_total (nominal bersih), lalu amount, lalu total. Harus sama persis.
    $checkAmount = null;
    foreach (['sub_total', 'amount', 'total'] as $k) {
        if (isset($n[$k]) && is_numeric($n[$k])) {
            $checkAmount = (float) $n[$k];
            break;
        }
    }
    $amount = (int) $t['amount'];
    if ($checkAmount === null || abs($checkAmount - (float) $amount) > 0.001) {
        flock($fp, LOCK_UN);
        fclose($fp);
        wallet_log($id . ' notifikasi isi ulang ditolak: nominal tidak cocok.');
        out(400, ['error' => 'Nominal tidak cocok.']);
    }

    $statusText = strtolower(is_string($n['status'] ?? null) ? trim($n['status']) : '');
    $statusCode = isset($n['status_code']) && is_numeric($n['status_code']) ? (int) $n['status_code'] : null;
    $txStatusCode = isset($n['transaction_status_code']) && is_numeric($n['transaction_status_code'])
        ? (int) $n['transaction_status_code']
        : $statusCode;

    $paid = $txStatusCode === 1 || $txStatusCode === 6 || $statusCode === 1 || $statusCode === 6 || $statusText === 'berhasil';
    $failed = $txStatusCode === 3 || $statusText === 'refund' ||
        in_array($txStatusCode, [-2, 2, 4, 5], true) ||
        in_array($statusCode, [-2, 2, 4, 5], true) ||
        in_array($statusText, ['expired', 'gagal', 'failed', 'cancel', 'cancelled'], true);

    $wasPaid = ($t['status'] ?? '') === 'paid';
    if ($paid) {
        $t['status'] = 'paid';
        if (empty($t['paid_at'])) {
            $t['paid_at'] = date('c');
        }
    } elseif ($failed && !$wasPaid) {
        $t['status'] = 'failed';
    }
    if (isset($n['trx_id']) && (is_numeric($n['trx_id']) || is_string($n['trx_id']))) {
        $t['ipaymu_trx_id'] = (string) $n['trx_id'];
    }
    if ($statusText !== '') {
        $t['ipaymu_status'] = $statusText;
    }
    if (is_string($n['via'] ?? null) && $n['via'] !== '') {
        $t['payment_method'] = $n['via'];
    }
    if (is_string($n['channel'] ?? null) && $n['channel'] !== '') {
        $t['payment_channel'] = $n['channel'];
    }

    // Kredit saldo sekali saja. Penanda 'credited' disimpan di file isi ulang ini,
    // dan pemeriksaan duplikat juga dilakukan di mutasi pengguna.
    if (($t['status'] ?? '') === 'paid' && empty($t['credited'])) {
        $userId = (string) $t['user_id'];
        $res = wallet_credit_topup($userId, $id, $amount);
        if ($res === 'ok' || $res === 'already') {
            $t['credited'] = true;
            $t['credited_at'] = date('c');
            unset($t['credit_error']);
            wallet_log($id . ' isi ulang DOMPETME ' . $amount . ' dikreditkan.');
        } else {
            $t['credit_error'] = true;
            wallet_log($id . ' PERLU PEMERIKSAAN: isi ulang dibayar tetapi saldo tidak dapat dikreditkan.');
        }
    }

    $t['updated'] = date('c');
    $written = tokome_store_rewrite_locked($fp, $t);
    @chmod($file, 0600);
    flock($fp, LOCK_UN);
    fclose($fp);
    if (!$written) {
        out(500, ['error' => 'Gagal menyimpan data isi ulang.']);
    }

    // Tidak ada pengiriman ke Digiflazz untuk isi ulang.
    out(200, ['ok' => true, 'status' => $t['status'], 'credited' => !empty($t['credited'])]);
}
