<?php
declare(strict_types=1);

/**
 * Runtime configuration for the optional PHP backend.
 * Set these values in the hosting provider's environment/secrets panel.
 */
$env = static function (string $name, string $default = ''): string {
    $value = getenv($name);
    return ($value === false || $value === '') ? $default : $value;
};

define('DB_HOST', $env('DB_HOST'));
define('DB_PORT', $env('DB_PORT', '3306'));
define('DB_NAME', $env('DB_NAME'));
define('DB_USER', $env('DB_USER'));
define('DB_PASS', $env('DB_PASS'));
define('BASE_URL', rtrim($env('APP_BASE_URL'), '/'));

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}
