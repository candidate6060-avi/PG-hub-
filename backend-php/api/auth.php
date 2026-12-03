<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/db.php';

$action = $_GET['action'] ?? '';
$body = readJsonBody();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'register') {
    $name = trim((string) ($body['full_name'] ?? ''));
    $email = filter_var(trim((string) ($body['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $password = (string) ($body['password'] ?? '');
    $role = in_array($body['role'] ?? 'student', ['student', 'owner'], true) ? $body['role'] : 'student';

    if (strlen($name) < 2 || !$email || strlen($password) < 8) {
        http_response_code(422);
        echo json_encode(['error' => 'Valid name, email, and 8+ character password required.']);
        exit;
    }

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare('INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)');
    try {
        $stmt->execute([$name, $email, $hash, $role]);
        $userId = (int) $pdo->lastInsertId();
        session_regenerate_id(true);
        $_SESSION['user_id'] = $userId;
        echo json_encode(['user' => ['id' => $userId, 'full_name' => $name, 'email' => $email, 'role' => $role]]);
    } catch (PDOException $e) {
        http_response_code(409);
        echo json_encode(['error' => 'Email is already registered.']);
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'login') {
    $email = filter_var(trim((string) ($body['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $password = (string) ($body['password'] ?? '');

    if (!$email || $password === '') {
        http_response_code(422);
        echo json_encode(['error' => 'Email and password are required.']);
        exit;
    }

    $stmt = $pdo->prepare('SELECT id, full_name, email, password_hash, role FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid email or password.']);
        exit;
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    unset($user['password_hash']);
    echo json_encode(['user' => $user]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $action === 'logout') {
    session_destroy();
    echo json_encode(['ok' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Unsupported method or action.']);
