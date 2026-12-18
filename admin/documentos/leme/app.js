/* =========================================================================
   Leme · Documentos Náuticos — tela principal
   Escola Náutica Rei dos Mares
   ========================================================================= */
import { vazio, completar, novoItemFrota, novoId, textoBusca, dataBR, dig } from './modelo.js?v=2';
import { calcularVencimentos, htmlVencimentos, CSS_VENCIMENTOS } from './vencimentos.js?v=1';
import { CATEGORIAS, SERVICOS_FICHA, SITUACOES_CHA, descricaoPedido } from '/admin/documentos/declaracoes/modelos.js?v=6';

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sem = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

let API = null;              // funções de gravação (nuvem.js ou teste)
let CLIENTES = [], AVISOS = {};
let atual = null, aba = 'pessoa', filtro = 'todos';
const sujos = new Set(); let timer = null, gravando = false, listaTimer = null;

// ---------- status e mensagens ----------
const status = (t, c = '') => { const n = $('#lNuvem'); if (n) { n.textContent = t; n.className = 'l-nuvem ' + c; } };
function toast(t) { const e = $('#lToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 2800); }

// ---------- gravação automática ----------
function marcar(c) { c.atualizadoEm = new Date().toISOString(); sujos.add(c.id); status('Salvando…', 'salvando'); clearTimeout(timer); timer = setTimeout(gravar, 700); }
async function gravar() {
  if (gravando) { clearTimeout(timer); timer = setTimeout(gravar, 500); return; }
  gravando = true; const ids = [...sujos]; sujos.clear();
  try {
    for (const id of ids) { const c = CLIENTES.find(x => x.id === id); if (c) await API.salvarCliente(c); }
    status('Tudo salvo ✓', 'ok');
  } catch (e) { console.error(e); ids.forEach(i => sujos.add(i)); status('Erro ao salvar — tentando de novo', 'erro'); setTimeout(gravar, 4000); }
  finally { gravando = false; }
}
addEventListener('beforeunload', e => { if (sujos.size || gravando) { gravar(); e.preventDefault(); e.returnValue = ''; } });

// ---------- caminhos ----------
const ler = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const gravarCampo = (o, p, v) => { const ks = p.split('.'); let x = o; ks.slice(0, -1).forEach(k => { x = x[k] = x[k] || {}; }); x[ks[ks.length - 1]] = v; };

// ---------- campos de formulário ----------
// [caminho, rótulo, opções] — opções: w (largura 1..6), t (tipo), up (maiúsculas), ops (lista), dica, lista (datalist)
function cp(obj, [p, rot, o = {}], pref = '') {
  const v = ler(obj, p); const w = o.w ? ' w' + o.w : '';
  const ds = `data-p="${p}"${pref}${o.up ? ' data-up="1"' : ''}${o.low ? ' data-low="1"' : ''}`;
  let campo;
  if (o.ops) campo = `<select ${ds}>${o.ops.map(([k, t]) => `<option value="${esc(k)}"${String(v ?? '') === String(k) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  else if (o.t === 'area') campo = `<textarea ${ds} placeholder="${esc(o.ph || '')}">${esc(v)}</textarea>`;
  else campo = `<input ${ds} type="${o.t || 'text'}" value="${esc(v)}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.lista ? ` list="${o.lista}"` : ''}${o.t === 'text' || !o.t ? ' autocomplete="off"' : ''}>`;
  return `<label class="l-cp${w}"><span>${esc(rot)}</span>${campo}${o.dica ? `<em>${esc(o.dica)}</em>` : ''}</label>`;
}
const grade = (obj, campos, pref = '') => `<div class="l-grade">${campos.map(c => cp(obj, c, pref)).join('')}</div>`;
function marcas(caminho, itens, marcados, pref = '') {
  const set = new Set((marcados || []).map(String));
  return `<div class="l-marcas">${itens.map(([v, t]) => `<label class="l-marca-op${set.has(String(v)) ? ' on' : ''}"><input type="checkbox" data-arr="${caminho}"${pref} value="${esc(v)}"${set.has(String(v)) ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`;
}

const UF = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const CAT_CHA = ['ARRAIS AMADOR', 'MOTONAUTA', 'ARRAIS AMADOR E MOTONAUTA', 'MESTRE AMADOR', 'MESTRE AMADOR E MOTONAUTA', 'CAPITÃO AMADOR', 'CAPITÃO AMADOR E MOTONAUTA', 'VELEIRO'];

const F_IDENT = [
  ['pessoa.nome', 'Nome completo (ou razão social)', { w: 4, up: 1 }], ['pessoa.cpf', 'CPF / CNPJ'],
  ['pessoa.rg', 'RG (identidade)', { up: 1 }], ['pessoa.rgOrgao', 'Órgão emissor', { up: 1, ph: 'SESP PR' }], ['pessoa.rgEmissao', 'Emissão do RG', { t: 'date' }],
  ['pessoa.nascimento', 'Nascimento', { t: 'date' }], ['pessoa.sexo', 'Sexo', { ops: [['', '—'], ['M', 'Masculino'], ['F', 'Feminino']] }], ['pessoa.nacionalidade', 'Nacionalidade', { up: 1 }],
  ['pessoa.naturalidade', 'Naturalidade', { up: 1, ph: 'CIDADE - UF' }], ['pessoa.representante', 'Representante legal (empresa)', { w: 4, up: 1 }],
];
const F_CONTATO = [['pessoa.celular', 'Celular / WhatsApp', { t: 'tel' }], ['pessoa.telefone', 'Outro telefone', { t: 'tel' }], ['pessoa.email', 'E-mail', { t: 'email', low: 1 }]];
const F_END = [
  ['endereco.cep', 'CEP', { dica: 'Preenche a rua e a cidade sozinho' }], ['endereco.logradouro', 'Rua / avenida', { w: 3, up: 1 }], ['endereco.numero', 'Número', { w: 1, up: 1 }],
  ['endereco.complemento', 'Complemento', { up: 1 }], ['endereco.bairro', 'Bairro', { up: 1 }], ['endereco.cidade', 'Cidade', { up: 1 }],
  ['endereco.uf', 'UF', { w: 1, ops: [['', '—'], ...UF.map(u => [u, u])] }],
];
const F_CHA = [['cha.numero', 'CHA nº', { up: 1 }], ['cha.categoria', 'Categoria', { up: 1, lista: 'lCatCha' }], ['cha.emissao', 'Emitida em', { w: 1, t: 'date' }], ['cha.validade', 'Válida até', { w: 1, t: 'date', dica: 'Vazio = emissão + 10 anos' }]];
const F_CNH = [['cnh.numero', 'CNH nº de registro'], ['cnh.categoria', 'Categoria', { up: 1 }], ['cnh.validade', 'Validade', { t: 'date' }]];

const F_BARCO_ID = [['nome', 'Nome', { w: 3, up: 1 }], ['inscricao', 'Nº de inscrição', { w: 3, up: 1 }], ['ano', 'Ano de construção', { w: 1 }], ['comprimento', 'Comprimento (m)', { w: 1 }], ['casco', 'Nº do casco / chassi', { up: 1 }], ['lotacao', 'Lotação (pessoas)']];
const F_MOTOR = [['motorMarca', 'Motor: marca', { up: 1 }], ['motorPotencia', 'Potência (HP)'], ['motorSerie', 'Nº de série do motor', { up: 1 }]];
const F_VALID = [['tieValidade', 'TIE válido até', { t: 'date' }], ['pirotecnicosValidade', 'Pirotécnicos válidos até', { t: 'date' }], ['seguroValidade', 'Seguro obrigatório até', { t: 'date' }], ['seguroApolice', 'Apólice do seguro', { w: 6 }]];
const F_COMPRA = [['notaFiscal', 'Nota fiscal nº'], ['dataCompra', 'Data da compra', { t: 'date' }], ['valorCompra', 'Valor'], ['vendedor', 'Vendedor', { w: 3, up: 1 }], ['vendedorDoc', 'CPF/CNPJ do vendedor', { w: 1 }], ['localCompra', 'Local da compra', { up: 1 }]];
const F_CARACT = [['tipoEmbarcacao', 'Tipo (lancha, bote…)', { up: 1 }], ['atividade', 'Atividade', { up: 1 }], ['classificacao', 'Classificação', { up: 1 }], ['areaNavegacao', 'Área de navegação', { ops: [['', '—'], ['INTERIOR', 'Interior'], ['COSTEIRA', 'Costeira'], ['OCEÂNICA', 'Oceânica']] }],
  ['boca', 'Boca (m)', { w: 1 }], ['pontal', 'Pontal (m)', { w: 1 }], ['tripulantes', 'Tripulantes', { w: 1 }], ['passageiros', 'Passageiros', { w: 1 }], ['materialCasco', 'Material do casco', { up: 1 }], ['cor', 'Cor predominante', { up: 1 }],
  ['contorno', 'Contorno', { up: 1 }], ['combustivel', 'Combustível', { up: 1 }], ['arqueacaoBruta', 'Arqueação bruta', { w: 1 }], ['arqueacaoLiquida', 'Arqueação líquida', { w: 1 }]];
const F_REGISTRO = [['processoBade', 'Processo (BADE)'], ['registroTribunal', 'Registro no Tribunal Marítimo'], ['dataInscricao', 'Data de inscrição', { t: 'date' }], ['situacao', 'Situação atual', { up: 1 }], ['capitaniaInscricao', 'CP/DL/AG de inscrição', { up: 1 }], ['hipoteca', 'Hipoteca?', { ops: [['', '—'], ['NÃO', 'Não'], ['SIM', 'Sim']] }],
  ['licencaConstrucao', 'Licença de construção nº'], ['tonnage', 'Arqueação (Tonnage 69)'], ['construcaoLocal', 'Local da construção', { up: 1 }], ['construcaoInicio', 'Obra iniciada em', { t: 'date' }], ['construcaoFim', 'Concluída em', { t: 'date' }], ['propulsao', 'Propulsão', { up: 1 }], ['responsavelTecnico', 'Responsável técnico (título e nome)', { w: 4, up: 1 }], ['crea', 'CREA nº']];
const F_PROC = [['capitania', 'Capitania, Delegacia ou Agência', { up: 1 }], ['localAssinatura', 'Local da assinatura (cidade, UF)', { up: 1 }], ['dataDocumento', 'Data do documento', { t: 'date' }],
  ['coproprietarioNome', 'Co-proprietário: nome', { w: 3, up: 1 }], ['coproprietarioDoc', 'CPF/CNPJ', { w: 1 }], ['coproprietarioTelefone', 'Telefone', { w: 1 }], ['coproprietarioEmail', 'E-mail', { w: 1, low: 1 }],
  ['compradorNome', 'Comprador: nome', { w: 3, up: 1 }], ['compradorDoc', 'CPF/CNPJ', { w: 1 }], ['compradorTelefone', 'Telefone', { w: 1 }], ['compradorEmail', 'E-mail', { w: 1, low: 1 }],
  ['compradorLogradouro', 'Comprador: rua', { w: 3, up: 1 }], ['compradorNumero', 'Número', { w: 1 }], ['compradorComplemento', 'Complemento', { up: 1 }], ['compradorBairro', 'Bairro', { up: 1 }], ['compradorCidade', 'Cidade', { up: 1 }], ['compradorCep', 'CEP']];
const F_PROC_MOTO = [['naturezaBdmoto', 'Natureza do requerimento (BDMOTO)', { w: 3, up: 1 }], ['servicoTie', 'Serviço do TIE', { w: 3, up: 1 }]];
const F_PROC_BARCO = [['naturezaBsade', 'Natureza do requerimento (BSADE)', { w: 3, up: 1 }], ['servicoTie', 'Serviço do TIE', { w: 3, up: 1 }], ['nomeSugerido1', 'Novo nome · 1ª opção', { up: 1 }], ['nomeSugerido2', '2ª opção', { up: 1 }], ['nomeSugerido3', '3ª opção', { up: 1 }],
  ['tieAlteracao', 'Renovação: houve alteração?', { up: 1 }], ['motivoSegundaVia', '2ª via: motivo', { up: 1 }], ['outrosServicos', 'Outros serviços', { w: 3, up: 1 }], ['outrosServicos2', 'Outros serviços (continuação)', { w: 3, up: 1 }]];

const REQ5H = ['Concessão de CHA por correspondência/equivalência profissional', 'Emissão / renovação', 'Renovação de CHA (ARA, MSA ou CPA) com agregação de MTA', 'Cadastramento de marinas, clubes e entidades', 'Renovação do cadastramento de marinas, clubes e entidades', 'Cancelamento do cadastramento de marinas, clubes e entidades',
  'Credenciamento de ETN / pessoa física (atestados ARA)', 'Credenciamento de órgão do Escoteiro do Mar', 'Credenciamento para curso de Veleiro', 'Renovação do credenciamento (marque A, B ou C)', 'Descredenciamento voluntário', 'Revisão de prova de Capitão-Amador'];
const REQ3A = ['Emissão / renovação / 2ª via de CHA de Motonauta', 'Emissão de CHA-MTA-E (aluguel de moto aquática)', 'Renovação com agregação de MTA na CHA', 'Credenciamento de ETN-M / pessoa física', 'Credenciamento de estabelecimento de aluguel de MA', 'Renovação do credenciamento de ETN-M / pessoa física', 'Renovação do credenciamento de aluguel de MA', 'Descredenciamento voluntário de ETN-M/PF', 'Descredenciamento voluntário de EAMA'];

// ---------- lista lateral ----------
const iniciais = n => String(n || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '?';
const corDe = id => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${200 + (h % 40)} 62% ${30 + (h % 14)}%)`; };
function vencDoCliente(c) { return calcularVencimentos([c]).filter(v => !AVISOS[v.chave]); }

function desenharLista() {
  const q = sem($('#lBusca').value).trim(), qd = dig(q);
  const venc = new Set(calcularVencimentos(CLIENTES).filter(v => !AVISOS[v.chave]).map(v => v.clienteId));
  let ls = CLIENTES.filter(c => {
    if (filtro === 'moto' && !c.frota.some(f => f.tipo === 'moto')) return false;
    if (filtro === 'barco' && !c.frota.some(f => f.tipo === 'barco')) return false;
    if (filtro === 'venc' && !venc.has(c.id)) return false;
    if (!q) return true;
    const t = textoBusca(c); return t.includes(q) || (qd.length >= 3 && dig(t).includes(qd));
  }).sort((a, b) => (a.pessoa.nome || 'zzz').localeCompare(b.pessoa.nome || 'zzz', 'pt-BR'));
  const total = ls.length; ls = ls.slice(0, 400);
  $('#lLista').innerHTML = ls.map(c => {
    const m = c.frota.filter(f => f.tipo === 'moto').length, b = c.frota.filter(f => f.tipo === 'barco').length;
    return `<button class="l-item${atual && atual.id === c.id ? ' on' : ''}" data-abrir="${esc(c.id)}"><span class="l-ini" style="background:${corDe(c.id)}">${esc(iniciais(c.pessoa.nome))}</span><span class="t"><b>${esc(c.pessoa.nome || 'Cliente sem nome')}</b><span>${esc([c.pessoa.cpf, c.pessoa.celular || c.pessoa.telefone].filter(Boolean).join(' · ') || 'sem dados ainda')}</span></span>
      <span class="l-pontos">${venc.has(c.id) ? '<span class="l-ponto v" title="Vencimento próximo">!</span>' : ''}${m ? `<span class="l-ponto" title="Motos aquáticas">MA ${m}</span>` : ''}${b ? `<span class="l-ponto" title="Embarcações">EMB ${b}</span>` : ''}</span></button>`;
  }).join('') || '<p class="l-dica" style="padding:14px">Nenhum cliente encontrado.</p>';
  $('#lRodape').textContent = `${total} de ${CLIENTES.length} cliente${CLIENTES.length === 1 ? '' : 's'}`;
}

// ---------- tela inicial ----------
function desenharInicio() {
  const v = calcularVencimentos(CLIENTES);
  const motos = CLIENTES.reduce((s, c) => s + c.frota.filter(f => f.tipo === 'moto').length, 0), barcos = CLIENTES.reduce((s, c) => s + c.frota.filter(f => f.tipo === 'barco').length, 0);
  $('#lMain').innerHTML = `
  <section class="l-card l-ola"><h1>Leme · Documentos Náuticos</h1>
    <p>Cadastro dos clientes da Rei dos Mares, motos aquáticas e embarcações, e emissão dos documentos da Capitania (fichas, requerimentos, declarações e atestados) já preenchidos. Escolha um cliente ao lado ou comece um novo.</p>
    <div class="l-nums"><div class="l-num"><b>${CLIENTES.length}</b><span>clientes</span></div><div class="l-num"><b>${motos}</b><span>motos aquáticas</span></div><div class="l-num"><b>${barcos}</b><span>embarcações</span></div><div class="l-num"><b>${v.filter(x => !AVISOS[x.chave]).length}</b><span>vencimentos para avisar</span></div></div>
    <div class="l-acoes" style="margin-top:16px"><button class="l-btn p" data-acao="novo">+ Novo cliente</button><a class="l-btn" href="/admin/documentos/declaracoes/">Emitir documentos para vários clientes</a></div>
  </section>
  <div id="lVenc">${htmlVencimentos(v, AVISOS)}</div>`;
}

// ---------- ficha do cliente ----------
function abrir(id, novaAba) {
  atual = CLIENTES.find(c => c.id === id) || null;
  if (!atual) { history.replaceState(null, '', location.pathname); desenharLista(); return desenharInicio(); }
  if (novaAba) aba = novaAba;
  history.replaceState(null, '', '#cliente=' + encodeURIComponent(atual.id));
  desenharLista(); desenharFicha();
  if (innerWidth < 960) $('#lMain').scrollIntoView({ behavior: 'smooth' });
}

function linkDocs(c, docs) { return `/admin/documentos/declaracoes/#cliente=${encodeURIComponent(c.id)}${docs ? '&docs=' + docs : ''}`; }
function docsProva(c) { const cat = String(c.curso.categoria); return cat === '0' ? 'ficha,req3a,res' : 'ficha,req5h,res'; }

function desenharFicha() {
  const c = atual, p = c.pessoa;
  const zap = dig(p.celular || p.telefone); const zapL = zap.length >= 10 ? `https://wa.me/${zap.startsWith('55') ? zap : '55' + zap}` : '';
  const venc = vencDoCliente(c);
  const abas = [['pessoa', 'Dados pessoais'], ['frota', `Motos e embarcações (${c.frota.length})`], ['curso', 'Curso e prova'], ['processos', 'Transferência e serviços'], ['obs', 'Observações']];
  $('#lMain').innerHTML = `
  <section class="l-card">
    <div class="l-ficha-cab"><span class="l-ini" style="background:${corDe(c.id)}">${esc(iniciais(p.nome))}</span>
      <div class="t"><h2 id="lNomeCab">${esc(p.nome || 'Novo cliente')}</h2><div class="sub">${p.cpf ? `<span>${esc(p.cpf)}</span>` : ''}${zapL ? `<a href="${zapL}" target="_blank" rel="noopener">WhatsApp ${esc(p.celular || p.telefone)}</a>` : ''}${c.alunoUid ? '<span>· aluno do site</span>' : ''}<span>· atualizado ${esc(c.atualizadoEm ? new Date(c.atualizadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—')}</span></div></div>
      <div class="l-acoes">
        <a class="l-btn p" href="${linkDocs(c)}">🖨️ Emitir documentos</a>
        <button class="l-btn" data-acao="ler">📷 Ler documento</button>
        <button class="l-btn perigo" data-acao="excluir">Excluir</button>
      </div></div>
    ${venc.length ? `<div style="padding:0 20px 14px">${htmlVencimentos(venc, AVISOS)}</div>` : ''}
    <nav class="l-abas">${abas.map(([k, t]) => `<button class="l-aba${aba === k ? ' on' : ''}" data-aba="${k}">${t}</button>`).join('')}</nav>
    <div id="lAba">${conteudoAba()}</div>
  </section>`;
}

function conteudoAba() {
  const c = atual;
  if (aba === 'pessoa') return `
    <div class="l-sec"><h3>Identificação</h3>${grade(c, F_IDENT)}</div>
    <div class="l-sec"><h3>Contato</h3>${grade(c, F_CONTATO)}</div>
    <div class="l-sec"><h3>Endereço</h3>${grade(c, F_END)}</div>
    <div class="l-sec"><h3>CHA <small>habilitação náutica, se já tiver</small></h3>${grade(c, F_CHA)}</div>
    <div class="l-sec"><h3>CNH <small>se tiver (vai na ficha de inscrição)</small></h3>${grade(c, F_CNH)}</div>
    ${outrosHtml(c.outros, 'Outras informações do cadastro')}`;
  if (aba === 'frota') return `<div class="l-sec">
    <div class="l-acoes" style="margin-bottom:14px"><button class="l-btn p" data-acao="addMoto">+ Moto aquática</button><button class="l-btn p" data-acao="addBarco">+ Embarcação</button></div>
    <div class="l-frota">${c.frota.length ? c.frota.map(barcoHtml).join('') : '<div class="l-vazio">Nenhuma moto aquática ou embarcação cadastrada.</div>'}</div></div>`;
  if (aba === 'curso') {
    const cu = c.curso, auto = descricaoPedido(cu.categoria, cu.servicos.length ? cu.servicos : ['0']);
    return `
    <div class="l-sec"><h3>Categoria e serviço <small>usados na ficha de inscrição e nos requerimentos</small></h3>
      <div class="l-grade">${cp(c, ['curso.categoria', 'Categoria', { w: 3, ops: [['', '— escolha —'], ...CATEGORIAS.map((t, i) => [String(i), t])] }])}${cp(c, ['curso.escola', 'Escola da aula prática (ficha)', { w: 3, up: 1, ph: 'Em branco = REI DOS MARES na prova' }])}</div>
      <p class="l-dica" style="margin:12px 0 6px">Serviço</p>${marcas('curso.servicos', SERVICOS_FICHA.map((t, i) => [String(i), t]), cu.servicos)}
      <div class="l-grade" style="margin-top:12px">${cp(c, ['curso.descricao', 'Descrição do pedido', { w: 6, up: 1, ph: auto ? 'Automática: ' + auto : 'Escolha a categoria' }])}</div>
    </div>
    <div class="l-sec"><h3>Requerimento 5-H <small>Arrais, Mestre e Capitão</small></h3>${marcas('curso.req5h', REQ5H.map((t, i) => [String(i + 1), `${i + 1} · ${t}`]), cu.req5h)}
      <p class="l-dica" style="margin:12px 0 6px">Item 10 — renovação de</p>${marcas('curso.req5hRen', [['A', 'A · ETN / pessoa física (ARA)'], ['B', 'B · Escoteiro do Mar'], ['C', 'C · Curso de Veleiro']], cu.req5hRen)}</div>
    <div class="l-sec"><h3>Requerimento 3-A <small>Motonauta</small></h3>${marcas('curso.req3a', REQ3A.map((t, i) => [String(i + 1), `${i + 1} · ${t}`]), cu.req3a)}
      <div class="l-grade" style="margin-top:12px">${cp(c, ['curso.conduz', '“Declaro que conduzo ou já conduzi moto aquática”', { w: 3, ops: [['true', 'Marcar com X'], ['false', 'Deixar sem X']] }])}${cp(c, ['curso.credenciamento', 'Itens 6 e 7 · dados do credenciamento', { w: 3, ops: [['', '—'], ['0', 'Não houve alteração'], ['1', 'Houve alteração']] }])}</div></div>
    <div class="l-sec"><h3>Declaração da CHA (5-D)</h3><div class="l-grade">${cp(c, ['curso.situacaoCha', 'A CHA foi', { ops: SITUACOES_CHA.map((t, i) => [String(i), t]) }])}</div></div>
    <div class="l-sec"><div class="l-acoes"><a class="l-btn p" href="${linkDocs(c, docsProva(c))}">🖨️ Ficha, requerimento e residência</a><a class="l-btn" href="${linkDocs(c, String(c.curso.categoria) === '0' ? 'at212' : 'at211')}">Atestado de treinamento</a></div></div>`;
  }
  if (aba === 'processos') return `
    <p class="l-dica" style="padding:18px 20px 0;margin:0">Dados usados nos documentos de inscrição, transferência de propriedade e serviços do TIE. Preencha só o que o processo pedir.</p>
    <div class="l-sec"><h3>🌊 Moto aquática (NORMAM-212)</h3>${grade(c.processos.moto, F_PROC, ' data-proc="moto"')}<div style="margin-top:10px">${grade(c.processos.moto, F_PROC_MOTO, ' data-proc="moto"')}</div></div>
    <div class="l-sec"><h3>⛵ Embarcação (NORMAM-211)</h3>${grade(c.processos.barco, F_PROC, ' data-proc="barco"')}<div style="margin-top:10px">${grade(c.processos.barco, F_PROC_BARCO, ' data-proc="barco"')}</div></div>
    <div class="l-sec"><h3>🖨️ Formulários oficiais</h3><div class="l-acoes">
      <a class="l-btn p" href="${linkDocs(c, 'req2a,bdmoto')}">Moto: requerimento + BDMOTO</a><a class="l-btn" href="${linkDocs(c, 'aut212,com212')}">Moto: transferência</a>
      <a class="l-btn p" href="${linkDocs(c, 'req2c,bsade')}">Embarcação: requerimento + BSADE</a><a class="l-btn" href="${linkDocs(c, 'aut211,com211')}">Embarcação: transferência</a>
      <a class="l-btn" href="${linkDocs(c, 'proc')}">Procuração</a></div></div>`;
  return `<div class="l-sec"><h3>Observações internas</h3>${grade(c, [['obs', 'Anotações sobre o cliente (não saem nos documentos)', { w: 6, t: 'area' }]])}</div>`;
}

function outrosHtml(o, titulo) {
  const ent = Object.entries(o || {}).filter(([, v]) => String(v).trim());
  return ent.length ? `<div class="l-sec"><h3>${titulo} <small>trazidas do cadastro anterior</small></h3><div class="l-outros">${ent.map(([k, v]) => `<div><b>${esc(k.replace(/^(pessoa_|outro_)/, ''))}</b>: ${esc(v)}</div>`).join('')}</div></div>` : '';
}

function barcoHtml(f) {
  const moto = f.tipo === 'moto', pf = ` data-f="${esc(f.id)}"`;
  const outros = Object.entries(f).filter(([k, v]) => k.startsWith('outro_') && String(v).trim());
  return `<article class="l-barco"><div class="cab"><span class="ic">${moto ? '🌊' : '⛵'}</span><div class="t"><b>${esc(f.nome || (moto ? 'Moto aquática' : 'Embarcação'))}</b><span>${moto ? 'Moto aquática · NORMAM-212' : 'Embarcação · NORMAM-211'}${f.inscricao ? ' · ' + esc(f.inscricao) : ''}</span></div>
    <button class="l-btn mini perigo" data-remover="${esc(f.id)}">Remover</button></div>
    <div class="corpo">
      ${grade(f, F_BARCO_ID, pf)}
      <div style="margin-top:12px">${grade(f, F_VALID, pf)}</div>
      <div style="margin-top:12px">${grade(f, F_MOTOR, pf)}</div>
      ${!moto ? `<div style="margin-top:10px">${grade(f, [0, 1].map(i => [['motores.' + i + '.marca', `${i + 2}º motor: marca`, { up: 1 }], ['motores.' + i + '.potencia', 'Potência'], ['motores.' + i + '.serie', 'Nº de série', { up: 1 }]]).flat(), pf)}</div>` : ''}
      <details><summary>Compra (nota fiscal)</summary>${grade(f, F_COMPRA, pf)}</details>
      ${!moto ? `<details><summary>Características (BSADE/BADE)</summary>${grade(f, F_CARACT, pf)}</details><details><summary>Registro e construção</summary>${grade(f, F_REGISTRO, pf)}</details>` : ''}
      ${outros.length ? `<details><summary>Outras informações trazidas do cadastro anterior</summary><div class="l-outros" style="margin-top:10px">${outros.map(([k, v]) => `<div><b>${esc(k.slice(6))}</b>: ${esc(v)}</div>`).join('')}</div></details>` : ''}
    </div></article>`;
}

// ---------- eventos ----------
function alvoDe(el) {
  if (el.dataset.f) { const f = atual.frota.find(x => x.id === el.dataset.f); if (f && el.dataset.p.startsWith('motores.')) { f.motores = f.motores || []; const i = +el.dataset.p.split('.')[1]; f.motores[i] = f.motores[i] || { marca: '', potencia: '', serie: '' }; } return f; }
  if (el.dataset.proc) return atual.processos[el.dataset.proc];
  return atual;
}
function aoEditar(e) {
  const el = e.target; if (!atual) return;
  if (el.dataset.arr) {
    const arr = new Set(ler(atual, el.dataset.arr) || []); el.checked ? arr.add(el.value) : arr.delete(el.value);
    gravarCampo(atual, el.dataset.arr, [...arr].sort((a, b) => (+a || 0) - (+b || 0) || String(a).localeCompare(b)));
    el.closest('.l-marca-op')?.classList.toggle('on', el.checked); marcar(atual);
    if (el.dataset.arr === 'curso.servicos') { const d = $('[data-p="curso.descricao"]'); if (d) { const a = descricaoPedido(atual.curso.categoria, atual.curso.servicos.length ? atual.curso.servicos : ['0']); d.placeholder = a ? 'Automática: ' + a : 'Escolha a categoria'; } }
    return;
  }
  if (!el.dataset.p) return;
  const alvo = alvoDe(el); if (!alvo) return;
  let v = el.value;
  if (e.type === 'change' && el.dataset.up && el.tagName === 'INPUT') { v = v.toUpperCase(); el.value = v; }
  if (e.type === 'change' && el.dataset.low) { v = v.trim().toLowerCase(); el.value = v; }
  if (el.dataset.p === 'curso.conduz') v = v === 'true';
  gravarCampo(alvo, el.dataset.p, v); marcar(atual);
  if (el.dataset.p === 'pessoa.nome') { $('#lNomeCab').textContent = v || 'Novo cliente'; const it = document.querySelector(`[data-abrir="${CSS.escape(atual.id)}"] .t b`); if (it) it.textContent = v || 'Cliente sem nome'; }
  if (el.dataset.f && (el.dataset.p === 'nome' || el.dataset.p === 'inscricao')) { const b = el.closest('.l-barco').querySelector('.cab b'); if (b && el.dataset.p === 'nome') b.textContent = v || (alvo.tipo === 'moto' ? 'Moto aquática' : 'Embarcação'); }
  if (el.dataset.p === 'curso.categoria') { const d = $('[data-p="curso.descricao"]'); if (d) { const a = descricaoPedido(v, atual.curso.servicos.length ? atual.curso.servicos : ['0']); d.placeholder = a ? 'Automática: ' + a : 'Escolha a categoria'; } }
  if (e.type === 'change' && el.dataset.p === 'endereco.cep') buscarCep(el.value);
  if (e.type === 'change' && /validade|Validade|emissao|pessoa\.(cpf|celular|telefone)/.test(el.dataset.p)) { clearTimeout(listaTimer); listaTimer = setTimeout(desenharLista, 400); }
}
async function buscarCep(v) {
  const d = dig(v); if (d.length !== 8 || !atual) return;
  const c = atual;
  try {
    const r = await (await fetch(`https://viacep.com.br/ws/${d}/json/`)).json(); if (r.erro) return;
    const en = c.endereco; en.cep = `${d.slice(0, 5)}-${d.slice(5)}`;
    if (!en.logradouro && r.logradouro) en.logradouro = r.logradouro.toUpperCase();
    if (!en.bairro && r.bairro) en.bairro = r.bairro.toUpperCase();
    if (r.localidade) en.cidade = r.localidade.toUpperCase(); if (r.uf) en.uf = r.uf;
    marcar(c); if (atual === c && aba === 'pessoa') $('#lAba').innerHTML = conteudoAba();
    toast('Endereço preenchido pelo CEP.');
  } catch {}
}

async function acao(a, el) {
  if (a === 'novo') {
    const c = completar({ id: novoId(), criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString() });
    CLIENTES.push(c); aba = 'pessoa'; abrir(c.id); marcar(c);
    setTimeout(() => $('[data-p="pessoa.nome"]')?.focus(), 50); return;
  }
  if (!atual) return;
  if (a === 'excluir') {
    if (!confirm(`Excluir o cadastro de ${atual.pessoa.nome || 'este cliente'}? Esta ação não pode ser desfeita.`)) return;
    const id = atual.id; sujos.delete(id);
    try { await API.excluirCliente(id); CLIENTES = CLIENTES.filter(c => c.id !== id); atual = null; history.replaceState(null, '', location.pathname); desenharLista(); desenharInicio(); toast('Cadastro excluído.'); }
    catch (e) { console.error(e); alert('Não foi possível excluir agora. Tente de novo.'); }
    return;
  }
  if (a === 'addMoto' || a === 'addBarco') { atual.frota.push(novoItemFrota(a === 'addMoto' ? 'moto' : 'barco')); marcar(atual); desenharFicha(); return; }
  if (a === 'ler') return abrirLeitor();
}

function ligarEventos() {
  document.addEventListener('click', e => {
    const ab = e.target.closest('[data-abrir]'); if (ab) { abrir(ab.dataset.abrir); return; }
    const ac = e.target.closest('[data-acao]'); if (ac) { e.preventDefault(); acao(ac.dataset.acao, ac); return; }
    const ta = e.target.closest('[data-aba]'); if (ta) { aba = ta.dataset.aba; desenharFicha(); return; }
    const rm = e.target.closest('[data-remover]');
    if (rm && atual) { const f = atual.frota.find(x => x.id === rm.dataset.remover); if (f && confirm(`Remover ${f.nome || (f.tipo === 'moto' ? 'esta moto aquática' : 'esta embarcação')} do cadastro?`)) { atual.frota = atual.frota.filter(x => x !== f); marcar(atual); desenharFicha(); } return; }
    const vab = e.target.closest('[data-venc-abrir]'); if (vab) { e.preventDefault(); abrir(vab.dataset.vencAbrir); scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const vav = e.target.closest('[data-venc-avisado]');
    if (vav) {
      const k = vav.dataset.vencAvisado; const hoje = new Date().toISOString().slice(0, 10);
      if (AVISOS[k]) delete AVISOS[k]; else AVISOS[k] = hoje;
      API.salvarAviso(k, AVISOS[k]).catch(er => { console.error(er); toast('Não foi possível salvar o aviso.'); });
      desenharLista(); atual ? desenharFicha() : desenharInicio(); return;
    }
    const fl = e.target.closest('[data-filtro]'); if (fl) { filtro = fl.dataset.filtro; document.querySelectorAll('[data-filtro]').forEach(x => x.classList.toggle('on', x === fl)); desenharLista(); }
  });
  $('#lMain').addEventListener('input', aoEditar);
  $('#lMain').addEventListener('change', aoEditar);
  $('#lBusca').addEventListener('input', desenharLista);
  addEventListener('hashchange', abrirDoEndereco);
}

function abrirDoEndereco() {
  const m = location.hash.match(/cliente=([^&]+)/), a = location.hash.match(/aluno=([^&]+)/);
  if (m) { const id = decodeURIComponent(m[1]); if (CLIENTES.some(c => c.id === id)) return abrir(id); }
  if (a) { const uid = decodeURIComponent(a[1]); const c = CLIENTES.find(x => x.alunoUid === uid); if (c) return abrir(c.id); }
  if (!atual) desenharInicio();
}

// ---------- leitor de documentos ----------
let LEIT = null;
async function abrirLeitor() {
  const m = await import('./leitor.js?v=1');
  const c = atual;
  const caixa = document.createElement('div'); caixa.className = 'l-modal';
  caixa.innerHTML = `<div class="l-janela"><div class="cab"><h3>📷 Ler documento de ${esc(c.pessoa.nome || 'cliente')}</h3><button class="l-x" data-fechar>×</button></div>
    <div class="corpo"><p class="l-dica">Foto ou PDF de RG, CNH, comprovante de residência, CHA, nota fiscal ou TIE. A leitura é feita aqui no navegador e o arquivo não é guardado. Confira cada campo antes de aplicar.</p>
      <div class="l-grade" style="margin-bottom:12px"><label class="l-cp w3"><span>Tipo de documento</span><select id="lTipo">${Object.entries(m.TIPOS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label></div>
      <label class="l-solta">Escolher fotos ou PDFs<small>pode escolher mais de um</small><input type="file" id="lArq" accept="image/*,.pdf,application/pdf" multiple hidden></label>
      <div id="lLidos"></div></div>
    <div class="pe"><button class="l-btn" data-fechar>Fechar</button><button class="l-btn p" id="lAplicar" disabled>Aplicar no cadastro</button></div></div>`;
  document.body.appendChild(caixa);
  LEIT = { m, res: [], caixa, cliente: c };
  caixa.addEventListener('click', e => { if (e.target === caixa || e.target.closest('[data-fechar]')) caixa.remove(); });
  caixa.querySelector('#lArq').addEventListener('change', async e => {
    const arqs = [...e.target.files]; e.target.value = '';
    for (const arq of arqs) {
      const r = { nome: arq.name, estado: 'Na fila…', campos: null, erro: '' }; LEIT.res.push(r); desenharLidos();
      try { const out = await m.lerDocumento(arq, caixa.querySelector('#lTipo').value, t => { r.estado = t; desenharLidos(); }); r.tipo = out.tipo; r.campos = out.campos; }
      catch (er) { console.error(er); r.erro = er.message || 'Não foi possível ler.'; }
      desenharLidos();
    }
  });
  caixa.querySelector('#lAplicar').addEventListener('click', aplicarLidos);
}
function desenharLidos() {
  const { m, res, caixa, cliente: c } = LEIT;
  const temFrota = res.some(r => r.campos && Object.keys(r.campos).some(k => m.DESTINO[k] && m.DESTINO[k][0].startsWith('f:')));
  const opFrota = [['', '— escolha —'], ...c.frota.map(f => [f.id, `${f.tipo === 'moto' ? 'Moto' : 'Embarcação'} ${f.nome || f.inscricao || '(sem nome)'}`]), ['novaMoto', '+ Nova moto aquática'], ['novoBarco', '+ Nova embarcação']];
  caixa.querySelector('#lLidos').innerHTML = (temFrota ? `<div class="l-grade" style="margin-top:14px"><label class="l-cp w4"><span>Dados de moto/embarcação vão para</span><select id="lDestFrota">${opFrota.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</select></label></div>` : '') +
    res.map((r, i) => `<div class="l-lido"><div class="t"><span>${esc(r.nome)}</span><span>${r.erro ? '⚠️ ' + esc(r.erro) : r.campos ? esc(m.TIPOS[r.tipo] || r.tipo) : esc(r.estado)}</span></div>
      ${r.campos ? (Object.keys(r.campos).length ? `<table>${Object.entries(r.campos).filter(([k]) => m.DESTINO[k]).map(([k, v]) => { const [cam, rot] = m.DESTINO[k]; const at = cam.startsWith('f:') ? '' : ler(c, cam); return `<tr><td style="width:26px"><input type="checkbox" data-lido="${i}" data-k="${k}" ${at ? '' : 'checked'}></td><td style="width:32%">${esc(rot)}${at ? `<div class="atual">hoje: ${esc(cam.includes('nascimento') || cam.includes('Emissao') || cam.includes('emissao') || cam.includes('validade') ? dataBR(at) : at)}</div>` : ''}</td><td><input type="text" data-lv="${i}" data-k="${k}" value="${esc(/^\d{4}-\d{2}-\d{2}$/.test(v) ? dataBR(v) : v)}"></td></tr>`; }).join('')}</table>` : '<p class="l-dica" style="padding:10px 12px;margin:0">Nada reconhecido neste arquivo.</p>') : ''}</div>`).join('');
  caixa.querySelector('#lAplicar').disabled = !res.some(r => r.campos && Object.keys(r.campos).length);
}
function aplicarLidos() {
  const { m, caixa, cliente: c } = LEIT;
  let destino = caixa.querySelector('#lDestFrota')?.value || '', item = null, n = 0;
  caixa.querySelectorAll('[data-lido]:checked').forEach(ch => {
    const k = ch.dataset.k; const val = caixa.querySelector(`[data-lv="${ch.dataset.lido}"][data-k="${k}"]`).value.trim(); if (!val) return;
    const [cam] = m.DESTINO[k];
    const ehData = /nascimento|Emissao|emissao|validade|dataCompra/.test(cam);
    const v = ehData ? (val.match(/^(\d{2})\/(\d{2})\/(\d{4})$/) ? val.split('/').reverse().join('-') : val) : val;
    if (cam.startsWith('f:')) {
      if (!item) {
        if (destino === 'novaMoto' || destino === 'novoBarco' || !destino) { item = novoItemFrota(destino === 'novoBarco' ? 'barco' : 'moto'); c.frota.push(item); }
        else item = c.frota.find(f => f.id === destino);
      }
      if (item) { item[cam.slice(2)] = /nome|inscricao|casco|motorSerie|vendedor|tipoEmbarcacao|materialCasco|cor|localCompra|motorMarca/.test(cam) ? v.toUpperCase() : v; n++; }
    } else { gravarCampo(c, cam, /email/.test(cam) ? v.toLowerCase() : ehData ? v : v.toUpperCase()); n++; }
  });
  caixa.remove();
  if (n) { marcar(c); if (atual === c) desenharFicha(); desenharLista(); toast(`${n} campo${n === 1 ? '' : 's'} aplicado${n === 1 ? '' : 's'} no cadastro.`); }
}

// ---------- início ----------
export async function iniciarLeme({ api, clientes, avisos }) {
  API = api; CLIENTES = clientes; AVISOS = avisos || {};
  const st = document.createElement('style'); st.textContent = CSS_VENCIMENTOS; document.head.appendChild(st);
  const dl = document.createElement('datalist'); dl.id = 'lCatCha'; dl.innerHTML = CAT_CHA.map(c => `<option value="${c}">`).join(''); document.body.appendChild(dl);
  ligarEventos(); desenharLista(); abrirDoEndereco();
  status('Tudo salvo ✓', 'ok');
}
export const _estado = () => ({ CLIENTES, atual, sujos: [...sujos] });
