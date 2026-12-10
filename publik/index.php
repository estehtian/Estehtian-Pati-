<?php
declare(strict_types=1);

require_once __DIR__ . '/../src/config.php';
require_once __DIR__ . '/../src/database.php';
require_once __DIR__ . '/../src/auth.php';
require_once __DIR__ . '/../src/helpers.php';
require_once __DIR__ . '/../src/middleware.php';

spl_autoload_register(static function (string $class): void {
    $prefixes = [
        'Controllers\\' => __DIR__ . '/../src/controllers/',
        'Models\\' => __DIR__ . '/../src/models/',
    ];

    foreach ($prefixes as $prefix => $directory) {
        if (strncmp($class, $prefix, strlen($prefix)) !== 0) {
            continue;
        }
        $name = str_replace('\\', '/', substr($class, strlen($prefix)));
        $path = $directory . $name . '.php';
        if (is_file($path)) {
            require_once $path;
        }
        return;
    }
});

$route = trim((string)($_GET['route'] ?? 'home'), '/');
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($route === '' && $method === 'GET') {
    $route = 'home';
}

if ($route === 'home' && $method === 'GET') {
    Controllers\HomeController::index();
} elseif ($route === 'register' && $method === 'GET') {
    Controllers\AuthController::registerForm();
} elseif ($route === 'register' && $method === 'POST') {
    Controllers\AuthController::register();
} elseif ($route === 'login' && $method === 'GET') {
    Controllers\AuthController::loginForm();
} elseif ($route === 'login' && $method === 'POST') {
    Controllers\AuthController::login();
} elseif ($route === 'logout' && $method === 'POST') {
    Controllers\AuthController::logout();
} elseif ($route === 'dashboard' && $method === 'GET') {
    \Middleware\auth();
    Controllers\HomeController::dashboard();
} elseif ($route === 'video/submit' && $method === 'POST') {
    \Middleware\auth();
    Controllers\VideoController::submit();
} elseif ($route === 'vote' && $method === 'POST') {
    Controllers\VoteController::vote();
} else {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo '404 - Halaman tidak ditemukan';
}
