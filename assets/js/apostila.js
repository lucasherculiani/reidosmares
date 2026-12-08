/* =========================================================
   Apostila Arrais-Amador e Motonauta — montagem do HTML
   Usado pela página do aluno (/aluno/apostila/) e pela versão
   para impressão. O conteúdo vem do Firestore (coleção
   "apostila"), liberado só para Premium e administradores.
   ========================================================= */

export const IMG_BASE = '/assets/apostila/img/';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

/** Lista de seções (h2) de uma unidade, para o sumário lateral. */
export function secoesDaUnidade(u) {
  return (u.blocos || []).filter(b => b.t === 'h2').map(b => ({ id: `u${u.n}-${slug(b.html)}`, titulo: b.html.replace(/<[^>]+>/g, '') }));
}

function bloco(b, u, img) {
  switch (b.t) {
    case 'h2': return `<h2 class="ap-h2" id="u${u.n}-${slug(b.html)}">${b.html}</h2>`;
    case 'h3': return `<h3 class="ap-h3">${b.html}</h3>`;
    case 'p': return `<p>${b.html}</p>`;
    case 'nota': return `<p class="ap-nota">${b.html}</p>`;
    case 'aside': return `<aside class="ap-lado">${b.html}</aside>`;
    case 'caixa': return `<div class="ap-caixa">${b.html}</div>`;
    case 'lista': {
      let cls = b.de === 'aside' ? 'ap-lista ap-lista-lado' : b.de === 'nota' ? 'ap-lista ap-lista-nota' : 'ap-lista';
      if (b.itens.every(i => /^(<b>|<i>)*\s*(\d{1,2}|[a-z])[\.\)]/.test(i))) cls += ' ap-lista-num';
      return `<ul class="${cls}">${b.itens.map(i => `<li>${i}</li>`).join('')}</ul>`;
    }
    case 'tabela': {
      const [cab, ...corpo] = b.linhas;
      return `<div class="ap-tabela"><table><thead><tr>${cab.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${corpo.map(l => `<tr>${l.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    case 'fig': {
      const larg = Math.min(b.w / 2.6 * 1.35, 680);           // tamanho natural aproximado em px
      const classe = b.tipo === 'quadro' ? 'ap-fig ap-quadro' : (larg < 260 ? 'ap-fig ap-fig-p' : 'ap-fig');
      const leg = [b.titulo, b.legenda].filter(Boolean).map(esc).join(' — ');
      return `<figure class="${classe}" style="--larg:${Math.round(larg)}px">
        <img src="${img}${b.src}" width="${b.w}" height="${b.h}" loading="lazy" alt="${esc(b.titulo || b.legenda || 'Ilustração da apostila')}">
        ${leg ? `<figcaption>${leg}</figcaption>` : ''}</figure>`;
    }
    case 'simulado':
      return `<div class="ap-treino nao-imprimir"><div><strong>Parabéns, você concluiu esta unidade!</strong>
        <span>Agora treine com os simulados de ${esc(b.disciplina)} na área do aluno.</span></div>
        <a class="btn btn-ouro btn-pequeno" href="https://reidosmares.com.br/aluno/">Fazer os simulados</a></div>
        <p class="ap-treino-impresso so-imprimir">Parabéns por concluir esta unidade! Treine com os simulados online de
        <b>${esc(b.disciplina)}</b> em <b>reidosmares.com.br/aluno</b>.</p>`;
    default: return '';
  }
}

/** HTML de uma unidade completa (abertura + conteúdo). */
export function htmlUnidade(u, img = IMG_BASE) {
  const corpo = (u.blocos || []).map(b => bloco(b, u, img)).join('\n');
  const rotulo = u.n === 11 ? 'Anexos' : `Unidade ${u.n}`;
  return `<section class="ap-unidade" id="unidade-${u.n}" data-titulo="${esc(u.n === 11 ? 'Anexos' : `Unidade ${u.n} · ${u.titulo}`)}">
    <header class="ap-abertura">
      <span class="ap-num">${u.n === 11 ? '+' : String(u.n).padStart(2, '0')}</span>
      <div><span class="ap-rotulo">${rotulo}</span><h1>${esc(u.n === 11 ? 'Anexos' : u.titulo)}</h1>
      ${u.categoria ? `<span class="ap-cat">${esc(u.categoria)}</span>` : ''}</div>
    </header>
    <div class="ap-corpo">${corpo}</div>
  </section>`;
}

/** Capa e páginas iniciais (apresentação, habilitação, como estudar). */
export function htmlAbertura(intro, unidades, img = IMG_BASE) {
  const sumario = unidades.map(u => `<li><a href="#unidade-${u.n}"><span>${u.n === 11 ? '+' : String(u.n).padStart(2, '0')}</span>
      <b>${esc(u.n === 11 ? 'Anexos: Bandeiras do Código Internacional de Sinais e Quadro de Infrações' : u.titulo)}</b>
      <em>${esc(u.categoria || '')}</em></a></li>`).join('');
  return `<section class="ap-capa" id="capa" style="--capa:url('${img}capa-fundo.webp')">
      <div class="ap-capa-topo"><img src="/assets/img/logo-320.png" alt="Escola Náutica Rei dos Mares"><div><span>Escola Náutica</span><strong>Rei dos Mares</strong><em>Guaratuba · PR</em></div></div>
      <div class="ap-capa-meio">
        <span class="ap-capa-rotulo">Apostila preparatória</span>
        <h1>Arrais-Amador<br><span>e Motonauta</span></h1>
        <i class="ap-capa-traco"></i>
        <p>Obtenção da Carteira de Habilitação para conduzir embarcações e pilotar moto aquática na atividade de esporte e recreio, nos limites da navegação interior.</p>
        <div class="ap-capa-selos"><b>8ª edição</b><span>Base: NORMAM-03/DPC e NORMAM-34/DPC</span></div>
      </div>
      <div class="ap-capa-base">
        <div><small>WhatsApp</small><b>(41) 99631-2186</b></div>
        <div><small>Instagram</small><b>@reidosmares_escolanautica</b></div>
        <p>Simulados: reidosmares.com.br/aluno</p>
      </div>
    </section>
    <section class="ap-unidade ap-intro" id="apresentacao" data-titulo="Apresentação">
      <div class="ap-corpo">
        <div class="ap-caixa ap-importante"><b>Importante:</b> ${intro.importante}</div>
        <h2 class="ap-h2" id="sumario">Sumário</h2>
        <ol class="ap-sumario">${sumario}</ol>
        ${(intro.blocos || []).map(b => bloco(b, { n: 0 }, img)).join('\n')}
      </div>
    </section>`;
}
