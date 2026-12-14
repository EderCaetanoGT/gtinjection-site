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
      versao: "1.0.0",
      data: "2026-12-13",                         // formato ano-mês-dia
      arquivo: "downloads/gtmanager/GTmanager_Setup_1.0.0.exe",   // instalador gerado pelo publicar-gtmanager.bat
      tamanho: "2.8 MB",
      sistema: "Windows 10 / 11 (64 bits)",
      novidades: {
        pt: ["Primeira versão com atualização automática pelo site.",
             "Acesso remoto: compartilhar a ECU com um tuner (teste)."],
        en: ["First version with automatic updates from the website.",
             "Remote access: share the ECU with a tuner (beta)."],
        es: ["Primera versión con actualización automática desde el sitio.",
             "Acceso remoto: compartir la ECU con un tuner (prueba)."]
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
      versao: "1.0.0",
      data: "2026-12-08",
      arquivo: "downloads/firmware/ECU68_Firmware_1.0.0.gtfw",
      tamanho: "— MB",
      gtmanagerMinimo: "1.0.0",                    // versão mínima do GTmanager para gravar este firmware
      novidades: {
        pt: ["Versão inicial."],
        en: ["Initial release."],
        es: ["Versión inicial."]
      }
    }
  ],

  /* ---------- Manuais (PDF) ----------
     titulo em 3 idiomas; o arquivo pode ser um só ou um por idioma. */
  manuais: [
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
  ]
};
