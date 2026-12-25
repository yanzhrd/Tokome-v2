<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/topup.php';

// Hanya membaca status. Endpoint ini TIDAK PERNAH menambah saldo;
// saldo hanya bertambah dari notifikasi iPaymu yang sah (api/notification.php).

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    out(405, ['error' => 'Metode tidak diizinkan.']);
}

$userId = account_current_user_id();
if ($userId === null) {
    out(401, ['error' => 'Silakan login untuk melihat status isi ulang.']);
}

$id = is_string($_GET['topup_id'] ?? null) ? strtoupper(trim($_GET['topup_id'])) : '';
$file = topup_path($id);
$t = ($file !== null && is_file($file)) ? tokome_store_read_json($file) : null;
if (!is_array($t) || !is_string($t['user_id'] ?? null) || !hash_equals($userId, $t['user_id'])) {
    out(404, ['error' => 'Isi ulang tidak ditemukan.']);
}

$pub = topup_public($t);
$pub['balance'] = wallet_balance($userId);
out(200, $pub);
