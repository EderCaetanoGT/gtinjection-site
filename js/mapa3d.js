/* =====================================================================
   mapa3d.js — mapa de injeção 3D da abertura do site
   ---------------------------------------------------------------------
   O que este arquivo faz:
   1. Gera um mapa de injeção "de exemplo" (38 linhas de carga x 35
      colunas de rotação — o mesmo tamanho da tabela real da ECU).
   2. Desenha esse mapa em 3D num <canvas>, girando devagar, com as
      cores de mapa de calor (azul = pouco combustível, vermelho = muito).
   3. Faz um ponto luminoso percorrer o mapa como se o motor estivesse
      funcionando, e mostra rpm / kPa / ms "ao vivo" na tela.
   4. Deixa o visitante girar o mapa arrastando com o mouse ou o dedo.

   Não usa nenhuma biblioteca: só JavaScript puro e o canvas 2D,
   para o site carregar rápido em qualquer hospedagem.

   IMPORTANTE: os valores são ilustrativos, não são um mapa real de motor.
   ===================================================================== */

(function () {

  /* ---------- Tamanho da tabela (igual à ECU) ---------- */
  const COLUNAS = 35;   // eixo de rotação (rpm)
  const LINHAS  = 38;   // eixo de carga (kPa)

  /* Faixas usadas para mostrar os números "ao vivo" */
  const RPM_MIN = 600,  RPM_MAX = 8000;
  const KPA_MIN = 20,   KPA_MAX = 250;

  /* ---------- Fórmula do mapa de exemplo ----------
     rpmN e cargaN vão de 0 a 1. Devolve um tempo de injeção em ms.
     - Cresce com a carga (mais ar = mais combustível).
     - Tem uma "lombada" no meio da rotação, onde o motor enche melhor
       os cilindros (pico de torque), como num mapa de verdade.
     Fica disponível como window.valorMapa para o site.js usar a
     MESMA fórmula na tabelinha do GTmanager. */
  function valorMapa(rpmN, cargaN) {
    const eficiencia = 0.72
      + 0.30 * Math.exp(-Math.pow(rpmN - 0.55, 2) / 0.05)   // pico de torque
      - 0.10 * rpmN * rpmN;                                 // queda em alta
    return 1.1 + 15.5 * Math.pow(cargaN, 1.15) * eficiencia;
  }
  window.valorMapa = valorMapa;
  window.MAPA_TAMANHO = { COLUNAS, LINHAS };

  /* Valor máximo possível, para transformar ms em altura (0 a 1) */
  let VALOR_MAX = 0;
  for (let i = 0; i < COLUNAS; i++)
    for (let j = 0; j < LINHAS; j++)
      VALOR_MAX = Math.max(VALOR_MAX, valorMapa(i / (COLUNAS - 1), j / (LINHAS - 1)));
  window.MAPA_VALOR_MAX = VALOR_MAX;

  /* ---------- Cores de mapa de calor ----------
     Mesmas cores das variáveis --calor-1 a --calor-6 do CSS. */
  const CORES_CALOR = [
    [46, 109, 180],   // azul
    [43, 166, 160],   // verde-água
    [155, 197, 61],   // verde
    [242, 193, 78],   // amarelo
    [232, 116, 59],   // laranja
    [215, 38, 61]     // vermelho
  ];
  /* Recebe n de 0 a 1 e devolve a cor [r,g,b] misturando as vizinhas */
  function corCalor(n) {
    n = Math.min(1, Math.max(0, n)) * (CORES_CALOR.length - 1);
    const a = Math.floor(n), b = Math.min(a + 1, CORES_CALOR.length - 1), f = n - a;
    const ca = CORES_CALOR[a], cb = CORES_CALOR[b];
    return [ca[0] + (cb[0] - ca[0]) * f, ca[1] + (cb[1] - ca[1]) * f, ca[2] + (cb[2] - ca[2]) * f];
  }
  window.corCalor = corCalor;

  /* ---------- Pré-calcula a altura (0 a 1) de cada ponto ---------- */
  const altura = [];
  for (let j = 0; j < LINHAS; j++) {
    altura[j] = [];
    for (let i = 0; i < COLUNAS; i++)
      altura[j][i] = valorMapa(i / (COLUNAS - 1), j / (LINHAS - 1)) / VALOR_MAX;
  }

  /* ---------- Canvas ---------- */
  const canvas = document.getElementById("mapa3d");
  if (!canvas) return;                      // página sem o mapa: não faz nada
  const ctx = canvas.getContext("2d");

  const lerRpm = document.getElementById("lerRpm");
  const lerKpa = document.getElementById("lerKpa");
  const lerMs  = document.getElementById("lerMs");

  /* Quem pediu ao sistema "reduzir movimento" vê o mapa parado */
  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let largura = 0, alturaTela = 0, escala = 1;

  /* Ajusta o canvas ao tamanho da tela. Usa devicePixelRatio para ficar
     nítido em telas de alta resolução (celulares, notebooks retina). */
  function redimensionar() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    largura = r.width; alturaTela = r.height;
    canvas.width = Math.round(largura * dpr);
    canvas.height = Math.round(alturaTela * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Tamanho do mapa proporcional à tela
    escala = Math.min(largura * (largura > 760 ? 0.4 : 0.66), alturaTela * 0.6);
    if (semMovimento) desenhar(0);
  }

  /* ---------- Câmera ----------
     giro  = rotação em torno do eixo vertical (muda com o tempo e com o arraste)
     incl  = inclinação: o quanto olhamos o mapa "de cima" */
  let giro = -0.75;
  const incl = 0.72;

  /* Converte um ponto 3D do mapa (x, y, z de -0,5 a 0,5) em posição na tela.
     Devolve [xTela, yTela, profundidade]. */
  function projetar(x, y, z) {
    // gira em torno do eixo vertical
    const cg = Math.cos(giro), sg = Math.sin(giro);
    const x1 = x * cg - z * sg;
    const z1 = x * sg + z * cg;
    // inclina para olhar de cima
    const ci = Math.cos(incl), si = Math.sin(incl);
    // (o que está mais ao fundo sobe na tela; o que é mais alto fica mais perto)
    const y2 = y * ci + z1 * si;
    const z2 = z1 * ci - y * si;
    // perspectiva: o que está longe fica menor
    const p = 3.4 / (3.4 + z2);
    // posição do centro do mapa na tela (à direita no computador, embaixo no celular)
    const cx = largura > 760 ? largura * 0.68 : largura * 0.5;
    const cy = largura > 760 ? alturaTela * 0.5 : alturaTela * 0.8;
    return [cx + x1 * escala * p, cy - y2 * escala * p, z2];
  }

  /* ---------- Ponto de funcionamento do motor ----------
     Percorre o mapa de forma suave e "orgânica" somando senos
     com velocidades diferentes. Devolve rpmN e cargaN de 0 a 1. */
  function pontoMotor(t) {
    const rpmN = 0.5 + 0.38 * Math.sin(t * 0.33) + 0.08 * Math.sin(t * 1.27);
    const cargaN = 0.47 + 0.30 * Math.sin(t * 0.25 + 1.1) + 0.12 * Math.sin(t * 0.93);
    return [Math.min(1, Math.max(0, rpmN)), Math.min(1, Math.max(0, cargaN))];
  }

  const ALTURA_3D = 0.55;    // altura máxima do relevo em relação ao tamanho do mapa
  let subida = semMovimento ? 1 : 0;   // animação de entrada: o relevo "sobe" do chão

  /* ---------- Desenho de um quadro ---------- */
  function desenhar(t) {
    ctx.clearRect(0, 0, largura, alturaTela);

    // 1) Projeta todos os pontos da grade
    const pts = [];
    for (let j = 0; j < LINHAS; j++) {
      pts[j] = [];
      for (let i = 0; i < COLUNAS; i++) {
        const x = i / (COLUNAS - 1) - 0.5;
        const z = j / (LINHAS - 1) - 0.5;
        const y = altura[j][i] * ALTURA_3D * subida - 0.12;
        pts[j][i] = projetar(x, y, z);
      }
    }

    // 2) Monta os quadradinhos (células) e ordena do mais longe para o
    //    mais perto, para os da frente cobrirem os de trás.
    const celulas = [];
    for (let j = 0; j < LINHAS - 1; j++) {
      for (let i = 0; i < COLUNAS - 1; i++) {
        const a = pts[j][i], b = pts[j][i + 1], c = pts[j + 1][i + 1], d = pts[j + 1][i];
        const prof = (a[2] + b[2] + c[2] + d[2]) / 4;
        const v = (altura[j][i] + altura[j][i + 1] + altura[j + 1][i + 1] + altura[j + 1][i]) / 4;
        celulas.push([prof, a, b, c, d, v]);
      }
    }
    celulas.sort((p, q) => q[0] - p[0]);

    // 3) Desenha as células: preenchimento translúcido + contorno colorido
    ctx.lineWidth = 1;
    for (const [prof, a, b, c, d, v] of celulas) {
      const [r, g, bl] = corCalor(v * (0.35 + 0.65 * subida));
      // células mais distantes ficam um pouco mais apagadas (profundidade)
      const nevoa = Math.max(0.35, Math.min(1, 1.1 - prof * 0.9));
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]);
      ctx.closePath();
      ctx.fillStyle = `rgba(${r|0},${g|0},${bl|0},${0.16 * nevoa})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${r|0},${g|0},${bl|0},${0.62 * nevoa})`;
      ctx.stroke();
    }

    // 4) Ponto de funcionamento: linha da rotação, linha da carga e o ponto
    const [rpmN, cargaN] = pontoMotor(t);
    const vMs = valorMapa(rpmN, cargaN);
    const yP = (vMs / VALOR_MAX) * ALTURA_3D * subida - 0.12;
    const xP = rpmN - 0.5, zP = cargaN - 0.5;

    // linha que segue o relevo na rotação atual (atravessa todas as cargas)
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let k = 0; k <= 40; k++) {
      const cz = k / 40;
      const y = valorMapa(rpmN, cz) / VALOR_MAX * ALTURA_3D * subida - 0.12;
      const p = projetar(xP, y + 0.002, cz - 0.5);
      k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
    }
    ctx.stroke();
    // linha que segue o relevo na carga atual (atravessa todas as rotações)
    ctx.beginPath();
    for (let k = 0; k <= 40; k++) {
      const cx = k / 40;
      const y = valorMapa(cx, cargaN) / VALOR_MAX * ALTURA_3D * subida - 0.12;
      const p = projetar(cx - 0.5, y + 0.002, zP);
      k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
    }
    ctx.stroke();

    // haste vertical do "chão" até o ponto
    const pChao = projetar(xP, -0.12, zP);
    const pPonto = projetar(xP, yP, zP);
    ctx.strokeStyle = "rgba(242,169,59,.5)";
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(pChao[0], pChao[1]); ctx.lineTo(pPonto[0], pPonto[1]); ctx.stroke();
    ctx.setLineDash([]);

    // o ponto com brilho
    ctx.save();
    ctx.shadowColor = "rgba(242,169,59,.95)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#FFD08A";
    ctx.beginPath(); ctx.arc(pPonto[0], pPonto[1], 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 5) Atualiza os números ao vivo
    if (lerRpm) {
      lerRpm.textContent = String(Math.round((RPM_MIN + rpmN * (RPM_MAX - RPM_MIN)) / 10) * 10);
      lerKpa.textContent = String(Math.round(KPA_MIN + cargaN * (KPA_MAX - KPA_MIN)));
      lerMs.textContent  = vMs.toFixed(2);
    }

    // 6) Avisa o site.js qual célula está ativa (para acender na tabelinha)
    const col = Math.round(rpmN * (COLUNAS - 1));
    const lin = Math.round(cargaN * (LINHAS - 1));
    if (col !== ultimaCol || lin !== ultimaLin) {
      ultimaCol = col; ultimaLin = lin;
      document.dispatchEvent(new CustomEvent("pontoMapa", { detail: { col, lin } }));
    }
  }
  let ultimaCol = -1, ultimaLin = -1;

  /* ---------- Arrastar para girar ---------- */
  let arrastando = false, xAnterior = 0, velocidadeArraste = 0;
  canvas.addEventListener("pointerdown", e => {
    arrastando = true; xAnterior = e.clientX;
    canvas.classList.add("arrastando");
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    if (!arrastando) return;
    const dx = e.clientX - xAnterior;
    xAnterior = e.clientX;
    giro += dx * 0.008;
    velocidadeArraste = dx * 0.008;        // guarda o "embalo" para soltar com inércia
    if (semMovimento) desenhar(tempoParado);
  });
  const soltar = () => { arrastando = false; canvas.classList.remove("arrastando"); };
  canvas.addEventListener("pointerup", soltar);
  canvas.addEventListener("pointercancel", soltar);

  /* ---------- Laço de animação ---------- */
  const tempoParado = 6;                   // instante fixo usado sem movimento
  let visivel = true, inicio = null, rodando = false;

  function quadro(agora) {
    rodando = false;
    if (!visivel || document.hidden) return;   // fora da tela: economiza bateria
    if (inicio === null) inicio = agora;
    const t = (agora - inicio) / 1000;

    // entrada: o relevo sobe do chão em ~1,8 s (curva suave no final)
    if (subida < 1) subida = Math.min(1, t / 1.8), subida = 1 - Math.pow(1 - subida, 3);

    // giro automático lento + inércia do arraste
    if (!arrastando) {
      giro += 0.0018 + velocidadeArraste;
      velocidadeArraste *= 0.94;
    }

    desenhar(t + 4);
    pedirQuadro();
  }
  function pedirQuadro() {
    if (!rodando && !semMovimento) { rodando = true; requestAnimationFrame(quadro); }
  }

  /* Pausa a animação quando a abertura sai da tela */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entradas => {
      visivel = entradas[0].isIntersecting;
      if (visivel) pedirQuadro();
    }).observe(canvas);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pedirQuadro(); });

  window.addEventListener("resize", redimensionar);
  redimensionar();

  if (semMovimento) desenhar(tempoParado);
  else pedirQuadro();
})();
