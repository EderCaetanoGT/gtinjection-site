<?php
/* =====================================================================
   painel/index.php — PÁGINA PRIVADA COM OS NÚMEROS DO SITE
   ---------------------------------------------------------------------
   Endereço: https://gtinjection.com.br/painel/
   Pede a senha definida em "painel_senha" no gtinjection-config.php.
   Mostra: visitantes, downloads por arquivo, últimos 30 dias,
   e tem um botão para mandar o e-mail de resumo na hora (teste).
   ===================================================================== */

require dirname(__DIR__) . '/includes/nucleo.php';

// Esta página nunca deve aparecer no Google nem ficar guardada no navegador
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');

// Sessão segura (cookie só por HTTPS e não acessível por JavaScript)
session_set_cookie_params(['httponly' => true, 'secure' => !empty($_SERVER['HTTPS']), 'samesite' => 'Strict']);
session_start();

$config = gt_config();
$erro = '';
$aviso = '';

// ---------- Sair ----------
if (isset($_GET['sair'])) {
    $_SESSION = [];
    session_destroy();
    header('Location: ./');
    exit;
}

// ---------- Login ----------
if (!$config) {
    $erro = 'O arquivo gtinjection-config.php ainda não foi enviado para a KingHost (veja instalacao/LEIA-ME.txt).';
} elseif (($_POST['senha'] ?? null) !== null) {
    if (hash_equals((string)$config['painel_senha'], (string)$_POST['senha'])) {
        session_regenerate_id(true);
        $_SESSION['gt_ok'] = true;
        $_SESSION['gt_token'] = bin2hex(random_bytes(16));   // protege o botão de teste
        header('Location: ./');
        exit;
    }
    sleep(2);   // atrasa quem tenta adivinhar a senha
    $erro = 'Senha incorreta.';
}

$logado = !empty($_SESSION['gt_ok']) && $config;

// ---------- Botão "enviar relatório de ontem agora" ----------
if ($logado && isset($_POST['testar_email']) && hash_equals($_SESSION['gt_token'], (string)($_POST['token'] ?? ''))) {
    try {
        $ok = gt_enviar_relatorio(date('Y-m-d', strtotime('-1 day')));
        $aviso = $ok ? 'E-mail enviado para ' . $config['email_para'] . '. Confira a caixa de entrada (e o spam).'
                     : 'Não foi possível enviar o e-mail. Confira os dados de SMTP no gtinjection-config.php.';
    } catch (Throwable $e) {
        $aviso = 'Erro ao enviar: ' . $e->getMessage();
    }
}

// ---------- Busca os números ----------
$dados = null;
if ($logado) {
    try {
        $pdo = gt_banco();
        $hoje = date('Y-m-d');
        $ontem = date('Y-m-d', strtotime('-1 day'));
        $d7 = date('Y-m-d', strtotime('-6 days'));
        $d30 = date('Y-m-d', strtotime('-29 days'));

        // Visitantes (pessoas diferentes por dia, somadas no período)
        $v = $pdo->prepare("SELECT
                SUM(dia = ?) hoje, SUM(dia = ?) ontem,
                SUM(dia >= ?) d7, SUM(dia >= ?) d30, COUNT(*) total
            FROM visitas");
        $v->execute([$hoje, $ontem, $d7, $d30]);
        $vis = $v->fetch(PDO::FETCH_ASSOC);

        // Downloads por arquivo
        $d = $pdo->prepare("SELECT arquivo, tipo,
                SUM(dia = ?) hoje, SUM(dia = ?) ontem,
                SUM(dia >= ?) d7, SUM(dia >= ?) d30, COUNT(*) total,
                SUM(origem = 'site') site, SUM(origem = 'gtmanager') app, SUM(origem = 'direto') direto
            FROM downloads GROUP BY arquivo, tipo ORDER BY tipo, total DESC");
        $d->execute([$hoje, $ontem, $d7, $d30]);
        $arquivos = $d->fetchAll(PDO::FETCH_ASSOC);

        // Totais por tipo (GTmanager, firmware, manuais)
        $porTipo = [];
        foreach ($arquivos as $a) $porTipo[$a['tipo']] = ($porTipo[$a['tipo']] ?? 0) + (int)$a['total'];

        // Dia a dia, últimos 30 dias
        $dias = [];
        for ($i = 0; $i < 30; $i++) {
            $dia = date('Y-m-d', strtotime("-$i days"));
            $dias[$dia] = ['pessoas' => 0, 'paginas' => 0, 'downloads' => 0];
        }
        $q = $pdo->prepare("SELECT dia, COUNT(*) p, SUM(paginas) pg FROM visitas WHERE dia >= ? GROUP BY dia");
        $q->execute([$d30]);
        foreach ($q as $l) { $dias[$l['dia']]['pessoas'] = (int)$l['p']; $dias[$l['dia']]['paginas'] = (int)$l['pg']; }
        $q = $pdo->prepare("SELECT dia, COUNT(*) n FROM downloads WHERE dia >= ? GROUP BY dia");
        $q->execute([$d30]);
        foreach ($q as $l) { $dias[$l['dia']]['downloads'] = (int)$l['n']; }

        $dados = compact('vis', 'arquivos', 'porTipo', 'dias');
    } catch (Throwable $e) {
        $erro = 'Não foi possível ler o banco de dados: ' . $e->getMessage();
    }
}

// Atalho para escrever texto com segurança na página
function e($t) { return htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8'); }
$nomesTipo = ['gtmanager' => 'GTmanager', 'firmware' => 'Firmware da ECU', 'manual' => 'Manuais', 'outro' => 'Outros'];
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Painel — GTinjection</title>
<style>
  /* Visual simples, no mesmo tom do site (vermelho GT + cinza escuro) */
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; background: #f2f2f2; color: #222; }
  header { background: #111; color: #fff; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; }
  header b { color: #e01b2f; }
  header a { color: #bbb; text-decoration: none; font-size: 14px; }
  main { max-width: 1000px; margin: 0 auto; padding: 20px; }
  h2 { font-size: 18px; margin: 28px 0 10px; }
  .cartoes { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; }
  .cartao { background: #fff; border-radius: 8px; padding: 14px; border-left: 4px solid #e01b2f; }
  .cartao small { color: #777; display: block; font-size: 12px; }
  .cartao strong { font-size: 26px; }
  table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; font-size: 14px; }
  th, td { padding: 8px 10px; border-bottom: 1px solid #eee; text-align: center; }
  th { background: #222; color: #fff; font-weight: normal; }
  td.esq, th.esq { text-align: left; }
  .rolar { overflow-x: auto; }
  .caixa { background: #fff; padding: 24px; border-radius: 8px; max-width: 340px; margin: 60px auto; }
  input[type=password] { width: 100%; padding: 10px; font-size: 16px; box-sizing: border-box; margin: 10px 0; }
  button { background: #e01b2f; color: #fff; border: 0; padding: 10px 18px; border-radius: 6px; font-size: 15px; cursor: pointer; }
  .erro { color: #b00020; } .aviso { background: #e8f5e9; padding: 10px; border-radius: 6px; }
  .nota { color: #777; font-size: 13px; }
</style>
</head>
<body>
<header><span><b>GT</b>injection — Painel</span><?php if ($logado): ?><a href="?sair=1">Sair</a><?php endif; ?></header>
<main>

<?php if (!$logado): ?>
  <!-- ===== Tela de senha ===== -->
  <form class="caixa" method="post">
    <label>Senha do painel</label>
    <input type="password" name="senha" autofocus>
    <button type="submit">Entrar</button>
    <?php if ($erro): ?><p class="erro"><?= e($erro) ?></p><?php endif; ?>
  </form>

<?php elseif ($erro): ?>
  <p class="erro"><?= e($erro) ?></p>

<?php else: ?>
  <?php if ($aviso): ?><p class="aviso"><?= e($aviso) ?></p><?php endif; ?>

  <!-- ===== Visitantes ===== -->
  <h2>Visitantes do site</h2>
  <div class="cartoes">
    <div class="cartao"><small>Hoje</small><strong><?= (int)$dados['vis']['hoje'] ?></strong></div>
    <div class="cartao"><small>Ontem</small><strong><?= (int)$dados['vis']['ontem'] ?></strong></div>
    <div class="cartao"><small>Últimos 7 dias</small><strong><?= (int)$dados['vis']['d7'] ?></strong></div>
    <div class="cartao"><small>Últimos 30 dias</small><strong><?= (int)$dados['vis']['d30'] ?></strong></div>
    <div class="cartao"><small>Desde o início</small><strong><?= (int)$dados['vis']['total'] ?></strong></div>
  </div>

  <!-- ===== Downloads por tipo ===== -->
  <h2>Downloads (total desde o início)</h2>
  <div class="cartoes">
    <?php foreach (['gtmanager', 'firmware', 'manual'] as $t): ?>
      <div class="cartao"><small><?= e($nomesTipo[$t]) ?></small><strong><?= (int)($dados['porTipo'][$t] ?? 0) ?></strong></div>
    <?php endforeach; ?>
  </div>

  <!-- ===== Downloads por arquivo ===== -->
  <h2>Downloads por arquivo</h2>
  <div class="rolar"><table>
    <tr><th class="esq">Arquivo</th><th>Hoje</th><th>Ontem</th><th>7 dias</th><th>30 dias</th><th>Total</th>
        <th>Pelo site</th><th>Pelo GTmanager</th><th>Link direto</th></tr>
    <?php if (!$dados['arquivos']): ?>
      <tr><td colspan="9">Nenhum download registrado ainda.</td></tr>
    <?php endif; ?>
    <?php foreach ($dados['arquivos'] as $a): ?>
      <tr>
        <td class="esq"><?= e($nomesTipo[$a['tipo']] ?? $a['tipo']) ?><br><small><?= e(gt_nome_curto($a['arquivo'])) ?></small></td>
        <td><?= (int)$a['hoje'] ?></td><td><?= (int)$a['ontem'] ?></td><td><?= (int)$a['d7'] ?></td>
        <td><?= (int)$a['d30'] ?></td><td><b><?= (int)$a['total'] ?></b></td>
        <td><?= (int)$a['site'] ?></td><td><?= (int)$a['app'] ?></td><td><?= (int)$a['direto'] ?></td>
      </tr>
    <?php endforeach; ?>
  </table></div>

  <!-- ===== Dia a dia ===== -->
  <h2>Últimos 30 dias</h2>
  <div class="rolar"><table>
    <tr><th class="esq">Dia</th><th>Visitantes</th><th>Páginas abertas</th><th>Downloads</th></tr>
    <?php foreach ($dados['dias'] as $dia => $n): ?>
      <tr><td class="esq"><?= date('d/m/Y', strtotime($dia)) ?></td>
          <td><?= $n['pessoas'] ?></td><td><?= $n['paginas'] ?></td><td><?= $n['downloads'] ?></td></tr>
    <?php endforeach; ?>
  </table></div>

  <!-- ===== Teste do e-mail diário ===== -->
  <h2>Relatório diário por e-mail</h2>
  <p class="nota">O resumo do dia anterior é enviado sozinho para <b><?= e($config['email_para']) ?></b>
     no primeiro acesso ao site depois da meia-noite. Use o botão para testar agora.</p>
  <form method="post">
    <input type="hidden" name="token" value="<?= e($_SESSION['gt_token']) ?>">
    <button type="submit" name="testar_email" value="1">Enviar o relatório de ontem agora</button>
  </form>
  <p class="nota">Visitantes = pessoas diferentes por dia (sem cookie e sem guardar IP). Robôs de busca não entram na conta.
     Uma mesma pessoa baixando o mesmo arquivo de novo em menos de 10 minutos conta uma vez só.</p>
<?php endif; ?>

</main>
</body>
</html>
