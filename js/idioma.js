/* =====================================================================
   idioma.js — textos do site em português, inglês e espanhol
   ---------------------------------------------------------------------
   Como funciona:
   - No index.html, cada texto traduzível tem data-i18n="chave".
   - Aqui, TEXTOS.pt / TEXTOS.en / TEXTOS.es guardam o texto de cada chave.
   - Ao clicar em PT / EN / ES, trocarIdioma() substitui os textos.
   - O idioma escolhido fica guardado no navegador do visitante, para a
     próxima visita já abrir no mesmo idioma.
   - Na primeira visita, usa o idioma do navegador (se for en ou es).

   Para mudar um texto: altere aqui nos 3 idiomas. O português também
   está escrito no index.html (é o que aparece se o JavaScript falhar).
   ===================================================================== */

const TEXTOS = {
  pt: {
    aviso: "Novo firmware disponível para a ECU 68 pinos — baixe já na área de downloads",
    bannerLinha: "ECU 68 pinos",
    bannerT1: "Injeção eletrônica",
    bannerT2: "programável",
    bannerSub: "Ajuste completo em tempo real, com o motor funcionando.",
    ecuAria: "Ilustração da ECU GTinjection com a tela ligada",
    dest1: "Tela colorida sensível ao toque",
    dest5: "Tela totalmente customizável",   // destaque do banner: tela customizável
    dest2: "Mapa de injeção simplificado (2D) e completo (tabela 3D), com resolução de 1 µs",
    dest6: "Mapa de ignição simplificado (2D) e completo (tabela 3D), com resolução de 0,1°",   // mapas de ignição (firmware: config_Ignicao[24] = 2D, 3D por MAP ou 3D por TPS)
    dest3: "Ajustes com o motor funcionando",
    dest4: "Atualização de firmware pelo GTmanager",
    ecuResumo: "Injeção e ignição programáveis com tela touch.",
    gtmResumo: "Software para Windows: mapas, ajustes e atualização.",
    saibaMais: "Saiba mais",
    facaDownload: "Faça já o seu download",   // chamada animada no cartão do GTmanager
    ecuLinha: "Injeção e ignição programáveis",
    querEcu: "Quero a minha",
    gtmLinha: "Software para Windows",
    pular: "Pular para o conteúdo",
    abrirMenu: "Abrir menu",
    menuProdutos: "Produtos",
    menuDownloads: "Downloads",
    menuComprar: "Onde comprar",
    menuSuporte: "Suporte",
    verEcu: "Conhecer a ECU",
    irDownloads: "Downloads",
    produtosTitulo: "Produtos",
    ecuNome: "ECU GTinjection 68 pinos",
    ecuDesc: "Módulo de injeção e ignição programável. Todos os ajustes — mapas, configuração de cilindros, bobinas e roda fônica — podem ser feitos com o motor em funcionamento, direto na tela da ECU ou pelo GTmanager.",
    fMapa: "Mapa de injeção",
    // "\n" = quebra de linha na ficha (o CSS .ficha dd usa white-space: pre-line)
    fMapaV: "Mapa simplificado MAP ou TPS\nMapa completo MAP × RPM\nMapa completo TPS × RPM",
    fMapaIgn: "Mapa de ignição",
    fMapaIgnV: "Mapa simplificado RPM\nMapa completo MAP × RPM\nMapa completo TPS × RPM",
    fResolucao: "Resolução do ajuste de injeção",
    fResolucaoV: "1 µs (0,001 ms)",
    fResIgn: "Resolução do ajuste de ignição",   // do firmware: tabelas de ignição em décimos de grau
    fResIgnV: "0,1°",
    fTela: "Tela",
    fTelaV: "Colorida, sensível ao toque e totalmente customizável",
    fRecursos: "Recursos",
    // "• " na frente de cada recurso separa um do outro; "\n" = nova linha
    fRecursosV: "• Funciona com distribuidor ou roda fônica (modelos predefinidos ou customizados)\n• Injeção multiponto, semissequencial ou sequencial (a sequencial usa o sensor de fase)\n• 5 mapas de ajuste salvos na ECU\n• Boost controller (controle de pressão do turbo)\n• Gear controller (controle de marchas)\n• Controle de borboleta eletrônica\n• Datalogger de 256 canais totalmente customizável\n• Rede CAN\n• Ajustes por acesso remoto pelo GTmanager\n• Sensor de etanol para flex fuel (gasolina, etanol e mistura de ambos)\n• E muitas outras funcionalidades",
    fConector: "Conector",
    // entradas e saídas conferidas no PinagemECU68Pinos.txt (conectores A e B)
    fConectorV: "68 pinos (2 conectores de 34)\n8 saídas de injetores\n8 saídas de ignição\n12 saídas digitais (liga/desliga ou PWM)\n12 entradas analógicas\n2 entradas de temperatura (motor e ar)\n12 entradas digitais\n4 entradas de sinal: rotação, fase e 2 de velocidade\nRede CAN\nSaída de 5 V para sensores",
    fUsb: "Comunicação",
    fUsbV: "USB com o GTmanager",
    fIdiomas: "Idiomas",
    fIdiomasV: "Português, inglês e espanhol",
    janelaAria: "Tabela de ignição do GTmanager com ajustes de exemplo",
    gtmTrilha1: "Mapas de ignição",
    gtmTrilha2: "Tabela de ignição RPM X MAP",
    gtmRot: "Rotação:",
    gtmPonto: "Ponto agora:",
    gtmDesc: "Conecta na ECU pela porta USB. Edite os mapas no computador, salve e compare ajustes e atualize o firmware da ECU.",
    gtm1: "Edição dos mapas com o motor funcionando",
    gtm2: "Salvar e abrir ajustes no computador",
    gtm3: "Atualização do firmware da ECU pelo USB",
    gtm4: "Em português, inglês e espanhol",
    baixarGtm: "Baixar o GTmanager",
    downloadsTitulo: "Downloads",
    downloadsIntro: "Use sempre o GTmanager e o firmware mais recentes. Cada versão de firmware indica a versão mínima do GTmanager necessária para gravá-la.",
    dlGtm: "GTmanager para Windows",
    dlFirmware: "Firmware da ECU 68 pinos",
    dlManuais: "Manuais e diagramas",
    anteriores: "Versões anteriores",
    semAnteriores: "Ainda não há versões anteriores.",
    manuaisEmBreve: "Em breve os manuais estarão para download.",
    comoTitulo: "Como atualizar o firmware",
    como1: "Baixe o GTmanager e o firmware mais recentes desta página.",
    como2: "Salve uma cópia do ajuste atual da ECU no GTmanager.",
    como3: "Ligue a ECU ao computador pelo cabo USB, com o motor desligado.",
    como4: "No GTmanager, escolha atualizar o firmware e selecione o arquivo baixado.",
    como5: "Aguarde o fim da gravação sem desligar a ECU nem o cabo. O programa e as telas são gravados juntos.",
    versao: "Versão",
    atual: "atual",
    baixar: "Baixar",
    requer: "Requer GTmanager",
    ouSuperior: "ou superior",
    comprarTitulo: "Onde comprar",
    comprarTexto: "Vendemos direto da fábrica e por oficinas parceiras. Fale com a gente para saber o preço, o prazo e a oficina parceira mais próxima de você.",
    whats: "Falar pelo WhatsApp",
    email: "Enviar e-mail",
    parceiro: "Tem uma oficina e quer revender a GTinjection? Escreva para contato@gtinjection.com.br.",
    suporteTitulo: "Suporte",
    cTecnico: "Suporte técnico",
    cComercial: "Comercial",
    cHorario: "Horário",
    cHorarioV: "Segunda a sexta, das 8h às 18h",
    suporteDica: "Ao pedir suporte, informe a versão do firmware e do GTmanager e, se possível, envie o arquivo de ajuste salvo no GTmanager.",
    direitos: "Todos os direitos reservados."
  },

  en: {
    aviso: "New firmware available for the 68-pin ECU — get it today in the downloads area",
    bannerLinha: "68-pin ECU",
    bannerT1: "Programmable",
    bannerT2: "fuel injection",
    bannerSub: "Full real-time tuning while the engine runs.",
    ecuAria: "Illustration of the GTinjection ECU with its screen on",
    dest1: "Color touchscreen",
    dest5: "Fully customizable screen",   // destaque do banner: tela customizável
    dest2: "Simplified (2D) and full (3D table) fuel maps, 1 µs resolution",
    dest6: "Simplified (2D) and full (3D table) ignition maps, 0.1° resolution",   // mapas de ignição (firmware: config_Ignicao[24] = 2D, 3D por MAP ou 3D por TPS)
    dest3: "Tuning with the engine running",
    dest4: "Firmware updates via GTmanager",
    ecuResumo: "Programmable injection and ignition with touchscreen.",
    gtmResumo: "Windows software: maps, tunes and updates.",
    saibaMais: "Learn more",
    facaDownload: "Download it now",
    ecuLinha: "Programmable injection and ignition",
    querEcu: "Get yours",
    gtmLinha: "Windows software",
    pular: "Skip to content",
    abrirMenu: "Open menu",
    menuProdutos: "Products",
    menuDownloads: "Downloads",
    menuComprar: "Where to buy",
    menuSuporte: "Support",
    verEcu: "See the ECU",
    irDownloads: "Downloads",
    produtosTitulo: "Products",
    ecuNome: "GTinjection 68-pin ECU",
    ecuDesc: "Programmable injection and ignition module. Every setting — maps, cylinder layout, coils and trigger wheel — can be changed with the engine running, right on the ECU screen or in GTmanager.",
    fMapa: "Fuel map",
    fMapaV: "Simplified map: MAP or TPS\nFull map: MAP × RPM\nFull map: TPS × RPM",
    fMapaIgn: "Ignition map",
    fMapaIgnV: "Simplified map: RPM\nFull map: MAP × RPM\nFull map: TPS × RPM",
    fResolucao: "Injection tuning resolution",
    fResolucaoV: "1 µs (0.001 ms)",
    fResIgn: "Ignition tuning resolution",
    fResIgnV: "0.1°",
    fTela: "Screen",
    fTelaV: "Color touchscreen, fully customizable",
    fRecursos: "Features",
    fRecursosV: "• Works with distributor or trigger wheel (preset or custom patterns)\n• Multi-point, semi-sequential or sequential injection (sequential uses the cam phase sensor)\n• 5 tune maps stored in the ECU\n• Boost controller\n• Gear controller\n• Electronic throttle control\n• Fully customizable 256-channel datalogger\n• CAN bus\n• Remote tuning through GTmanager\n• Ethanol sensor for flex fuel (gasoline, ethanol or any blend of both)\n• And many more features",
    fConector: "Connector",
    fConectorV: "68 pins (2 × 34-pin connectors)\n8 injector outputs\n8 ignition outputs\n12 digital outputs (on/off or PWM)\n12 analog inputs\n2 temperature inputs (engine and air)\n12 digital inputs\n4 signal inputs: rpm, cam phase and 2 speed\nCAN bus\n5 V sensor supply output",
    fUsb: "Connection",
    fUsbV: "USB to GTmanager",
    fIdiomas: "Languages",
    fIdiomasV: "Portuguese, English and Spanish",
    janelaAria: "GTmanager ignition table with sample adjustments",
    gtmTrilha1: "Ignition maps",
    gtmTrilha2: "Ignition table RPM X MAP",
    gtmRot: "RPM:",
    gtmPonto: "Timing now:",
    gtmDesc: "Windows software that talks to the ECU over USB. Edit maps on your computer, save and compare tunes, and update the ECU firmware.",
    gtm1: "Map editing with the engine running",
    gtm2: "Save and open tunes on your computer",
    gtm3: "ECU firmware updates over USB",
    gtm4: "Available in Portuguese, English and Spanish",
    baixarGtm: "Download GTmanager",
    downloadsTitulo: "Downloads",
    downloadsIntro: "Always use the latest GTmanager and firmware. Each firmware version lists the minimum GTmanager version needed to install it.",
    dlGtm: "GTmanager for Windows",
    dlFirmware: "68-pin ECU firmware",
    dlManuais: "Manuals and diagrams",
    anteriores: "Previous versions",
    semAnteriores: "No previous versions yet.",
    manuaisEmBreve: "The manuals will be available for download soon.",
    comoTitulo: "How to update the firmware",
    como1: "Download the latest GTmanager and firmware from this page.",
    como2: "Save a copy of the ECU's current tune in GTmanager.",
    como3: "Connect the ECU to your computer with the USB cable, engine off.",
    como4: "In GTmanager, choose to update the firmware and select the downloaded file.",
    como5: "Wait for the update to finish without turning off the ECU or unplugging the cable. The program and the screens are written together.",
    versao: "Version",
    atual: "latest",
    baixar: "Download",
    requer: "Requires GTmanager",
    ouSuperior: "or newer",
    comprarTitulo: "Where to buy",
    comprarTexto: "We sell direct from the factory and through partner shops. Contact us for pricing, lead time and the partner shop closest to you.",
    whats: "Chat on WhatsApp",
    email: "Send an email",
    parceiro: "Run a shop and want to resell GTinjection? Write to contato@gtinjection.com.br.",
    suporteTitulo: "Support",
    cTecnico: "Technical support",
    cComercial: "Sales",
    cHorario: "Hours",
    cHorarioV: "Monday to Friday, 8 am to 6 pm (Brasília time)",
    suporteDica: "When asking for support, tell us your firmware and GTmanager versions and, if possible, send the tune file saved in GTmanager.",
    direitos: "All rights reserved."
  },

  es: {
    aviso: "Nuevo firmware disponible para la ECU de 68 pines — descárgalo ya en el área de descargas",
    bannerLinha: "ECU de 68 pines",
    bannerT1: "Inyección electrónica",
    bannerT2: "programable",
    bannerSub: "Ajuste completo en tiempo real, con el motor en marcha.",
    ecuAria: "Ilustración de la ECU GTinjection con la pantalla encendida",
    dest1: "Pantalla a color táctil",
    dest5: "Pantalla totalmente personalizable",   // destaque do banner: tela customizável
    dest2: "Mapa de inyección simplificado (2D) y completo (tabla 3D), con resolución de 1 µs",
    dest6: "Mapa de encendido simplificado (2D) y completo (tabla 3D), con resolución de 0,1°",   // mapas de ignição (firmware: config_Ignicao[24] = 2D, 3D por MAP ou 3D por TPS)
    dest3: "Ajustes con el motor en marcha",
    dest4: "Actualización de firmware por GTmanager",
    ecuResumo: "Inyección y encendido programables con pantalla táctil.",
    gtmResumo: "Software para Windows: mapas, ajustes y actualización.",
    saibaMais: "Más información",
    facaDownload: "Descárgalo ya",
    ecuLinha: "Inyección y encendido programables",
    querEcu: "Quiero la mía",
    gtmLinha: "Software para Windows",
    pular: "Saltar al contenido",
    abrirMenu: "Abrir menú",
    menuProdutos: "Productos",
    menuDownloads: "Descargas",
    menuComprar: "Dónde comprar",
    menuSuporte: "Soporte",
    verEcu: "Conocer la ECU",
    irDownloads: "Descargas",
    produtosTitulo: "Productos",
    ecuNome: "ECU GTinjection de 68 pines",
    ecuDesc: "Módulo de inyección y encendido programable. Todos los ajustes — mapas, configuración de cilindros, bobinas y rueda fónica — se pueden hacer con el motor en marcha, directo en la pantalla de la ECU o en el GTmanager.",
    fMapa: "Mapa de inyección",
    fMapaV: "Mapa simplificado MAP o TPS\nMapa completo MAP × RPM\nMapa completo TPS × RPM",
    fMapaIgn: "Mapa de encendido",
    fMapaIgnV: "Mapa simplificado RPM\nMapa completo MAP × RPM\nMapa completo TPS × RPM",
    fResolucao: "Resolución del ajuste de inyección",
    fResolucaoV: "1 µs (0,001 ms)",
    fResIgn: "Resolución del ajuste de encendido",
    fResIgnV: "0,1°",
    fTela: "Pantalla",
    fTelaV: "A color, táctil y totalmente personalizable",
    fRecursos: "Recursos",
    fRecursosV: "• Funciona con distribuidor o rueda fónica (modelos predefinidos o personalizados)\n• Inyección multipunto, semisecuencial o secuencial (la secuencial usa el sensor de fase)\n• 5 mapas de ajuste guardados en la ECU\n• Boost controller (control de presión del turbo)\n• Gear controller (control de cambios)\n• Control de mariposa electrónica\n• Datalogger de 256 canales totalmente personalizable\n• Red CAN\n• Ajustes por acceso remoto con GTmanager\n• Sensor de etanol para flex fuel (gasolina, etanol y mezcla de ambos)\n• Y muchas otras funciones",
    fConector: "Conector",
    fConectorV: "68 pines (2 conectores de 34)\n8 salidas de inyectores\n8 salidas de encendido\n12 salidas digitales (encendido/apagado o PWM)\n12 entradas analógicas\n2 entradas de temperatura (motor y aire)\n12 entradas digitales\n4 entradas de señal: rpm, fase y 2 de velocidad\nRed CAN\nSalida de 5 V para sensores",
    fUsb: "Comunicación",
    fUsbV: "USB con el GTmanager",
    fIdiomas: "Idiomas",
    fIdiomasV: "Portugués, inglés y español",
    janelaAria: "Tabla de encendido del GTmanager con ajustes de ejemplo",
    gtmTrilha1: "Mapas de encendido",
    gtmTrilha2: "Tabla de encendido RPM X MAP",
    gtmRot: "Rotación:",
    gtmPonto: "Avance actual:",
    gtmDesc: "Programa para Windows que se comunica con la ECU por USB. Con él editas los mapas en la computadora, guardas y comparas ajustes y actualizas el firmware de la ECU.",
    gtm1: "Edición de mapas con el motor en marcha",
    gtm2: "Guardar y abrir ajustes en la computadora",
    gtm3: "Actualización del firmware de la ECU por USB",
    gtm4: "Disponible en portugués, inglés y español",
    baixarGtm: "Descargar el GTmanager",
    downloadsTitulo: "Descargas",
    downloadsIntro: "Usa siempre el GTmanager y el firmware más recientes. Cada versión de firmware indica la versión mínima del GTmanager necesaria para grabarla.",
    dlGtm: "GTmanager para Windows",
    dlFirmware: "Firmware de la ECU de 68 pines",
    dlManuais: "Manuales y diagramas",
    anteriores: "Versiones anteriores",
    semAnteriores: "Todavía no hay versiones anteriores.",
    manuaisEmBreve: "Pronto los manuales estarán disponibles para descargar.",
    comoTitulo: "Cómo actualizar el firmware",
    como1: "Descarga el GTmanager y el firmware más recientes de esta página.",
    como2: "Guarda una copia del ajuste actual de la ECU en el GTmanager.",
    como3: "Conecta la ECU a la computadora con el cable USB, con el motor apagado.",
    como4: "En el GTmanager, elige actualizar el firmware y selecciona el archivo descargado.",
    como5: "Espera a que termine la grabación sin apagar la ECU ni desconectar el cable. El programa y las pantallas se graban juntos.",
    versao: "Versión",
    atual: "actual",
    baixar: "Descargar",
    requer: "Requiere GTmanager",
    ouSuperior: "o superior",
    comprarTitulo: "Dónde comprar",
    comprarTexto: "Vendemos directo de fábrica y a través de talleres asociados. Contáctanos para conocer el precio, el plazo y el taller asociado más cercano.",
    whats: "Hablar por WhatsApp",
    email: "Enviar correo",
    parceiro: "¿Tienes un taller y quieres revender GTinjection? Escribe a contato@gtinjection.com.br.",
    suporteTitulo: "Soporte",
    cTecnico: "Soporte técnico",
    cComercial: "Ventas",
    cHorario: "Horario",
    cHorarioV: "Lunes a viernes, de 8 a 18 h (hora de Brasilia)",
    suporteDica: "Al pedir soporte, indica la versión del firmware y del GTmanager y, si puedes, envía el archivo de ajuste guardado en el GTmanager.",
    direitos: "Todos los derechos reservados."
  }
};

/* Idioma atual (começa em português). Outros scripts leem esta variável. */
let idiomaAtual = "pt";

/* Atributo lang da página para cada idioma (ajuda leitores de tela e o Google) */
const LANG_HTML = { pt: "pt-BR", en: "en", es: "es" };

/* Devolve o texto de uma chave no idioma atual.
   Se faltar a tradução, usa o português para não deixar buraco. */
function t(chave) {
  return (TEXTOS[idiomaAtual] && TEXTOS[idiomaAtual][chave]) || TEXTOS.pt[chave] || chave;
}

/* Troca todos os textos da página para o idioma pedido */
function trocarIdioma(lang) {
  if (!TEXTOS[lang]) lang = "pt";
  idiomaAtual = lang;
  document.documentElement.lang = LANG_HTML[lang];

  // Textos visíveis
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  // Textos lidos só por leitores de tela (aria-label)
  document.querySelectorAll("[data-i18n-aria]").forEach(el => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
  // Marca qual botão PT/EN/ES está ativo
  document.querySelectorAll(".idiomas button").forEach(b => {
    b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
  });

  // Guarda a escolha no navegador. O try/catch evita erro em navegadores
  // que bloqueiam esse armazenamento (ex.: modo privado de alguns celulares).
  try { localStorage.setItem("gt-idioma", lang); } catch (e) {}

  // Avisa os outros scripts (a lista de downloads precisa se refazer)
  document.dispatchEvent(new CustomEvent("idiomaTrocado", { detail: lang }));

  // Depois de tudo montado (inclusive a lista de downloads), protege os nomes das marcas
  protegerNomes();
}

/* ---------------------------------------------------------------------
   Grafia das marcas: "GTmanager" e "GTinjection"
   Títulos, botões, menu e destaques do site usam letras maiúsculas pelo CSS
   (text-transform: uppercase), o que fazia aparecer "GTMANAGER".
   Esta função procura esses nomes nos textos da página e coloca cada um
   dentro de <span class="nome-marca">, que no CSS volta a mostrar as letras
   exatamente como estão escritas ("GT" maiúsculo, o resto minúsculo).
   --------------------------------------------------------------------- */
function protegerNomes() {
  // "µs" (microssegundo) também entra: em maiúsculas ele virava "MS", que parece milissegundo
  const nomes = /(GTmanager|GTinjection|µs)/;
  const andador = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(no) {
      const pai = no.parentElement;
      // pula textos já protegidos, scripts, estilos e campos de formulário
      if (!pai || pai.closest(".nome-marca, script, style, textarea, option")) return NodeFilter.FILTER_REJECT;
      return nomes.test(no.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  // primeiro junta os textos, depois altera (alterar durante a busca atrapalha o andador)
  const achados = [];
  while (andador.nextNode()) achados.push(andador.currentNode);

  achados.forEach(no => {
    const pedacos = no.nodeValue.split(nomes);   // ex.: ["pelo ", "GTmanager", ""]
    const novo = document.createDocumentFragment();
    pedacos.forEach(p => {
      if (!p) return;
      if (nomes.test(p)) {
        const span = document.createElement("span");
        span.className = "nome-marca";
        span.textContent = p;                     // textContent: nunca interpreta HTML
        novo.appendChild(span);
      } else {
        novo.appendChild(document.createTextNode(p));
      }
    });
    no.replaceWith(novo);
  });
}

/* Descobre o idioma inicial: escolha salva > idioma do navegador > português */
function idiomaInicial() {
  try {
    const salvo = localStorage.getItem("gt-idioma");
    if (salvo && TEXTOS[salvo]) return salvo;
  } catch (e) {}
  const nav = (navigator.language || "pt").slice(0, 2).toLowerCase();
  return TEXTOS[nav] ? nav : "pt";
}

/* Liga os botões PT/EN/ES */
document.querySelectorAll(".idiomas button").forEach(b => {
  b.addEventListener("click", () => trocarIdioma(b.dataset.lang));
});

/* Aplica o idioma inicial assim que a página carrega */
idiomaAtual = idiomaInicial();
