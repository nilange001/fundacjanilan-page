<?php
// `config/keys.php` 

$supabaseUrl = getenv('SUPABASE_URL') ?: null;
$supabaseKey = getenv('SUPABASE_SERVICE_KEY') ?: null;

$localConfig = __DIR__ . '/../config/keys.php';
if (file_exists($localConfig)) {
    require $localConfig;
    if (empty($supabaseUrl) && !empty($SUPABASE_URL)) {
        $supabaseUrl = $SUPABASE_URL;
    }
    if (empty($supabaseKey) && !empty($SUPABASE_SERVICE_KEY)) {
        $supabaseKey = $SUPABASE_SERVICE_KEY;
    }
}

if (!$supabaseUrl || !$supabaseKey) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Supabase configuration not set on server.']);
    exit;
}

$body = file_get_contents('php://input');
if ($body === false) {
    http_response_code(400);
    echo json_encode(['error' => 'No request body']);
    exit;
}

$ch = curl_init(rtrim($supabaseUrl, '/') . '/rest/v1/zgloszenia');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'apikey: ' . $supabaseKey,
    'Authorization: Bearer ' . $supabaseKey,
    'Prefer: return=representation'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if ($response === false) {
    $err = curl_error($ch);
    curl_close($ch);
    error_log('Supabase proxy error: ' . $err);
    http_response_code(502);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Proxy error communicating with Supabase']);
    exit;
}

curl_close($ch);

http_response_code($httpCode ?: 200);
header('Content-Type: application/json');
echo $response;
