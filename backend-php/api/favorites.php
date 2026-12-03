<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/db.php';

$userId = requireAuth();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare(
        'SELECT l.* FROM favorites f JOIN pg_listings l ON l.id = f.pg_id WHERE f.user_id = ? ORDER BY f.created_at DESC'
    );
    $stmt->execute([$userId]);
    echo json_encode(['favorites' => $stmt->fetchAll()]);
    exit;
}

if ($method === 'POST') {
    $body = readJsonBody();
    $pgId = (int) ($body['pg_id'] ?? 0);
    if ($pgId <= 0) {
        http_response_code(422);
        echo json_encode(['error' => 'Valid pg_id required.']);
        exit;
    }
    $stmt = $pdo->prepare('INSERT IGNORE INTO favorites (user_id, pg_id) VALUES (?, ?)');
    $stmt->execute([$userId, $pgId]);
    echo json_encode(['saved' => true]);
    exit;
}

if ($method === 'DELETE') {
    $pgId = (int) ($_GET['pg_id'] ?? 0);
    $stmt = $pdo->prepare('DELETE FROM favorites WHERE user_id = ? AND pg_id = ?');
    $stmt->execute([$userId, $pgId]);
    echo json_encode(['removed' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed.']);
