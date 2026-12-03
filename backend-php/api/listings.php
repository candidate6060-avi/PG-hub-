<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $city = trim((string) ($_GET['city'] ?? ''));
    $pgType = trim((string) ($_GET['pg_type'] ?? ''));
    $minRent = isset($_GET['min_rent']) ? (int) $_GET['min_rent'] : 0;
    $maxRent = isset($_GET['max_rent']) ? (int) $_GET['max_rent'] : 200000;
    $search = trim((string) ($_GET['q'] ?? ''));

    $sql = 'SELECT l.*, GROUP_CONCAT(DISTINCT a.name ORDER BY a.name) AS amenity_list
            FROM pg_listings l
            LEFT JOIN pg_amenities pa ON pa.pg_id = l.id
            LEFT JOIN amenities a ON a.id = pa.amenity_id
            WHERE l.monthly_rent BETWEEN ? AND ?';
    $params = [$minRent, $maxRent];

    if ($city !== '') {
        $sql .= ' AND LOWER(l.city) = LOWER(?)';
        $params[] = $city;
    }
    if (in_array($pgType, ['Boys PG', 'Girls PG', 'Co-living'], true)) {
        $sql .= ' AND l.pg_type = ?';
        $params[] = $pgType;
    }
    if ($search !== '') {
        $sql .= ' AND (l.name LIKE ? OR l.locality LIKE ? OR l.city LIKE ?)';
        $like = "%{$search}%";
        array_push($params, $like, $like, $like);
    }

    $sql .= ' GROUP BY l.id ORDER BY l.featured DESC, l.rating DESC';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    echo json_encode(['listings' => $stmt->fetchAll()]);
    exit;
}

if ($method === 'POST') {
    $ownerId = requireAuth();
    $body = readJsonBody();

    $name = trim((string) ($body['name'] ?? ''));
    $city = trim((string) ($body['city'] ?? ''));
    $locality = trim((string) ($body['locality'] ?? ''));
    $address = trim((string) ($body['address'] ?? ''));
    $pgType = (string) ($body['pg_type'] ?? 'Co-living');
    $rent = (int) ($body['monthly_rent'] ?? 0);
    $deposit = (int) ($body['security_deposit'] ?? 0);
    $description = trim((string) ($body['description'] ?? ''));

    if ($name === '' || $city === '' || $rent < 1500 || !in_array($pgType, ['Boys PG', 'Girls PG', 'Co-living'], true)) {
        http_response_code(422);
        echo json_encode(['error' => 'Invalid listing payload.']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO pg_listings (owner_id, name, city, locality, address, pg_type, monthly_rent, security_deposit, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$ownerId, $name, $city, $locality, $address, $pgType, $rent, $deposit, $description]);
    http_response_code(201);
    echo json_encode(['id' => (int) $pdo->lastInsertId()]);
    exit;
}

if ($method === 'DELETE') {
    $ownerId = requireAuth();
    $id = (int) ($_GET['id'] ?? 0);
    $stmt = $pdo->prepare('DELETE FROM pg_listings WHERE id = ? AND owner_id = ?');
    $stmt->execute([$id, $ownerId]);
    echo json_encode(['deleted' => $stmt->rowCount() > 0]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed.']);
