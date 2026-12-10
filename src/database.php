<?php
declare(strict_types=1);

/**
 * Return one shared PDO connection for the request.
 * No placeholder credentials are used: missing configuration fails closed.
 */
function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    foreach (['DB_HOST', 'DB_NAME', 'DB_USER'] as $required) {
        if (!defined($required) || constant($required) === '') {
            throw new RuntimeException('Database configuration is incomplete. Set DB_HOST, DB_NAME, and DB_USER in the server environment.');
        }
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        DB_HOST,
        DB_PORT,
        DB_NAME
    );

    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}
