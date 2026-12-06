// =========================================================
// Encaixe de página: cada página de documento ocupa exatamente
// uma folha A4. Se o conteúdo passar da folha, ele é reduzido
// proporcionalmente até caber; nunca vaza para a folha seguinte
// e dois documentos nunca dividem a mesma folha.
// =========================================================
let mmPx = null;
const pxPorMm = () => {
  if (mmPx) return mmPx;
  const t = document.createElement('div'); t.style.cssText = 'position:absolute;visibility:hidden;width:100mm;height:0';
  document.body.appendChild(t); mmPx = t.getBoundingClientRect().width / 100; t.remove(); return mmPx;
};

export function encaixar() {
  const sheet = document.getElementById('sheet'); if (!sheet) return;
  const alturaFolha = 297 * pxPorMm();
  sheet.querySelectorAll('.page').forEach(pg => {
    let folha = pg.parentElement;
    if (!folha.classList.contains('rdm-folha')) {
      folha = document.createElement('div'); folha.className = 'rdm-folha';
      pg.replaceWith(folha); folha.appendChild(pg);
    }
    pg.style.transform = ''; pg.style.minHeight = '';
    const h = pg.scrollHeight;
    if (h > alturaFolha + 1) {
      // mede a altura real do conteúdo e reduz a escala até a página inteira caber na folha
      pg.style.minHeight = '0';
      const k = Math.min(1, (alturaFolha - 2) / pg.scrollHeight);
      pg.style.minHeight = `${296 / k}mm`; // depois de reduzida, a página ocupa a folha toda (rodapé no pé)
      pg.style.transform = `translateX(${(210 - 210 * k) / 2}mm) scale(${k})`;
      pg.dataset.escala = k.toFixed(3);
    } else delete pg.dataset.escala;
  });
}

export function iniciarEncaixe() {
  const sheet = document.getElementById('sheet'); if (!sheet) return;
  let agendado = 0;
  const rodar = () => { cancelAnimationFrame(agendado); agendado = requestAnimationFrame(() => { obs.disconnect(); encaixar(); obs.observe(sheet, { childList: true, subtree: false }); }); };
  const obs = new MutationObserver(rodar);
  obs.observe(sheet, { childList: true });
  document.fonts?.ready.then(rodar);
  addEventListener('beforeprint', encaixar);
}
