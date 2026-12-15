<?php
/* =====================================================================
   visita.php — CONTA UMA VISITA AO SITE
   ---------------------------------------------------------------------
   Chamado em segundo plano pelo js/contador.js toda vez que alguém
   abre o site. Não mostra nada na tela.
   Guarda: dia + código anônimo do visitante + quantas páginas abriu.
   ===================================================================== */

require __DIR__ . '/includes/nucleo.php';

// Responde "204 = ok, sem conteúdo" para o navegador não esperar nada
http_response_code(204);
header('Cache-Control: no-store');

// Só aceita o envio feito pelo próprio site (POST) e ignora robôs
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || gt_eh_robo()) exit;

try {
    $pdo = gt_banco();
    if ($pdo) {
        // Primeira visita do dia dessa pessoa: cria a linha. Se já existe: soma +1 página.
        $pdo->prepare("INSERT INTO visitas (dia, visitante, paginas) VALUES (?, ?, 1)
                       ON DUPLICATE KEY UPDATE paginas = paginas + 1")
            ->execute([date('Y-m-d'), gt_visitante()]);
    }
} catch (Throwable $e) {
    // Erro no contador não afeta o site
}

if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
gt_relatorio_se_preciso();
