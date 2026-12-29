/* =====================================================================
   downloads.js — LISTA DE ARQUIVOS PARA DOWNLOAD
   ---------------------------------------------------------------------
   Este é o ÚNICO arquivo que você precisa editar quando lançar uma
   versão nova do GTmanager, do firmware da ECU ou de um manual.

   Como lançar uma versão nova de firmware (exemplo):
     1) Envie o arquivo pelo FTP para a pasta  downloads/firmware/
     2) Copie um bloco { ... } da lista "firmwares" abaixo, cole no TOPO
        da lista (a primeira da lista é sempre tratada como a ATUAL)
     3) Troque versão, data, nome do arquivo, tamanho e "novidades"
     4) Envie este arquivo (js/downloads.js) pelo FTP, substituindo o antigo

   As "novidades" ficam em 3 idiomas (pt, en, es) porque o site
   tem português, inglês e espanhol.
   ===================================================================== */

const DOWNLOADS = {

  /* ---------- GTmanager (programa para o PC) ----------
     A primeira da lista é a versão atual. */
  gtmanager: [
    {
      versao: "1.5.0",
      data: "2026-12-28",                         // formato ano-mês-dia
      arquivo: "downloads/gtmanager/GTmanager_Setup_1.5.0.exe",   // instalador gerado pelo publicar-gtmanager.bat
      tamanho: "2.9 MB",
      sistema: "Windows 10 / 11 (64 bits)",
      novidades: {
        pt: ["Página Saídas: configuração pela cor do fio.",
             "Potência estimada do motor e nova janela Motor ao vivo.",
             "Sensor de etanol, com mostradores de etanol.",
             "Data Logger: opção Selecionar todos e melhorias no modo ao vivo.",
             "Melhorias visuais e no acesso remoto."],
        en: ["Outputs page: setup by wire color.",
             "Estimated engine power and new Live engine window.",
             "Ethanol sensor, with ethanol gauges.",
             "Data Logger: Select all option and live mode improvements.",
             "Visual and remote access improvements."],
        es: ["Página Salidas: configuración por el color del cable.",
             "Potencia estimada del motor y nueva ventana Motor en vivo.",
             "Sensor de etanol, con indicadores de etanol.",
             "Data Logger: opción Seleccionar todo y mejoras en el modo en vivo.",
             "Mejoras visuales y en el acceso remoto."]
      }
    }
  ],

  /* ---------- Firmware da ECU ----------
     Cada arquivo é um PACOTE ÚNICO com as duas partes:
       - programa (flash interna do STM32)
       - telas/imagens/fontes do display (flash externa QuadSPI)
     O GTmanager grava as duas juntas, para o cliente nunca
     atualizar só metade da ECU.
     A primeira da lista é a versão atual; as outras aparecem
     em "Versões anteriores". */
  firmwares: [
    {
      versao: "1.32.0",
      data: "2026-12-28",
      arquivo: "downloads/firmware/ECU68_Firmware_1.32.0.gtfw",   // pacote criptografado e assinado (gerado pelo GT_Empacotador)
      tamanho: "5.9 MB",
      gtmanagerMinimo: "1.5.0",                    // versão mínima do GTmanager para gravar este firmware
      novidades: {
        pt: ["Melhorias e correções gerais."],
        en: ["General improvements and fixes."],
        es: ["Mejoras y correcciones generales."]
      }
    }
  ],

  /* ---------- Manuais (PDF) ----------
     titulo em 3 idiomas; o arquivo pode ser um só ou um por idioma. */
  manuais: [
    /* MANUAIS RETIRADOS DO SITE (29/12/2026) ATÉ AS CORREÇÕES.
       Com a lista vazia, a página mostra o aviso "Em breve os manuais estarão para download".
       Para voltar, tire os itens abaixo do comentário:

    {
      titulo: { pt: "Manual de instalação da ECU", en: "ECU installation manual", es: "Manual de instalación de la ECU" },
      arquivo: "downloads/manuais/Manual_Instalacao_ECU68.pdf",
      tamanho: "— MB"
    },
    {
      titulo: { pt: "Manual do GTmanager", en: "GTmanager user manual", es: "Manual del GTmanager" },
      arquivo: "downloads/manuais/Manual_GTmanager.pdf",
      tamanho: "— MB"
    },
    {
      titulo: { pt: "Diagrama de ligação (68 pinos)", en: "Wiring diagram (68 pins)", es: "Diagrama de conexión (68 pines)" },
      arquivo: "downloads/manuais/Diagrama_Ligacao_ECU68.pdf",
      tamanho: "— MB"
    }
    */
  ]
};
