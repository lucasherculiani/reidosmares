// =========================================================
// Motor do simulado com correção na hora.
// - O aluno clica na alternativa e já vê se acertou.
// - Se errou, a alternativa certa fica verde e aparece o comentário.
// - O progresso fica salvo no navegador (pode fechar e continuar).
// =========================================================
import { esc, linkZap } from './escola.js';

const LETRAS = 'ABCDEF';

/**
 * @param {HTMLElement} el      onde desenhar
 * @param {object} sim          { id, titulo, categoria, questoes:[{enunciado, alternativas[], correta, comentario?, assunto?}] }
 * @param {object} opcoes       { aoTerminar(resultado), chamadaPremium(html|null), voltar() }
 */
export function iniciarSimulado(alvo, sim, opcoes = {}) {
  // cada simulado ganha um elemento novo (evita eventos duplicados)
  const el = document.createElement('div');
  el.style.scrollMarginTop = '90px'; // não esconder atrás do topo fixo
  alvo.replaceChildren(el);
  const chave = 'rdm-progresso-' + sim.id;
  const total = sim.questoes.length;
  let estado = { respostas: Array(total).fill(null), atual: 0, terminado: false };
  try {
    const salvo = JSON.parse(localStorage.getItem(chave) || 'null');
    if (salvo && salvo.respostas?.length === total && !salvo.terminado) estado = salvo;
  } catch {}

  const salvar = () => { try { localStorage.setItem(chave, JSON.stringify(estado)); } catch {} };
  const acertos = () => estado.respostas.filter((r, i) => r !== null && r === sim.questoes[i].correta).length;
  const erros = () => estado.respostas.filter((r, i) => r !== null && r !== sim.questoes[i].correta).length;
  const respondidas = () => estado.respostas.filter(r => r !== null).length;

  function desenhar() {
    if (estado.terminado) return desenharResultado();
    const i = estado.atual, q = sim.questoes[i], r = estado.respostas[i];
    const respondida = r !== null;
    const acertou = respondida && r === q.correta;
    el.innerHTML = `
    <div class="quiz">
      <div>
        <div class="quiz-topo">
          <div>
            ${opcoes.voltar ? '<button class="link-botao" data-acao="voltar">← Voltar aos simulados</button>' : ''}
            <h2>${esc(sim.titulo)}</h2>
          </div>
          <div class="placar"><span>${respondidas()}/${total}</span><span class="c">✓ ${acertos()}</span><span class="e">✗ ${erros()}</span></div>
        </div>
        <div class="barra"><i style="width:${(respondidas() / total) * 100}%"></i></div>
        <div class="questao">
          <div class="num">Questão ${i + 1} de ${total}${q.assunto ? `<span class="meta">${esc(q.assunto)}</span>` : ''}</div>
          <div class="enun">${esc(q.enunciado)}</div>
          <div class="alts">
            ${q.alternativas.map((a, k) => {
              let cls = '';
              if (respondida) {
                if (k === q.correta) cls = 'certa';
                else if (k === r) cls = 'errada';
                else cls = 'apagada';
              }
              return `<button class="alt ${cls}" data-alt="${k}" ${respondida ? 'disabled' : ''}><span class="letra">${LETRAS[k]}</span><span>${esc(a)}</span></button>`;
            }).join('')}
          </div>
          ${respondida ? `
          <div class="retorno ${acertou ? 'ok' : 'nok'}">
            <strong>${acertou ? 'Resposta certa!' : 'Resposta errada.'}</strong>
            ${acertou ? '' : `A resposta correta é <b>${LETRAS[q.correta]}) ${esc(q.alternativas[q.correta])}</b>.`}
            ${q.comentario ? `<div class="coment">💡 ${esc(q.comentario)}</div>` : ''}
          </div>` : ''}
          <div class="quiz-nav">
            <button class="btn btn-contorno btn-pequeno" data-acao="ant" ${i === 0 ? 'disabled' : ''}>← Anterior</button>
            ${i < total - 1
              ? `<button class="btn btn-azul btn-pequeno" data-acao="prox">${respondida ? 'Próxima →' : 'Pular →'}</button>`
              : `<button class="btn btn-ouro btn-pequeno" data-acao="fim">Ver resultado</button>`}
          </div>
        </div>
      </div>
      <aside class="painel">
        <h4>Gabarito</h4>
        <div class="mapa">
          ${estado.respostas.map((x, k) => {
            const c = x === null ? '' : (x === sim.questoes[k].correta ? 'c' : 'e');
            return `<button data-ir="${k}" class="${c} ${k === i ? 'atual' : ''}">${k + 1}</button>`;
          }).join('')}
        </div>
        <div class="legenda"><span><i style="background:var(--certo)"></i>Certa</span><span><i style="background:var(--errado)"></i>Errada</span><span><i style="border:1.5px solid var(--borda)"></i>Em branco</span></div>
        <button class="btn btn-ouro btn-pequeno btn-bloco" style="margin-top:14px" data-acao="fim">Finalizar simulado</button>
      </aside>
    </div>`;
  }

  function desenharResultado() {
    const a = acertos(), pct = Math.round((a / total) * 100);
    const msg = pct >= 80 ? 'Excelente! Você está pronto para a prova.' : pct >= 50 ? 'Bom resultado! Revise os erros e tente outro simulado.' : 'Continue treinando: refaça e leia os comentários das questões.';
    el.innerHTML = `
      <div class="resultado">
        <div class="rotulo">Resultado</div>
        <h2>${esc(sim.titulo)}</h2>
        <div class="nota">${pct}%</div>
        <p style="margin-top:8px"><b>${a}</b> acertos de <b>${total}</b> questões · ${erros()} erros · ${total - respondidas()} em branco</p>
        <p class="sub" style="margin-inline:auto">${msg}</p>
        <div class="acoes">
          ${erros() ? '<button class="btn btn-azul" data-acao="revisar">Revisar erros</button>' : ''}
          <button class="btn btn-contorno" data-acao="refazer">Refazer simulado</button>
          ${opcoes.voltar ? '<button class="btn btn-contorno" data-acao="voltar">Outros simulados</button>' : ''}
        </div>
      </div>
      ${opcoes.chamadaPremium || ''}`;
  }

  el.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.dataset.alt !== undefined) {
      if (estado.respostas[estado.atual] !== null) return;
      estado.respostas[estado.atual] = Number(b.dataset.alt);
      salvar(); desenhar();
      return;
    }
    if (b.dataset.ir !== undefined) { estado.atual = Number(b.dataset.ir); salvar(); desenhar(); topo(); return; }
    const acao = b.dataset.acao;
    if (acao === 'prox') { estado.atual = Math.min(total - 1, estado.atual + 1); salvar(); desenhar(); topo(); }
    if (acao === 'ant') { estado.atual = Math.max(0, estado.atual - 1); salvar(); desenhar(); topo(); }
    if (acao === 'fim') {
      const faltam = total - respondidas();
      if (faltam && !confirm(`Ainda faltam ${faltam} questões. Finalizar mesmo assim?`)) return;
      estado.terminado = true; salvar(); desenhar(); topo();
      opcoes.aoTerminar?.({ acertos: acertos(), total, respondidas: respondidas(), percentual: Math.round((acertos() / total) * 100) });
    }
    if (acao === 'refazer') { estado = { respostas: Array(total).fill(null), atual: 0, terminado: false }; salvar(); desenhar(); topo(); }
    if (acao === 'revisar') {
      const primeiro = estado.respostas.findIndex((r, i) => r !== null && r !== sim.questoes[i].correta);
      estado.terminado = false; estado.atual = Math.max(0, primeiro); desenhar(); topo();
    }
    if (acao === 'voltar') opcoes.voltar?.();
  });

  function topo() { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  desenhar();
}

// Bloco de chamada para virar Premium (usado no fim dos testes grátis e nos simulados bloqueados)
export function htmlChamadaPremium(cfg, { titulo, contexto = 'simulado grátis' } = {}) {
  const msg = `Olá! Fiz o ${contexto} no site e quero ser aluno Premium da Rei dos Mares.`;
  return `
  <div class="cta-premium">
    <div class="rotulo">Acesso Premium</div>
    <h3>${esc(titulo || cfg.ofertaTitulo)}</h3>
    <p>${esc(cfg.ofertaTexto)}</p>
    <ul>
      <li>Mais de 100 simulados no padrão da prova da Marinha</li>
      <li>Apostila completa de Arrais-Amador e Motonauta, para ler e imprimir</li>
      <li>Arrais Amador, Motonauta, RIPEAM, balizamento, incêndio, meteorologia e marés</li>
      <li>Correção na hora, com a resposta certa e explicação</li>
      <li>Histórico das suas notas para ver a evolução</li>
    </ul>
    ${cfg.precoTexto ? `<div class="preco">${esc(cfg.precoTexto)}${cfg.validadeTexto ? ` <small style="font-size:.9rem;color:#dbe7f3;font-weight:600">· ${esc(cfg.validadeTexto)}</small>` : ''}</div>` : ''}
    <div class="acoes" style="margin-top:14px">
      ${cfg.linkPagamento ? `<a class="btn btn-ouro" href="${esc(cfg.linkPagamento)}" target="_blank" rel="noopener">Quero ser Premium</a>` : ''}
      <a class="btn ${cfg.linkPagamento ? 'btn-claro' : 'btn-ouro'}" href="${linkZap(msg, cfg.whatsapp)}" target="_blank" rel="noopener">${cfg.linkPagamento ? 'Tirar dúvidas no WhatsApp' : 'Quero ser Premium'}</a>
      <a class="btn btn-claro" href="/aluno/">Criar minha conta</a>
    </div>
  </div>`;
}
