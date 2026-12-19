<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Allow from frontend domain
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Simple .env parser
function loadEnv($path) {
    if (!file_exists($path)) return;
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        list($name, $value) = explode('=', $line, 2);
        $_ENV[trim($name)] = trim($value);
    }
}

// Load .env from parent directory
loadEnv(__DIR__ . '/../.env');

$keyId = $_ENV['RAZORPAY_KEY_ID'] ?? '';
$keySecret = $_ENV['RAZORPAY_KEY_SECRET'] ?? '';

if (!$keyId || !$keySecret) {
    http_response_code(500);
    echo json_encode(['error' => 'Razorpay keys not configured']);
    exit;
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);
$amount = $input['amount'] ?? 0;
$currency = $input['currency'] ?? 'INR';
$receipt = $input['receipt'] ?? 'receipt_' . time();

if ($amount < 100) {
    http_response_code(400);
    echo json_encode(['error' => 'Amount must be at least 100 paise']);
    exit;
}

// Create order via cURL
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, 'https://api.razorpay.com/v1/orders');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
    'amount' => $amount,
    'currency' => $currency,
    'receipt' => $receipt
]));
curl_setopt($ch, CURLOPT_USERPWD, $keyId . ':' . $keySecret);
curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
// For shared hosting compatibility if SSL bundle is missing
curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, 0);

$response = curl_exec($ch);
$httpcode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if (curl_errno($ch)) {
    http_response_code(500);
    echo json_encode(['error' => 'cURL Error: ' . curl_error($ch)]);
    curl_close($ch);
    exit;
}
curl_close($ch);

if ($httpcode !== 200) {
    http_response_code($httpcode);
    echo $response ? $response : json_encode(['error' => 'Razorpay API failed with HTTP ' . $httpcode]);
    exit;
}

$orderData = json_decode($response, true);
$orderData['key_id'] = $keyId;
echo json_encode($orderData);
