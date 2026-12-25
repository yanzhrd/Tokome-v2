<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/topup.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    out(405, ['error' => 'Metode tidak diizinkan.']);
}

// Hanya pengguna yang sudah login (ditentukan dari sesi server).
$userId = account_current_user_id();
if ($userId === null) {
    out(401, ['error' => 'Silakan login dengan Google untuk mengisi saldo DOMPETME.']);
}
// Perlindungan CSRF / origin yang sama dengan aksi pengguna login lainnya.
if (!account_check_csrf(true)) {
    out(403, ['error' => 'Sesi tidak valid. Muat ulang halaman lalu coba lagi.']);
}
if (account_read_user($userId) === null) {
    out(401, ['error' => 'Silakan login dengan Google untuk mengisi saldo DOMPETME.']);
}

$in = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($in)) {
    out(400, ['error' => 'Format permintaan tidak valid.']);
}

// Nominal divalidasi di server, bukan hanya di browser.
[$amount, $err] = topup_validate_amount($in['amount'] ?? null);
if ($amount === null) {
    out(400, ['error' => $err, 'rules' => topup_rules()]);
}

// Pembuatan pembayaran iPaymu wajib punya konfigurasi iPaymu yang lengkap.
tokome_require_payment_config();

$id = 'TOP-' . strtoupper(bin2hex(random_bytes(8)));
$siteUrl = rtrim($cfg['site_url'], '/');
$returnUrl = $siteUrl . '/index.html?topup_id=' . rawurlencode($id);

$dir = topup_dir();
if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
    out(500, ['error' => 'Penyimpanan isi ulang tidak dapat dibuat.']);
}

// Catatan isi ulang disimpan SEBELUM pembayaran dibuat, supaya notifikasi yang datang
// cepat selalu menemukan catatannya.
$topup = [
    'id'       => $id,
    'kind'     => 'wallet_topup',
    'user_id'  => $userId,
    'amount'   => $amount,
    'status'   => 'pending',
    'credited' => false,
    'created'  => date('c'),
    'updated'  => date('c'),
];
$file = topup_path($id);
if ($file === null || !tokome_store_write_json($file, $topup)) {
    out(500, ['error' => 'Gagal menyimpan data isi ulang.']);
}

$res = ipaymu('/payment', [
    'product'     => ['Isi Ulang Saldo DOMPETME'],
    'qty'         => ['1'],
    'price'       => [(string) $amount],
    'description' => ['Isi ulang saldo DOMPETME ' . $id],
    'returnUrl'   => $returnUrl,
    'notifyUrl'   => $siteUrl . '/api/notification.php',
    'cancelUrl'   => $returnUrl,
    'referenceId' => $id,
]);

$status = (int) ($res['Status'] ?? 0);
$redirectUrl = is_string($res['Data']['Url'] ?? null) ? $res['Data']['Url'] : '';
$sessionId = is_string($res['Data']['SessionID'] ?? null) ? $res['Data']['SessionID'] : null;

if ($status !== 200 || $redirectUrl === '') {
    $topup['status'] = 'failed';
    $topup['create_failed'] = true;
    $topup['updated'] = date('c');
    tokome_store_write_json($file, $topup);
    out(502, ['error' => 'Isi ulang belum dapat diproses oleh layanan pembayaran resmi. Silakan coba lagi beberapa saat lagi atau hubungi CS.']);
}

if ($sessionId !== null) {
    $topup['ipaymu_session_id'] = $sessionId;
    $topup['updated'] = date('c');
    tokome_store_write_json($file, $topup);
}

out(200, [
    'topup_id'     => $id,
    'amount'       => $amount,
    'redirect_url' => $redirectUrl,
]);
