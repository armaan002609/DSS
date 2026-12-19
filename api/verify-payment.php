<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Robust .env parser
function loadEnv($path) {
    if (!file_exists($path)) return;
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        if (strpos($line, '=') !== false) {
            list($name, $value) = explode('=', $line, 2);
            $_ENV[trim($name)] = trim($value, " \t\n\r\0\x0B\"'");
        }
    }
}

// Load .env from parent directory
loadEnv(__DIR__ . '/../.env');

$keySecret = $_ENV['RAZORPAY_KEY_SECRET'] ?? '';

if (!$keySecret) {
    http_response_code(500);
    echo json_encode(['error' => 'Razorpay keys not configured']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$razorpay_order_id = trim($input['razorpay_order_id'] ?? '');
$razorpay_payment_id = trim($input['razorpay_payment_id'] ?? '');
$razorpay_signature = trim($input['razorpay_signature'] ?? '');

if (!$razorpay_order_id || !$razorpay_payment_id || !$razorpay_signature) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing payment details']);
    exit;
}

// Forensic Logging for Troubleshooting
$logData = [
    'time' => date('Y-m-d H:i:s'),
    'input' => $input,
    'secret_masked' => substr($keySecret, 0, 4) . '...' . substr($keySecret, -4),
    'secret_full_len' => strlen($keySecret)
];
file_put_contents(__DIR__ . '/logs/verify_' . time() . '_' . $razorpay_payment_id . '.log', json_encode($logData, JSON_PRETTY_PRINT));

// Signature generation: order_id + "|" + payment_id
$payload = $razorpay_order_id . '|' . $razorpay_payment_id;
$generated_signature = hash_hmac('sha256', $payload, $keySecret);

if (hash_equals($generated_signature, $razorpay_signature)) {
    echo json_encode(['status' => 'success', 'message' => 'Payment verified successfully']);
} else {
    http_response_code(400);
    echo json_encode([
        'status' => 'failure', 
        'error' => 'Signature mismatch',
        'debug' => [
            'payload' => $payload,
            'received' => $razorpay_signature,
            'expected' => $generated_signature,
            'secret_hint' => substr($keySecret, 0, 4) . '...' . substr($keySecret, -4)
        ]
    ]);
}
