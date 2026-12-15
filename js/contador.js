/* =====================================================================
   contador.js — AVISA O SERVIDOR QUE ALGUÉM ABRIU O SITE
   ---------------------------------------------------------------------
   Manda um aviso pequeno, em segundo plano, para o visita.php.
   Não usa cookie e não guarda dado pessoal: o servidor só guarda um
   código anônimo por dia (ver includes/nucleo.php).
   Robôs que não rodam JavaScript não são contados.
   ===================================================================== */
(function () {
  try {
    // sendBeacon: jeito próprio dos navegadores para avisos que não atrapalham a página
    if (navigator.sendBeacon) {
      navigator.sendBeacon("visita.php");
    } else {
      fetch("visita.php", { method: "POST", keepalive: true });
    }
  } catch (e) {
    // Se falhar, o site segue normal
  }
})();
