/* =====================================================================
   site.js — partes do site montadas ou animadas por JavaScript
   ---------------------------------------------------------------------
   1. Menu do celular
   2. Lista de downloads (lida de js/downloads.js, no idioma escolhido)
   3. Faíscas vermelhas no banner
   4. Tela animada da ECU (rpm, MAP, lambda subindo e descendo)
   5. Tabela de ignição do GTmanager (réplica animada da tela real)
   6. Conector de 68 pinos
   7. Ano no rodapé e idioma inicial
   8. Carrossel de fotos da ECU no topo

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

    // Manuais: se a lista estiver vazia (manuais retirados para correção),
    // esconde o bloco inteiro "Manuais e diagramas" para não ficar um título sem nada embaixo
    const manuais = DOWNLOADS.manuais || [];
    const blocoManuais = document.getElementById("blocoManuais");
    if (blocoManuais) blocoManuais.hidden = manuais.length === 0;
    document.getElementById("listaManuais").innerHTML = manuais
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

  /* ---------- 5. Tabela de ignição do GTmanager (réplica da tela real) ----------
     Monta a "Tabela de ignição RPM X MAP" igual ao programa:
     - linhas = rotação (8500 em cima até 400 embaixo), colunas = pressão (MAP, em bar)
     - valores em graus de avanço, com as mesmas cores (verde = pouco avanço, laranja = muito)
     Animação:
     - o "ponto de funcionamento" do motor anda pela tabela (borda preta), como no programa
     - de tempos em tempos um bloco de células é selecionado e ajustado em passos de 0,5°
     - o visitante pode clicar numa célula e usar − / + (a animação automática pausa um pouco) */
  const tabGtm = document.getElementById("gtm-tabela");
  if (tabGtm) {
    // Eixos iguais aos da tela real
    const RPMS = [8500, 8000, 7500, 7000, 6500, 6000, 5500, 5000, 4500, 4000, 3500, 3000,
                  2800, 2600, 2400, 2200, 2000, 1800, 1600, 1400, 1200, 1000, 800, 600, 400];
    const MAPS = [-1, -.9, -.8, -.7, -.6, -.5, -.4, -.3, -.2, -.1, 0,
                  .25, .5, .75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5];
    // Avanço com vácuo (MAP <= 0) para cada rotação, copiado do mapa da tela real
    const BASE = { 3500: 26.6, 3000: 23.3, 2800: 22, 2600: 20.6, 2400: 19.3, 2200: 18, 2000: 16.6,
                   1800: 15.3, 1600: 14, 1400: 12.6, 1200: 11.3 };
    function avancoOriginal(rpm, col) {
      const base = rpm >= 4000 ? 30 : rpm <= 1000 ? 10 : BASE[rpm];
      const k = col - 10;                              // colunas com pressão positiva (turbo)
      return k <= 0 ? base : Math.max(5, base - 2 * k); // tira 2° a cada 0,25 bar, mínimo 5°
    }
    // Cor da célula: verde (5°) -> amarelo -> laranja (30°), como no GTmanager
    const PALETA = [[88, 201, 107], [196, 214, 74], [247, 205, 66], [243, 164, 52]];
    function corAvanco(v) {
      let n = Math.min(1, Math.max(0, (v - 5) / 25)) * (PALETA.length - 1);
      const a = Math.floor(Math.min(n, PALETA.length - 1.001)), f = n - a;
      const c = PALETA[a].map((x, i) => Math.round(x + (PALETA[a + 1][i] - x) * f));
      return `rgb(${c})`;
    }

    // Monta a grade: canto + cabeçalho das colunas + linhas com o rpm à esquerda
    const NC = MAPS.length, NL = RPMS.length;
    const add = (cls, txt) => { const e = document.createElement("span"); e.className = cls; e.textContent = txt; tabGtm.appendChild(e); return e; };
    add("gtm-canto", "");
    MAPS.forEach(m => add("gtm-eixo", m.toFixed(2)));
    const cel = [];   // cel[linha][coluna] = { e: elemento, v: valor atual, orig: valor original }
    RPMS.forEach((rpm, l) => {
      add("gtm-eixo gtm-rpm", rpm);
      cel[l] = MAPS.map((m, c) => {
        const orig = avancoOriginal(rpm, c);
        const e = add("gtm-cel", "");
        e.dataset.l = l; e.dataset.c = c;
        return { e, v: orig, orig };
      });
    });
    // Escreve valor e cor de uma célula
    function pintar(x) {
      x.e.textContent = x.v.toFixed(1);
      x.e.style.background = corAvanco(x.v);
    }
    cel.flat().forEach(pintar);

    const elRpm = document.getElementById("gtm-rpm");
    const elPonto = document.getElementById("gtm-ponto");
    const elDelta = document.getElementById("gtm-delta");
    let selecao = [];          // células selecionadas para ajuste
    let pausaAuto = 0;         // até quando a animação automática fica parada (clique do visitante)

    function selecionar(lista) {
      selecao.forEach(x => x.e.classList.remove("sel"));
      selecao = lista;
      selecao.forEach(x => x.e.classList.add("sel"));
      mostrarDelta();
    }
    // Mostra quanto a seleção está diferente do mapa original
    function mostrarDelta() {
      if (!selecao.length) { elDelta.textContent = "0.0°"; return; }
      const d = selecao[0].v - selecao[0].orig;
      elDelta.textContent = (d > 0 ? "+" : "") + d.toFixed(1) + "°";
      elDelta.className = d > 0 ? "mais" : d < 0 ? "menos" : "";
    }
    // Soma "passo" graus em todas as células selecionadas (limitado de 5° a 40°)
    function ajustar(passo) {
      selecao.forEach(x => {
        x.v = Math.min(40, Math.max(5, Math.round((x.v + passo) * 2) / 2));
        pintar(x);
        x.e.classList.remove("piscar"); void x.e.offsetWidth; x.e.classList.add("piscar");
      });
      mostrarDelta();
    }

    // Visitante: clicar numa célula seleciona; − e + ajustam
    tabGtm.addEventListener("click", ev => {
      const e = ev.target.closest(".gtm-cel"); if (!e) return;
      selecionar([cel[e.dataset.l][e.dataset.c]]);
      pausaAuto = performance.now() + 10000;
    });
    document.getElementById("gtm-menos").addEventListener("click", () => { ajustar(-.5); pausaAuto = performance.now() + 10000; });
    document.getElementById("gtm-mais").addEventListener("click", () => { ajustar(.5); pausaAuto = performance.now() + 10000; });

    // Ponto de funcionamento: rpm e MAP simulados, a célula correspondente ganha borda preta
    let ativa = null, visivel = true;
    if ("IntersectionObserver" in window)
      new IntersectionObserver(en => { visivel = en[0].isIntersecting; }).observe(tabGtm);
    function linhaDoRpm(rpm) {          // linha com o rpm mais próximo
      let m = 0;
      RPMS.forEach((r, i) => { if (Math.abs(r - rpm) < Math.abs(RPMS[m] - rpm)) m = i; });
      return m;
    }
    function colunaDoMap(map) {
      let m = 0;
      MAPS.forEach((v, i) => { if (Math.abs(v - map) < Math.abs(MAPS[m] - map)) m = i; });
      return m;
    }
    function moverPonto(t) {
      // ciclo de acelerada: marcha lenta -> aceleração com turbo -> desacelera
      const fase = (t % 14) / 14;
      const n = fase < .12 ? 0 : fase < .55 ? Math.pow((fase - .12) / .43, 1.3) : fase < .62 ? 1 : Math.max(0, 1 - (fase - .62) / .3);
      const acelerando = fase >= .12 && fase < .62;
      const rpm = 870 + n * 6400 + Math.sin(t * 9) * 25;
      const map = fase < .12 ? -.62 + Math.sin(t * 3) * .03
                : acelerando ? Math.min(2.2, -.4 + n * 2.6) : -.75 + n * .3;
      const x = cel[linhaDoRpm(rpm)][colunaDoMap(map)];
      elRpm.textContent = Math.round(rpm);
      elPonto.textContent = x.v.toFixed(1) + "°";
      if (x !== ativa) {
        if (ativa) ativa.e.classList.remove("ativa");
        x.e.classList.add("ativa"); ativa = x;
      }
    }

    // Ajuste automático: escolhe um bloco perto do ponto, sobe ou desce alguns passos
    let roteiro = [];        // fila de passos do ajuste em andamento
    function novoAjuste() {
      const l0 = Math.max(0, Math.min(NL - 2, linhaDoRpm(1200 + Math.random() * 5000)));
      const c0 = 11 + Math.floor(Math.random() * 7);   // região com turbo, onde mais se mexe
      const bloco = [];
      for (let l = l0; l < l0 + 2; l++) for (let c = c0; c < c0 + 3; c++) bloco.push(cel[l][c]);
      selecionar(bloco);
      // se o bloco já foi mexido, volta para o original; senão, mexe ±1 a 1,5°
      const d = bloco[0].v - bloco[0].orig;
      const passos = d !== 0 ? Math.round(Math.abs(d) * 2) : 2 + Math.floor(Math.random() * 2);
      const passo = d !== 0 ? -Math.sign(d) * .5 : (Math.random() < .5 ? .5 : -.5);
      roteiro = Array(passos).fill(passo);
    }

    if (semMovimento) {
      moverPonto(2);              // sem animação: só mostra um ponto fixo
    } else {
      const inicio = performance.now();
      let proximoPasso = 0;
      setInterval(() => {
        if (!visivel) return;
        const agora = performance.now(), t = (agora - inicio) / 1000;
        moverPonto(t);
        if (agora < pausaAuto || agora < proximoPasso) return;
        if (roteiro.length) {                     // um passo do ajuste a cada 0,45 s
          ajustar(roteiro.shift());
          proximoPasso = agora + (roteiro.length ? 450 : 2200);
        } else {
          novoAjuste();
          proximoPasso = agora + 900;            // mostra a seleção antes de mexer
        }
      }, 90);
    }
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

  /* ---------- 8. Carrossel de fotos da ECU ----------
     Troca a foto sozinho a cada 5 segundos com o efeito da faixa vermelha
     (o desenho do efeito está no css/estilo.css). Aceita também setas,
     bolinhas, teclado (← →) e arrastar o dedo.
     Obs.: o carrossel troca sozinho mesmo com os "efeitos de animação"
     desligados no Windows (muitos PCs vêm assim), senão ele ficaria parado. */
  document.querySelectorAll("[data-carrossel]").forEach(carrossel => {
    const fotos = Array.from(carrossel.querySelectorAll(".carrossel-foto"));
    const areaPontos = carrossel.querySelector(".carrossel-pontos");
    if (fotos.length < 2) { carrossel.classList.add("sozinha"); return; }

    const DURACAO = 1150;   // tempo do efeito em ms (um pouco mais que a animação do CSS)
    let atual = 0, timer = null, ocupado = false;

    // cria a faixa vermelha por cima das fotos
    const area = document.createElement("div");
    area.className = "carrossel-area-faixa";
    const faixa = document.createElement("div");
    faixa.className = "carrossel-faixa";
    area.appendChild(faixa);
    carrossel.querySelector(".carrossel-fotos").appendChild(area);

    // cria uma bolinha para cada foto
    const pontos = fotos.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Foto " + (i + 1));
      b.addEventListener("click", () => { irPara(i, i < atual); reiniciar(); });
      areaPontos.appendChild(b);
      return b;
    });

    // marca a foto ativa e a bolinha certa (sem efeito)
    function marcar() {
      fotos.forEach((f, k) => {
        f.classList.toggle("ativa", k === atual);
        f.setAttribute("aria-hidden", k === atual ? "false" : "true");
      });
      pontos.forEach((p, k) => p.classList.toggle("ativa", k === atual));
    }

    // vai para a foto i; "voltando" = true faz a faixa varrer da direita para a esquerda
    function irPara(i, voltando) {
      const prox = (i + fotos.length) % fotos.length;
      if (prox === atual || ocupado) return;
      ocupado = true;
      const velha = fotos[atual], nova = fotos[prox];
      velha.classList.remove("ativa"); velha.classList.add("sai");
      nova.classList.toggle("volta", !!voltando);
      nova.classList.add("entra");
      // reinicia a animação da faixa (remove a classe, força o navegador a perceber e põe de novo)
      faixa.classList.remove("vai", "volta"); void faixa.offsetWidth;
      faixa.classList.add(voltando ? "volta" : "vai");
      atual = prox;
      pontos.forEach((p, k) => p.classList.toggle("ativa", k === atual));

      // terminado o efeito, a nova vira a ativa e a velha some
      setTimeout(() => {
        velha.classList.remove("sai");
        nova.classList.remove("entra", "volta");
        marcar();
        ocupado = false;
      }, DURACAO);
    }

    // troca automática
    function parar() { clearInterval(timer); timer = null; }
    function reiniciar() {
      parar();
      timer = setInterval(() => irPara(atual + 1, false), 5000);
    }

    carrossel.querySelector(".carrossel-anterior").addEventListener("click", () => { irPara(atual - 1, true); reiniciar(); });
    carrossel.querySelector(".carrossel-proxima").addEventListener("click", () => { irPara(atual + 1, false); reiniciar(); });
    carrossel.tabIndex = 0;
    carrossel.addEventListener("keydown", ev => {
      if (ev.key === "ArrowLeft")  { irPara(atual - 1, true);  reiniciar(); }
      if (ev.key === "ArrowRight") { irPara(atual + 1, false); reiniciar(); }
    });

    // arrastar o dedo para o lado no celular
    let inicioX = null;
    carrossel.addEventListener("touchstart", ev => { inicioX = ev.touches[0].clientX; }, { passive: true });
    carrossel.addEventListener("touchend", ev => {
      if (inicioX === null) return;
      const dx = ev.changedTouches[0].clientX - inicioX;
      if (Math.abs(dx) > 40) { dx < 0 ? irPara(atual + 1, false) : irPara(atual - 1, true); reiniciar(); }
      inicioX = null;
    });

    // não fica trocando foto com a aba escondida
    document.addEventListener("visibilitychange", () => document.hidden ? parar() : reiniciar());

    marcar();
    reiniciar();
  });

  /* ---------- 9. Chamadas que levam a outra parte da página ----------
     Ex.: "Faça já o seu download" no cartão do GTmanager. O cartão inteiro é um
     link; aqui o clique na chamada é "segurado" para ir aos Downloads em vez disso. */
  document.querySelectorAll("[data-ir]").forEach(el => {
    function ir(ev) {
      ev.preventDefault();          // não deixa o link do cartão agir
      ev.stopPropagation();
      const alvo = document.querySelector(el.dataset.ir);
      if (alvo) alvo.scrollIntoView({ behavior: semMovimento ? "auto" : "smooth" });
      history.replaceState(null, "", el.dataset.ir);   // deixa o endereço com #downloads
    }
    el.addEventListener("click", ir);
    el.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") ir(ev); });
  });

  /* ---------- 7. Ano no rodapé e idioma ---------- */
  document.getElementById("ano").textContent = new Date().getFullYear();
  document.addEventListener("idiomaTrocado", montarDownloads);
  trocarIdioma(idiomaAtual);
})();
