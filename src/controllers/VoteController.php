<?php
namespace Controllers;

class VoteController {
    static function vote(): void {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');

        $creatorId = filter_input(INPUT_POST, 'creator_id', FILTER_VALIDATE_INT);
        if (!$creatorId || $creatorId < 1) {
            http_response_code(400);
            echo json_encode(['ok' => 0, 'msg' => 'ID kreator tidak valid']);
            return;
        }

        // Store only a one-way fingerprint, not the raw IP address or user agent.
        $source = ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . ($_SERVER['HTTP_USER_AGENT'] ?? '');
        $fingerprint = hash('sha256', $source);

        try {
            \Models\Vote::insert($creatorId, $fingerprint);
            echo json_encode(['ok' => 1]);
        } catch (\PDOException $e) {
            if ($e->getCode() === '23000') {
                http_response_code(409);
                echo json_encode(['ok' => 0, 'msg' => 'Dukungan untuk kreator ini sudah diberikan hari ini']);
                return;
            }
            throw $e;
        }
    }
}
