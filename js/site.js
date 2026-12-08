/* =====================================================================
   site.js — partes do site montadas ou animadas por JavaScript
   ---------------------------------------------------------------------
   1. Menu do celular
   2. Lista de downloads (lida de js/downloads.js, no idioma escolhido)
   3. Faíscas vermelhas no banner
   4. Tela animada da ECU (rpm, MAP, lambda subindo e descendo)
   5. Tabelas coloridas do GTmanager (mapa 32 x 32 de exemplo)
   6. Conector de 68 pinos
   7. Ano no rodapé e idioma inicial

   Quem pediu ao sistema "reduzir movimento" vê tudo parado.
   ===================================================================== */

(function () {

  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Menu do celular ---------- */
  const botaoMenu = document.querySelector(".botao-menu");
  const menu = document.getElementById("menu");
  botaoMenu.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    botaoMenu.setAttribute("aria-expanded", String(aberto));
  });
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    menu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
  }));

  /* ---------- 2. Downloads ---------- */

  /* Data no formato de cada idioma (ex.: 08 de dez. de 2026 / Dec 08, 2026) */
  function formatarData(iso) {
    const [a, m, d] = iso.split("-").map(Number);
    const local = { pt: "pt-BR", en: "en-US", es: "es" }[idiomaAtual];
    return new Date(a, m - 1, d).toLocaleDateString(local, { day: "2-digit", month: "short", year: "numeric" });
  }
  /* Protege contra caracteres especiais ao montar HTML com texto */
  function seguro(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }
  /* Monta a linha de um arquivo para download */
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
        <a class="botao botao-vermelho" href="${encodeURI(item.arquivo)}" download>${seguro(t("baixar"))}</a>
        ${atual && novidades ? `<ul class="novidades">${novidades.map(n => `<li>${seguro(n)}</li>`).join("")}</ul>` : ""}
      </div>`;
  }
  function montarDownloads() {
    if (typeof DOWNLOADS === "undefined") return;
    const g = DOWNLOADS.gtmanager[0];
    document.getElementById("listaGtm").innerHTML = linhaArquivo(g, `GTmanager ${g.versao}`, g.sistema, true);

    // A primeira da lista é a atual; as outras vão para "Versões anteriores"
    const [fwAtual, ...fwAntigos] = DOWNLOADS.firmwares;
    const req = fw => `${t("requer")} ${fw.gtmanagerMinimo} ${t("ouSuperior")}`;
    document.getElementById("listaFirmware").innerHTML =
      linhaArquivo(fwAtual, `${t("versao")} ${fwAtual.versao}`, req(fwAtual), true);
    document.getElementById("listaAnteriores").innerHTML = fwAntigos.length
      ? fwAntigos.map(fw => linhaArquivo(fw, `${t("versao")} ${fw.versao}`, req(fw), false)).join("")
      : `<p class="vazio">${seguro(t("semAnteriores"))}</p>`;

    document.getElementById("listaManuais").innerHTML = DOWNLOADS.manuais
      .map(m => linhaArquivo(m, m.titulo[idiomaAtual] || m.titulo.pt, "PDF", false)).join("");
  }

  /* ---------- 3. Faíscas no banner ----------
     Pequenos pontos vermelhos/laranja que sobem devagar e se apagam,
     como faíscas de escapamento. Desenhados num <canvas>. */
  const canvas = document.getElementById("faiscas");
  if (canvas && !semMovimento) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const faiscas = [];
    function tamanho() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nova() {
      return {
        x: Math.random() * w, y: h + 10,
        vx: (Math.random() - .5) * .4, vy: -(0.3 + Math.random() * 1.1),
        r: 0.6 + Math.random() * 1.8, vida: 0, max: 180 + Math.random() * 260
      };
    }
    for (let i = 0; i < 90; i++) { const f = nova(); f.y = Math.random() * h; f.vida = Math.random() * f.max; faiscas.push(f); }
    let visivel = true;
    new IntersectionObserver(e => { visivel = e[0].isIntersecting; if (visivel) requestAnimationFrame(quadro); }).observe(canvas);
    function quadro() {
      if (!visivel || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      for (const f of faiscas) {
        f.x += f.vx; f.y += f.vy; f.vida++;
        const a = Math.sin(Math.PI * f.vida / f.max);       // acende e apaga suavemente
        ctx.fillStyle = `rgba(255,${60 + (f.r * 40) | 0},30,${a * .8})`;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        if (f.vida > f.max || f.y < -10) Object.assign(f, nova());
      }
      requestAnimationFrame(quadro);
    }
    window.addEventListener("resize", tamanho);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) requestAnimationFrame(quadro); });
    tamanho(); requestAnimationFrame(quadro);
  }

  /* ---------- 4. Tela animada da ECU ----------
     Simula uma acelerada: o rpm sobe até perto do corte e volta,
     e MAP e lambda acompanham. O arco vermelho segue o rpm. */
  const arco = document.getElementById("arcoRpm");
  const tRpm = document.getElementById("telaRpm");
  const tMap = document.getElementById("telaMap");
  const tLam = document.getElementById("telaLambda");
  const miniRpm = document.querySelectorAll(".mini-rpm");
  const RPM_MAX = 9000, ARCO = 503;            // 503 = comprimento do arco do desenho
  function atualizarTela(rpm) {
    const n = rpm / RPM_MAX;
    arco.style.strokeDashoffset = String(ARCO * (1 - n));
    tRpm.textContent = String(Math.round(rpm / 10) * 10);
    tMap.textContent = (0.3 + n * 1.6).toFixed(2);           // bar
    tLam.textContent = (1.0 - n * 0.18).toFixed(2);          // fica mais rico em alta
    miniRpm.forEach(m => m.textContent = String(Math.round(rpm / 100) * 100));
  }
  if (arco) {
    if (semMovimento) atualizarTela(4300);
    else {
      const inicio = performance.now();
      setInterval(() => {
        const t = (performance.now() - inicio) / 1000;
        // ciclo de 6 s: sobe rápido, segura, desce
        const fase = (t % 6) / 6;
        const n = fase < .45 ? Math.pow(fase / .45, .8) : fase < .6 ? 1 : 1 - (fase - .6) / .4;
        atualizarTela(900 + n * 7200 + Math.sin(t * 11) * 60);
      }, 80);
    }
  }

  /* ---------- 5. Tabelas coloridas do GTmanager ----------
     valorMapa: fórmula de um mapa de injeção de EXEMPLO (não é mapa real).
     Cresce com a carga e tem um pico no meio da rotação (pico de torque). */
  function valorMapa(rpmN, cargaN) {
    const eficiencia = 0.72 + 0.30 * Math.exp(-Math.pow(rpmN - 0.55, 2) / 0.05) - 0.10 * rpmN * rpmN;
    return 1.1 + 15.5 * Math.pow(cargaN, 1.15) * eficiencia;
  }
  const CORES = [[46,109,180],[43,166,160],[155,197,61],[242,193,78],[232,116,59],[215,38,61]];
  function corCalor(n) {
    n = Math.min(1, Math.max(0, n)) * (CORES.length - 1);
    const a = Math.floor(n), b = Math.min(a + 1, CORES.length - 1), f = n - a;
    return CORES[a].map((c, i) => Math.round(c + (CORES[b][i] - c) * f));
  }
  const COLUNAS = 32;                               // mapa real da ECU: 32 x 32
  const VMAX = valorMapa(0.55, 1);
  const tabelas = [];
  document.querySelectorAll(".tabela-mini").forEach(tab => {
    const linhas = Number(tab.dataset.tabela) || 16; // 32 na seção do GTmanager, 16 no cartão
    tab.style.gridTemplateColumns = `repeat(${COLUNAS}, 1fr)`;
    const celulas = [];
    for (let lin = linhas - 1; lin >= 0; lin--) {   // carga maior em cima, como no software
      celulas[lin] = [];
      for (let col = 0; col < COLUNAS; col++) {
        const [r, g, b] = corCalor(valorMapa(col / (COLUNAS - 1), lin / (linhas - 1)) / VMAX);
        const c = document.createElement("i");
        c.style.background = `rgb(${r},${g},${b})`;
        tab.appendChild(c);
        celulas[lin][col] = c;
      }
    }
    tabelas.push({ celulas, linhas, ativa: null });
  });
  /* Célula acesa percorrendo a tabela (o "ponto de funcionamento" do motor) */
  if (tabelas.length && !semMovimento) {
    const inicio = performance.now();
    setInterval(() => {
      const t = (performance.now() - inicio) / 1000;
      const rpmN = Math.min(1, Math.max(0, .5 + .38 * Math.sin(t * .5) + .08 * Math.sin(t * 1.7)));
      const carN = Math.min(1, Math.max(0, .47 + .3 * Math.sin(t * .37 + 1.1) + .12 * Math.sin(t * 1.3)));
      for (const tb of tabelas) {
        const c = tb.celulas[Math.round(carN * (tb.linhas - 1))][Math.round(rpmN * (COLUNAS - 1))];
        if (c === tb.ativa) continue;
        if (tb.ativa) tb.ativa.classList.remove("ativa");
        c.classList.add("ativa"); tb.ativa = c;
      }
    }, 120);
  }

  /* ---------- 6. Conector de 68 pinos (SVG) ---------- */
  const svg = document.getElementById("conector");
  if (svg) {
    const NS = "http://www.w3.org/2000/svg";
    const el = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; };
    el("rect", { x: 10, y: 40, width: 660, height: 140, rx: 12, fill: "#22252B", stroke: "#3A3E45", "stroke-width": 2 });
    el("rect", { x: 300, y: 22, width: 80, height: 22, rx: 4, fill: "#22252B", stroke: "#3A3E45", "stroke-width": 2 });
    const pinos = [];
    for (let fila = 0; fila < 2; fila++)
      for (let k = 0; k < 34; k++)
        pinos.push({ k, fila, e: el("rect", { x: 29 + k * 18.4, y: fila ? 126 : 76, width: 10, height: 18, rx: 2, fill: "#3A3E45" }) });
    const txt = (x, s) => { const e = el("text", { x, y: 205, fill: "#A5ABB4", "font-size": 13, "font-family": "Barlow, sans-serif" }); e.textContent = s; };
    txt(26, "1"); txt(630, "68");
    /* "onda" vermelha percorrendo os pinos */
    function onda(agora) {
      const t = agora / 1000;
      for (const p of pinos) {
        const fase = (p.fila ? 33 - p.k : p.k) / 34;
        const n = Math.pow(Math.max(0, Math.sin((fase - t * .35) * Math.PI * 2)), 6);
        p.e.setAttribute("fill", `rgb(${58 + 167 * n | 0},${62 - 56 * n | 0},${69 - 69 * n | 0})`);
      }
      if (!semMovimento) requestAnimationFrame(onda);
    }
    requestAnimationFrame(onda);
  }

  /* ---------- 7. Ano no rodapé e idioma ---------- */
  document.getElementById("ano").textContent = new Date().getFullYear();
  document.addEventListener("idiomaTrocado", montarDownloads);
  trocarIdioma(idiomaAtual);
})();
