<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/db.php';

$userId = requireAuth();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare(
        'SELECT i.*, l.name AS listing_name, l.city
         FROM inquiries i JOIN pg_listings l ON l.id = i.pg_id
         WHERE i.user_id = ? ORDER BY i.created_at DESC'
    );
    $stmt->execute([$userId]);
    echo json_encode(['inquiries' => $stmt->fetchAll()]);
    exit;
}

if ($method === 'POST') {
    $body = readJsonBody();
    $pgId = (int) ($body['pg_id'] ?? 0);
    $fullName = trim((string) ($body['full_name'] ?? ''));
    $phone = trim((string) ($body['phone'] ?? ''));
    $email = filter_var(trim((string) ($body['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $moveIn = trim((string) ($body['move_in_date'] ?? ''));
    $occupancy = in_array($body['occupancy_type'] ?? '', ['Single Sharing', 'Double Sharing', 'Triple Sharing'], true)
        ? $body['occupancy_type']
        : 'Double Sharing';
    $message = trim((string) ($body['message'] ?? ''));

    if ($pgId <= 0 || strlen($fullName) < 2 || strlen($phone) < 8 || !$email || strlen($message) < 5) {
        http_response_code(422);
        echo json_encode(['error' => 'Please provide complete inquiry details.']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO inquiries (user_id, pg_id, full_name, phone, email, move_in_date, occupancy_type, message)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$userId, $pgId, $fullName, $phone, $email, $moveIn, $occupancy, $message]);
    http_response_code(201);
    echo json_encode(['id' => (int) $pdo->lastInsertId()]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed.']);
