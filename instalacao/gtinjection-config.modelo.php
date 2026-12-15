<?php
/* =====================================================================
   MODELO do arquivo gtinjection-config.php  (SENHAS DO CONTADOR)
   ---------------------------------------------------------------------
   NÃO coloque suas senhas neste arquivo do repositório: o GitHub é
   público. Faça assim:
     1) Copie este arquivo para o seu computador e renomeie para
            gtinjection-config.php
     2) Preencha os dados abaixo
     3) Envie pelo FTP da KingHost para a pasta PRINCIPAL da hospedagem,
        ou seja, a pasta onde aparece a pasta "www" (NÃO dentro da www)
   Passo a passo completo em instalacao/LEIA-ME.txt
   ===================================================================== */

return [
    // ---------- Banco de dados MySQL (painel da KingHost) ----------
    'db_host'    => 'mysql.gtinjection.com.br',   // "Servidor" / "Host" mostrado no painel da KingHost
    'db_nome'    => 'gtinjection',                // nome do banco criado
    'db_usuario' => 'gtinjection',                // usuário do banco
    'db_senha'   => 'SENHA_DO_BANCO',

    // ---------- Senha para entrar em gtinjection.com.br/painel/ ----------
    'painel_senha' => 'ESCOLHA_UMA_SENHA_FORTE',

    // ---------- Para onde vai o resumo diário ----------
    'email_para' => 'contato@gtinjection.com.br',

    // ---------- Conta de e-mail que ENVIA o resumo (SMTP da KingHost) ----------
    'smtp_host'    => 'smtp.gtinjection.com.br',
    'smtp_porta'   => 587,
    'smtp_usuario' => 'contato@gtinjection.com.br',
    'smtp_senha'   => 'SENHA_DO_EMAIL_CONTATO',

    // ---------- Texto aleatório para deixar os visitantes anônimos ----------
    // Digite qualquer coisa longa e misturada (não precisa decorar)
    'sal' => 'troque-por-um-texto-qualquer-bem-grande-8f3k2m9x',
];
