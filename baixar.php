<?php
/* =====================================================================
   baixar.php — CONTA CADA DOWNLOAD E ENTREGA O ARQUIVO
   ---------------------------------------------------------------------
   Você não precisa mexer nos links do site: o .htaccess desvia
   automaticamente todo pedido de arquivo da pasta downloads/
   (.exe, .gtfw, .pdf, .zip, .bin, .hex) para cá.

   Funciona assim:
     1) registra o download no banco (qual arquivo, dia, de onde veio)
     2) manda o navegador (ou o GTmanager) para o arquivo de verdade,
        com "?c=1" no fim — o .htaccess deixa esse passar direto,
        e o próprio servidor entrega o arquivo (rápido, com retomada).

   Se o banco estiver fora do ar, o download acontece do mesmo jeito.
   ===================================================================== */

require __DIR__ . '/includes/nucleo.php';

// Nome do arquivo pedido, relativo à pasta downloads/ (ex.: "firmware/ECU68_Firmware_1.0.0.gtfw")
$arquivo = (string)($_GET['f'] ?? '');

// Segurança: aceita só nomes simples, sem "..", e que existam de verdade na pasta downloads/
$valido = preg_match('#^[A-Za-z0-9_\-./ ]+$#', $arquivo)
       && strpos($arquivo, '..') === false
       && is_file(__DIR__ . '/downloads/' . $arquivo);

if (!$valido) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Arquivo não encontrado.';
    exit;
}

// 1) Registra o download (robôs de busca não contam)
try {
    $pdo = gt_banco();
    if ($pdo && !gt_eh_robo()) {
        $visitante = gt_visitante();
        // Evita contar duas vezes a mesma pessoa baixando o mesmo arquivo em menos de 10 minutos
        // (alguns navegadores e programas pedem o arquivo duas vezes)
        $rep = $pdo->prepare("SELECT 1 FROM downloads WHERE visitante = ? AND arquivo = ? AND quando > ? LIMIT 1");
        $rep->execute([$visitante, $arquivo, date('Y-m-d H:i:s', time() - 600)]);
        if (!$rep->fetchColumn()) {
            $pdo->prepare("INSERT INTO downloads (quando, dia, arquivo, tipo, origem, visitante) VALUES (?, ?, ?, ?, ?, ?)")
                ->execute([date('Y-m-d H:i:s'), date('Y-m-d'), $arquivo, gt_tipo_arquivo($arquivo), gt_origem(), $visitante]);
        }
    }
} catch (Throwable $e) {
    // Erro no contador nunca impede o download
}

// 2) Manda para o arquivo de verdade (302 = redirecionamento temporário, não fica guardado no navegador)
$partes = array_map('rawurlencode', explode('/', $arquivo));
header('Cache-Control: no-store');
header('Location: /downloads/' . implode('/', $partes) . '?c=1', true, 302);

// 3) Aproveita para conferir se já é hora de mandar o relatório diário
if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();   // libera o visitante antes
gt_relatorio_se_preciso();
