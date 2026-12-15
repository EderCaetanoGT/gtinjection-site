<?php
/* =====================================================================
   includes/nucleo.php — FUNÇÕES COMUNS DO CONTADOR DE ACESSOS
   ---------------------------------------------------------------------
   Usado por:  baixar.php  (conta downloads)
               visita.php  (conta visitas)
               painel/     (página privada com os números)

   As senhas (banco de dados, e-mail, painel) NÃO ficam aqui, porque o
   repositório no GitHub é público. Elas ficam no arquivo
       gtinjection-config.php
   que fica UMA PASTA ACIMA da pasta www (fora do site, ninguém acessa
   pelo navegador e a publicação via Git não apaga).
   O modelo desse arquivo está em instalacao/gtinjection-config.modelo.php

   Esta pasta (includes/) é bloqueada para o navegador pelo .htaccess.
   ===================================================================== */

// Todas as datas e horas no horário de Brasília
date_default_timezone_set('America/Sao_Paulo');

/* Lê o arquivo de configuração (fora da pasta www).
   Devolve null se ele ainda não foi enviado — assim o site continua
   funcionando normalmente, só não conta nada. */
function gt_config(): ?array {
    static $config = false;
    if ($config !== false) return $config;
    $caminho = dirname(__DIR__, 2) . '/gtinjection-config.php';   // .../www/includes -> .../
    $config = is_file($caminho) ? (require $caminho) : null;
    if (!is_array($config)) $config = null;
    return $config;
}

/* Abre a conexão com o MySQL da KingHost (uma vez só por acesso)
   e cria as tabelas na primeira vez que roda. */
function gt_banco(): ?PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $c = gt_config();
    if (!$c) return null;
    $pdo = new PDO(
        'mysql:host=' . $c['db_host'] . ';dbname=' . $c['db_nome'] . ';charset=utf8mb4',
        $c['db_usuario'], $c['db_senha'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5]
    );
    gt_criar_tabelas($pdo);
    return $pdo;
}

/* Cria as tabelas se ainda não existirem.
   - downloads: uma linha por download (qual arquivo, quando, de onde veio)
   - visitas:   uma linha por visitante por dia (e quantas páginas abriu)
   - controle:  guarda a data do último relatório diário enviado          */
function gt_criar_tabelas(PDO $pdo): void {
    $pdo->exec("CREATE TABLE IF NOT EXISTS downloads (
        id INT AUTO_INCREMENT PRIMARY KEY,
        quando DATETIME NOT NULL,
        dia DATE NOT NULL,
        arquivo VARCHAR(255) NOT NULL,
        tipo VARCHAR(20) NOT NULL,
        origem VARCHAR(20) NOT NULL,
        visitante CHAR(16) NOT NULL,
        INDEX (dia), INDEX (arquivo)
    ) DEFAULT CHARSET=utf8mb4");
    $pdo->exec("CREATE TABLE IF NOT EXISTS visitas (
        dia DATE NOT NULL,
        visitante CHAR(16) NOT NULL,
        paginas INT NOT NULL DEFAULT 1,
        PRIMARY KEY (dia, visitante)
    ) DEFAULT CHARSET=utf8mb4");
    $pdo->exec("CREATE TABLE IF NOT EXISTS controle (
        chave VARCHAR(40) PRIMARY KEY,
        valor VARCHAR(255) NOT NULL
    ) DEFAULT CHARSET=utf8mb4");
}

/* Identificação ANÔNIMA do visitante.
   Não guardamos o IP: guardamos só um código embaralhado (hash) do
   IP + navegador + dia. Serve para contar "pessoas diferentes por dia"
   sem guardar dado pessoal (bom para a LGPD, e não precisa de cookie). */
function gt_visitante(): string {
    $c = gt_config();
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $nav = $_SERVER['HTTP_USER_AGENT'] ?? '';
    return substr(hash('sha256', ($c['sal'] ?? 'gt') . '|' . $ip . '|' . $nav . '|' . date('Y-m-d')), 0, 16);
}

/* Robôs de busca (Google, Bing etc.) não entram na contagem */
function gt_eh_robo(): bool {
    $nav = $_SERVER['HTTP_USER_AGENT'] ?? '';
    return (bool)preg_match('/bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|lighthouse|headless/i', $nav);
}

/* Diz o tipo do arquivo pela pasta onde ele está */
function gt_tipo_arquivo(string $arquivo): string {
    if (str_starts_with($arquivo, 'gtmanager/')) return 'gtmanager';
    if (str_starts_with($arquivo, 'firmware/'))  return 'firmware';
    if (str_starts_with($arquivo, 'manuais/'))   return 'manual';
    return 'outro';
}

/* De onde veio o download:
   - site:      clicou no botão do site
   - gtmanager: atualização automática feita pelo próprio GTmanager
                (reconhece se o GTmanager mandar "GTmanager" no User-Agent)
   - direto:    link colado em outro lugar, WhatsApp, etc.              */
function gt_origem(): string {
    $ref = $_SERVER['HTTP_REFERER'] ?? '';
    $nav = $_SERVER['HTTP_USER_AGENT'] ?? '';
    if (stripos($nav, 'gtmanager') !== false) return 'gtmanager';
    if (stripos($ref, 'gtinjection.com.br') !== false) return 'site';
    return 'direto';
}

/* Nome bonito do arquivo para o painel e o e-mail
   (ex.: "firmware/ECU68_Firmware_1.0.0.gtfw" -> "ECU68_Firmware_1.0.0.gtfw") */
function gt_nome_curto(string $arquivo): string {
    return basename($arquivo);
}

/* =====================================================================
   RELATÓRIO DIÁRIO POR E-MAIL
   ---------------------------------------------------------------------
   Não depende de agendador: no PRIMEIRO acesso ao site depois da
   meia-noite, o servidor manda o resumo do dia anterior.
   O UPDATE com "valor < ontem" garante que só UM acesso envia
   (mesmo que duas pessoas entrem no mesmo segundo).
   ===================================================================== */
function gt_relatorio_se_preciso(): void {
    try {
        $pdo = gt_banco();
        if (!$pdo) return;
        $ontem = date('Y-m-d', strtotime('-1 day'));
        // Na primeira vez, marca "ontem" como já enviado (não manda relatório vazio)
        $pdo->prepare("INSERT IGNORE INTO controle (chave, valor) VALUES ('ultimo_relatorio', ?)")->execute([$ontem]);
        $tomar = $pdo->prepare("UPDATE controle SET valor = ? WHERE chave = 'ultimo_relatorio' AND valor < ?");
        $tomar->execute([$ontem, $ontem]);
        if ($tomar->rowCount() === 1) {
            gt_enviar_relatorio($ontem);
        }
    } catch (Throwable $e) {
        // Qualquer erro aqui é ignorado: o site e os downloads nunca podem parar por causa do contador
    }
}

/* Junta os números de um dia (e do mês até esse dia) */
function gt_numeros_do_dia(string $dia): array {
    $pdo = gt_banco();
    $inicioMes = substr($dia, 0, 8) . '01';

    $v = $pdo->prepare("SELECT COUNT(*) pessoas, COALESCE(SUM(paginas),0) paginas FROM visitas WHERE dia = ?");
    $v->execute([$dia]);
    $vis = $v->fetch(PDO::FETCH_ASSOC);

    $vm = $pdo->prepare("SELECT COUNT(*) FROM visitas WHERE dia BETWEEN ? AND ?");
    $vm->execute([$inicioMes, $dia]);

    // Downloads por arquivo: no dia, no mês e desde o início
    $d = $pdo->prepare("SELECT arquivo, tipo,
            SUM(dia = ?) no_dia,
            SUM(dia BETWEEN ? AND ?) no_mes,
            COUNT(*) total
        FROM downloads GROUP BY arquivo, tipo ORDER BY tipo, arquivo");
    $d->execute([$dia, $inicioMes, $dia]);

    return [
        'pessoas'   => (int)$vis['pessoas'],
        'paginas'   => (int)$vis['paginas'],
        'pessoasMes'=> (int)$vm->fetchColumn(),
        'downloads' => $d->fetchAll(PDO::FETCH_ASSOC),
    ];
}

/* Monta e manda o e-mail do resumo de um dia */
function gt_enviar_relatorio(string $dia): bool {
    $c = gt_config();
    $n = gt_numeros_do_dia($dia);
    $diaBr = date('d/m/Y', strtotime($dia));

    $nomesTipo = ['gtmanager' => 'GTmanager', 'firmware' => 'Firmware da ECU', 'manual' => 'Manual', 'outro' => 'Outro'];
    $linhas = '';
    $totalDia = 0;
    foreach ($n['downloads'] as $l) {
        $totalDia += (int)$l['no_dia'];
        $linhas .= '<tr><td>' . htmlspecialchars($nomesTipo[$l['tipo']] ?? $l['tipo']) . '</td>'
                 . '<td>' . htmlspecialchars(gt_nome_curto($l['arquivo'])) . '</td>'
                 . '<td align="center"><b>' . (int)$l['no_dia'] . '</b></td>'
                 . '<td align="center">' . (int)$l['no_mes'] . '</td>'
                 . '<td align="center">' . (int)$l['total'] . '</td></tr>';
    }
    if ($linhas === '') $linhas = '<tr><td colspan="5">Nenhum download registrado ainda.</td></tr>';

    $html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#222">'
        . '<h2 style="color:#c8102e;margin:0 0 4px">GTinjection — resumo do dia ' . $diaBr . '</h2>'
        . '<p style="margin:0 0 16px;color:#666">Relatório automático do site gtinjection.com.br</p>'
        . '<h3 style="margin:0 0 6px">Visitas ao site</h3>'
        . '<p style="margin:0 0 16px">Visitantes no dia: <b>' . $n['pessoas'] . '</b> &nbsp;·&nbsp; Páginas abertas: <b>' . $n['paginas'] . '</b>'
        . ' &nbsp;·&nbsp; Visitantes no mês: <b>' . $n['pessoasMes'] . '</b></p>'
        . '<h3 style="margin:0 0 6px">Downloads (total no dia: ' . $totalDia . ')</h3>'
        . '<table cellpadding="6" cellspacing="0" border="1" style="border-collapse:collapse;border-color:#ddd">'
        . '<tr style="background:#f2f2f2"><th align="left">Tipo</th><th align="left">Arquivo</th><th>No dia</th><th>No mês</th><th>Desde o início</th></tr>'
        . $linhas . '</table>'
        . '<p style="margin-top:16px"><a href="https://gtinjection.com.br/painel/">Abrir o painel completo</a></p></div>';

    $assunto = 'GTinjection: ' . $n['pessoas'] . ' visitantes e ' . $totalDia . ' downloads em ' . $diaBr;
    return gt_enviar_email($c['email_para'], $assunto, $html);
}

/* =====================================================================
   ENVIO DE E-MAIL PELO SMTP DA KINGHOST (com usuário e senha)
   ---------------------------------------------------------------------
   Usa uma conta de e-mail @gtinjection.com.br para enviar, o que evita
   cair no spam. Se o SMTP não estiver configurado, tenta a função
   mail() do PHP como plano B.
   ===================================================================== */
function gt_enviar_email(string $para, string $assunto, string $html): bool {
    $c = gt_config();
    $de = $c['smtp_usuario'] ?? 'contato@gtinjection.com.br';
    $assuntoCod = '=?UTF-8?B?' . base64_encode($assunto) . '?=';
    $cabecalhos = "From: GTinjection Site <$de>\r\n"
                . "To: <$para>\r\n"
                . "Subject: $assuntoCod\r\n"
                . "Date: " . date('r') . "\r\n"
                . "MIME-Version: 1.0\r\n"
                . "Content-Type: text/html; charset=UTF-8\r\n"
                . "Content-Transfer-Encoding: base64\r\n";
    $corpo = chunk_split(base64_encode($html));

    if (empty($c['smtp_host'])) {
        // Plano B: função mail() do servidor
        return mail($para, $assuntoCod, $corpo,
            "From: GTinjection Site <$de>\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n",
            '-f' . $de);
    }

    // Conversa com o servidor SMTP, comando por comando
    $s = @fsockopen($c['smtp_host'], (int)($c['smtp_porta'] ?? 587), $errno, $errstr, 10);
    if (!$s) return false;
    stream_set_timeout($s, 15);

    // Lê a resposta do servidor (pode ter várias linhas) e confere o código esperado
    $ler = function (string $esperado) use ($s): bool {
        $resp = '';
        while (($linha = fgets($s, 515)) !== false) {
            $resp .= $linha;
            if (isset($linha[3]) && $linha[3] === ' ') break;   // última linha da resposta
        }
        return str_starts_with($resp, $esperado);
    };
    $enviar = function (string $cmd, string $esperado) use ($s, $ler): bool {
        fwrite($s, $cmd . "\r\n");
        return $ler($esperado);
    };

    $ok = $ler('220')
        && $enviar('EHLO gtinjection.com.br', '250');
    // Liga a criptografia (STARTTLS) quando a porta é a 587
    if ($ok && (int)($c['smtp_porta'] ?? 587) === 587) {
        $ok = $enviar('STARTTLS', '220')
            && stream_socket_enable_crypto($s, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)
            && $enviar('EHLO gtinjection.com.br', '250');
    }
    $ok = $ok
        && $enviar('AUTH LOGIN', '334')
        && $enviar(base64_encode($c['smtp_usuario']), '334')
        && $enviar(base64_encode($c['smtp_senha']), '235')
        && $enviar("MAIL FROM:<$de>", '250')
        && $enviar("RCPT TO:<$para>", '250')
        && $enviar('DATA', '354')
        && $enviar($cabecalhos . "\r\n" . $corpo . "\r\n.", '250');
    @fwrite($s, "QUIT\r\n");
    fclose($s);
    return $ok;
}
