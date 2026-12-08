/* =====================================================================
   site.js — partes do site montadas por JavaScript
   ---------------------------------------------------------------------
   1. Menu do celular (abrir e fechar)
   2. Lista de downloads (lida de js/downloads.js, no idioma escolhido)
   3. Desenho do conector de 68 pinos
   4. Tabelinha colorida do GTmanager (acompanha o ponto do mapa 3D)
   5. Ano atual no rodapé
   ===================================================================== */

(function () {

  /* ---------- 1. Menu do celular ---------- */
  const botaoMenu = document.querySelector(".botao-menu");
  const menu = document.getElementById("menu");
  botaoMenu.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    botaoMenu.setAttribute("aria-expanded", String(aberto));
  });
  // Ao clicar num link do menu, fecha a gaveta
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    menu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
  }));

  /* ---------- 2. Downloads ---------- */

  /* Escreve a data no formato de cada idioma (ex.: 08/12/2026, Dec 8, 2026) */
  function formatarData(iso) {
    const [a, m, d] = iso.split("-").map(Number);
    const data = new Date(a, m - 1, d);
    const local = { pt: "pt-BR", en: "en-US", es: "es" }[idiomaAtual];
    return data.toLocaleDateString(local, { day: "2-digit", month: "short", year: "numeric" });
  }

  /* Protege contra caracteres especiais ao montar HTML com texto */
  function seguro(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }

  /* Monta a linha de um arquivo.
     item  = um bloco do js/downloads.js
     nome  = texto principal da linha
     extra = texto pequeno abaixo do nome (pode ser vazio)
     atual = true para destacar como versão atual */
  function linhaArquivo(item, nome, extra, atual) {
    const novidades = item.novidades && (item.novidades[idiomaAtual] || item.novidades.pt);
    return `
      <div class="arquivo${atual ? " arquivo-atual" : ""}">
        <div class="arquivo-nome">
          ${seguro(nome)}${atual ? ` <span class="selo-atual">${seguro(t("atual"))}</span>` : ""}
          ${extra ? `<small>${seguro(extra)}</small>` : ""}
        </div>
        <div class="arquivo-dado">${item.data ? formatarData(item.data) : ""}</div>
        <div class="arquivo-dado">${seguro(item.tamanho || "")}</div>
        <a class="botao ${atual ? "botao-principal" : "botao-linha"}" href="${encodeURI(item.arquivo)}" download>${seguro(t("baixar"))}</a>
        ${atual && novidades ? `<ul class="novidades">${novidades.map(n => `<li>${seguro(n)}</li>`).join("")}</ul>` : ""}
      </div>`;
  }

  function montarDownloads() {
    if (typeof DOWNLOADS === "undefined") return;

    // GTmanager: só a versão atual (a primeira da lista)
    const g = DOWNLOADS.gtmanager[0];
    document.getElementById("listaGtm").innerHTML =
      linhaArquivo(g, `GTmanager ${g.versao}`, g.sistema, true);

    // Firmware: a primeira é a atual, as demais vão para "Versões anteriores"
    const [fwAtual, ...fwAntigos] = DOWNLOADS.firmwares;
    const req = fw => `${t("requer")} ${fw.gtmanagerMinimo} ${t("ouSuperior")}`;
    document.getElementById("listaFirmware").innerHTML =
      linhaArquivo(fwAtual, `${t("versao")} ${fwAtual.versao}`, req(fwAtual), true);

    document.getElementById("listaAnteriores").innerHTML = fwAntigos.length
      ? fwAntigos.map(fw => linhaArquivo(fw, `${t("versao")} ${fw.versao}`, req(fw), false)).join("")
      : `<p class="vazio">${seguro(t("semAnteriores"))}</p>`;

    // Manuais: título no idioma escolhido
    document.getElementById("listaManuais").innerHTML = DOWNLOADS.manuais
      .map(m => linhaArquivo(m, m.titulo[idiomaAtual] || m.titulo.pt, "PDF", false))
      .join("");
  }

  /* ---------- 3. Conector de 68 pinos (SVG) ----------
     Desenha o corpo do conector e 2 fileiras de 34 pinos.
     Uma "onda" de luz âmbar percorre os pinos devagar. */
  const svg = document.getElementById("conector");
  const NS = "http://www.w3.org/2000/svg";
  const pinos = [];
  function el(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  if (svg) {
    // corpo do conector
    svg.appendChild(el("rect", { x: 10, y: 40, width: 660, height: 140, rx: 10, fill: "#1A2B37", stroke: "#2B4050", "stroke-width": 2 }));
    // trava (encaixe) no meio de cima
    svg.appendChild(el("rect", { x: 300, y: 22, width: 80, height: 22, rx: 4, fill: "#1A2B37", stroke: "#2B4050", "stroke-width": 2 }));
    // 2 fileiras de 34 pinos
    for (let fila = 0; fila < 2; fila++) {
      for (let k = 0; k < 34; k++) {
        const x = 34 + k * 18.4;
        const y = fila === 0 ? 85 : 135;
        const p = el("rect", { x: x - 5, y: y - 9, width: 10, height: 18, rx: 2, fill: "#2B4050" });
        svg.appendChild(p);
        pinos.push({ el: p, k, fila });
      }
    }
    // numeração das pontas, como no desenho técnico de um conector
    const txt = (x, y, s) => { const e = el("text", { x, y, fill: "#93A7B5", "font-size": 13, "font-family": "Saira, sans-serif" }); e.textContent = s; svg.appendChild(e); };
    txt(26, 205, "1"); txt(632, 205, "68");
  }

  /* Onda de luz nos pinos (respeita "reduzir movimento") */
  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function ondaPinos(agora) {
    const t = agora / 1000;
    for (const p of pinos) {
      // fase de cada pino; a fileira de baixo vai em sentido contrário
      const fase = (p.fila === 0 ? p.k : 33 - p.k) / 34;
      const brilho = Math.max(0, Math.sin((fase - t * 0.35) * Math.PI * 2));
      const n = Math.pow(brilho, 6);
      // mistura do cinza-azulado (#2B4050) até o âmbar (#F2A93B)
      const r = 43 + (242 - 43) * n, g = 64 + (169 - 64) * n, b = 80 + (59 - 80) * n;
      p.el.setAttribute("fill", `rgb(${r|0},${g|0},${b|0})`);
    }
    if (!semMovimento) requestAnimationFrame(ondaPinos);
  }
  if (pinos.length) requestAnimationFrame(ondaPinos);

  /* ---------- 4. Tabelinha do GTmanager ----------
     35 colunas x 19 linhas (metade das 38 linhas, para caber),
     coloridas com a mesma fórmula e as mesmas cores do mapa 3D. */
  const tabela = document.getElementById("tabelaMini");
  const LINHAS_MINI = 19;
  const celulas = [];
  if (tabela && window.valorMapa) {
    const { COLUNAS } = window.MAPA_TAMANHO;
    // carga maior em cima, como nas tabelas de injeção
    for (let lin = LINHAS_MINI - 1; lin >= 0; lin--) {
      celulas[lin] = [];
      for (let col = 0; col < COLUNAS; col++) {
        const v = window.valorMapa(col / (COLUNAS - 1), lin / (LINHAS_MINI - 1)) / window.MAPA_VALOR_MAX;
        const [r, g, b] = window.corCalor(v);
        const c = document.createElement("i");
        c.style.background = `rgb(${r|0},${g|0},${b|0})`;
        tabela.appendChild(c);
        celulas[lin][col] = c;
      }
    }
  }
  /* Acende a célula correspondente ao ponto do mapa 3D */
  let celulaAtiva = null;
  document.addEventListener("pontoMapa", e => {
    if (!celulas.length) return;
    const { col, lin } = e.detail;
    const linMini = Math.round(lin / (window.MAPA_TAMANHO.LINHAS - 1) * (LINHAS_MINI - 1));
    const c = celulas[linMini] && celulas[linMini][col];
    if (!c || c === celulaAtiva) return;
    if (celulaAtiva) celulaAtiva.classList.remove("ativa");
    c.classList.add("ativa");
    celulaAtiva = c;
  });

  /* ---------- 5. Ano no rodapé ---------- */
  document.getElementById("ano").textContent = new Date().getFullYear();

  /* ---------- Idioma ----------
     Refaz a lista de downloads sempre que o idioma muda,
     e aplica o idioma inicial (definido no idioma.js). */
  document.addEventListener("idiomaTrocado", montarDownloads);
  trocarIdioma(idiomaAtual);
})();
