/* =========================================================================
   Declarações, fichas, requerimentos e atestados da Rei dos Mares
   Réplica dos modelos em Word usados pela escola (posições em pontos, folha A4).
   Cada modelo recebe os dados do cliente (d), as opções do documento (o)
   e os dados da escola (e) e devolve uma lista de páginas em HTML.
   ========================================================================= */

import { OFICIAIS } from './oficiais.js?v=3';
import { ESCOLA_MODELOS } from './modelos-escola.js?v=2';

export const MESES = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];

// ---------- utilitários ----------
export const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// valor vindo do cadastro: destacado na tela (some na impressão)
const V = (s, vazio = '') => (s != null && String(s).trim() !== '') ? `<span class="v">${esc(s)}</span>` : `<span class="v vz">${esc(vazio)}</span>`;
// bloco de uma linha
const T = (x, y, h, s = '') => `<div class="b" style="left:${x}pt;top:${y}pt${s ? ';' + s : ''}">${h}</div>`;
// linha justificada (largura fixa); diminui a letra sozinha se o conteúdo não couber
const J = (x, y, w, h, s = '') => `<div class="b j" style="left:${x}pt;top:${y}pt;width:${w}pt${s ? ';' + s : ''}">${h}</div>`;
// linha com largura máxima (encolhe a letra se passar)
const W = (x, y, w, h, s = '') => `<div class="b" data-w="${w}" style="left:${x}pt;top:${y}pt${s ? ';' + s : ''}">${h}</div>`;
// linha alinhada à direita terminando em x1
const R = (x1, y, h, s = '') => `<div class="b" style="right:${(595.3 - x1).toFixed(1)}pt;top:${y}pt${s ? ';' + s : ''}">${h}</div>`;
// linha "rótulo valor______" que vai até x1 (o traço preenche o resto)
const F = (x, y, x1, h, s = '') => `<div class="b fl" style="left:${x}pt;top:${y}pt;width:${(x1 - x).toFixed(1)}pt${s ? ';' + s : ''}">${h}</div>`;
const fill = (s = '') => `<span class="fill"${s ? ` style="${s}"` : ''}></span>`;
const HL = (x, y, w, s = '') => `<i class="hl" style="left:${x}pt;top:${y}pt;width:${w}pt${s ? ';' + s : ''}"></i>`;
const VL = (x, y, h) => `<i class="vl" style="left:${x}pt;top:${y}pt;height:${h}pt"></i>`;
const BX = (x, y, w, h, s = '') => `<i class="bx" style="left:${x}pt;top:${y}pt;width:${w}pt;height:${h}pt${s ? ';' + s : ''}"></i>`;
const FUNDO = (x, y, w, h, cor) => `<i class="bg" style="left:${x}pt;top:${y}pt;width:${w}pt;height:${h}pt;background:${cor}"></i>`;
// quadradinho arredondado (requerimentos) — clique para marcar
const CK = (x, y, on, w = 15.3, h = 11.6) => `<span class="ck" data-ck style="left:${x}pt;top:${y}pt;width:${w}pt;height:${h}pt">${on ? 'X' : ''}</span>`;
// ( X ) da ficha — clique para marcar
const PX = (on, sp = '') => `<span class="px" data-px>${on ? 'X' : sp}</span>`;
const sup = (t = 'o', s = 7) => `<span style="font-size:${s}pt;vertical-align:${s < 7 ? '4pt' : '3.5pt'};text-decoration:underline">${t}</span>`;
const fs = n => `font-size:${n}pt`;
const TM = 'font-family:var(--t)';
const TA = 'font-family:var(--tah)';
const folha = (h, cls = '') => `<div class="folha${cls ? ' ' + cls : ''}">${h}</div>`;

export function dataBR(v) {
  if (!v) return '';
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/); if (m) return `${m[1].padStart(2, '0')}/${m[2].padStart(2, '0')}/${m[3].length == 2 ? '20' + m[3] : m[3]}`;
  return s;
}
const partes = v => { const b = dataBR(v).match(/^(\d{2})\/(\d{2})\/(\d{4})$/); return b ? { d: b[1], m: +b[2], a: b[3] } : null; };
const curta = v => { const p = partes(v); return p ? `${p.d}/${String(p.m).padStart(2, '0')}/${p.a.slice(2)}` : dataBR(v); };
const extenso = v => { const p = partes(v); return p ? `${+p.d} DE ${MESES[p.m - 1]} DE ${p.a}` : dataBR(v); };

// ---------- cadastro do Leme → dados usados nos modelos ----------
export function dadosCliente(c) {
  const p = (c && c.pessoa) || {}, en = (c && c.endereco) || {}, ch = (c && c.cha) || {}, cn = (c && c.cnh) || {}, cu = (c && c.curso) || {};
  const U = v => String(v == null ? '' : v).trim().toUpperCase();
  const cepF = s => { const d = String(s || '').replace(/\D/g, ''); return d.length == 8 ? `${d.slice(0, 2)}.${d.slice(2, 5)}-${d.slice(5)}` : String(s || '').trim(); };
  const sexo = p.sexo === 'M' ? 'MASCULINO' : p.sexo === 'F' ? 'FEMININO' : '';
  const pj = String(p.cpf || '').replace(/\D/g, '').length > 11;
  const nac = (() => { const s = U(p.nacionalidade); if (pj && !s) return ''; if (!s || /BRASIL/.test(s)) return pj ? s : 'BRASILEIRA'; return s; })();
  const equip = ((c && c.frota) || []).filter(f => f.nome || f.inscricao)
    .sort((a, b) => (a.tipo === 'moto' ? 0 : 1) - (b.tipo === 'moto' ? 0 : 1))
    .map(f => ({ id: f.id, tipo: f.tipo === 'moto' ? '212' : '211', nome: U(f.nome), insc: U(f.inscricao) }));
  return {
    id: c && c.id, nome: U(p.nome), cpf: String(p.cpf || '').trim(), ident: U(p.rg), orgao: U(p.rgOrgao), dataEm: dataBR(p.rgEmissao),
    nasc: dataBR(p.nascimento), sexo, nac, nat: U(p.naturalidade), cel: String(p.celular || p.telefone || '').trim(), tel: String(p.telefone || '').trim(),
    email: String(p.email || '').trim().toLowerCase(), rua: U(en.logradouro), num: U(en.numero), compl: U(en.complemento), bairro: U(en.bairro),
    cidade: U(en.cidade), uf: U(en.uf), cep: cepF(en.cep), chaNum: U(ch.numero), chaCat: U(ch.categoria), chaEm: dataBR(ch.emissao),
    cnhNum: U(cn.numero), cnhVal: dataBR(cn.validade), equip, rep: U(p.representante),
    frota: (c && c.frota) || [], proc: (c && c.processos) || { moto: {}, barco: {} },
    curso: { cat: cu.categoria == null ? '' : String(cu.categoria), servs: (cu.servicos || []).map(String), escola: cu.escola || '', req: (cu.req5h || []).map(String), ren: (cu.req5hRen || []).map(String), mta: (cu.req3a || []).map(String), conduz: cu.conduz !== false, cred: cu.credenciamento == null ? '' : String(cu.credenciamento), desc: cu.descricao || '', sitCha: cu.situacaoCha == null ? '0' : String(cu.situacaoCha) },
  };
}

export const ESCOLA_PADRAO = {
  local: 'GUARATUBA', uf: 'PR',
  nome: 'ESCOLA NAUTICA REI DOS MARES', cnpj: '19.128.767/0001-29', escolaFicha: 'REI DOS MARES',
  resp: { nome: 'SERGIO LUIS PEREIRA', ident: '46149351', orgao: 'SESP PR', emissao: '24/01/2024', cpf: '184.836.749-04', cha: '421A2000047283' },
  instrutores: [
    { nome: 'MARCELO TRAGUETA', t211: 'Marcelo Tragueta', t212: 'Marcelo Tragueta', hab: 'ARA/MTA', cha: '421A2016005475' },
    { nome: 'SERGIO LUIS PEREIRA', t211: 'Sergio Pereira', t212: 'Sergio L. Pereira', hab: 'MSA/MTA', cha: '421A2000047283' },
  ],
};

export const CATEGORIAS = ['Motonauta', 'Arrais Amador', 'Mestre Amador', 'Capitão Amador', 'Arrais Amador e Motonauta', 'Mestre Amador e Motonauta', 'Capitão Amador e Motonauta'];
export const SERVICOS_FICHA = ['PROVA', 'RENOVAÇÃO', '2ª VIA DA HABILITAÇÃO', 'CONCESSÃO', 'INCLUSÃO DE CATEGORIA'];
export const SITUACOES_CHA = ['EXTRAVIADA', 'FURTADA', 'ROUBADA', 'DANIFICADA'];
const lista = v => String(v == null ? '' : v).split(',').map(s => s.trim()).filter(s => s !== '');

// descrição do pedido montada pela categoria e pelo serviço
export function descricaoPedido(cat, servs) {
  if (cat === '' || cat == null) return '';
  const c = CATEGORIAS[+cat]; if (!c) return '';
  const pre = { 'PROVA': 'PROVA DE', 'RENOVAÇÃO': 'RENOVAÇÃO DE', '2ª VIA DA HABILITAÇÃO': '2ª VIA DA CHA DE', 'CONCESSÃO': 'CONCESSÃO DE', 'INCLUSÃO DE CATEGORIA': 'INCLUSÃO DA CATEGORIA' };
  const s = (servs || []).map(x => SERVICOS_FICHA[+x]).filter(Boolean).map(n => n === '2ª VIA DA HABILITAÇÃO' ? '2ª VIA DA CHA' : pre[n] + ' ' + c);
  return (s.length ? s.join(' E ') : 'PROVA DE ' + c).toUpperCase();
}

// opções iniciais de cada documento a partir do cadastro
export function opcoesIniciais(id, d, e) {
  const hoje = new Date(); const iso = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
  const cu = d.curso, servs = cu.servs.length ? cu.servs : ['0'];
  const desc = cu.desc || descricaoPedido(cu.cat, servs);
  const base = { data: iso };
  switch (id) {
    case 'ficha': return { ...base, cat: cu.cat, servs, escola: servs.includes('0') ? (cu.escola || e.escolaFicha) : cu.escola };
    case 'req5h': return { ...base, itens: cu.req, ren: cu.ren, desc };
    case 'req3a': return { ...base, itens: cu.mta, cond: cu.conduz, alt6: cu.mta.includes('6') ? cu.cred : '', alt7: cu.mta.includes('7') ? cu.cred : '', desc: cu.desc || descricaoPedido(cu.cat, servs) || 'CONCESSÃO DE MOTONAUTA' };
    case 'pcha': return { ...base, sit: cu.sitCha };
    case 'ptie': case 'ptiem': return { ...base, equip: (d.equip.find(q => q.tipo === '212') || d.equip[0] || {}).id || '', item: '0' };
    case 'at211': return { ...base, treino: iso, instr: '0', horas: '06' };
    case 'at212': return { ...base, treino: iso, instr: '0' };
    default: return OFICIAIS_IDS.has(id) || id === 'proc' ? { ...base, item: '0' } : base;
  }
}

const enderecoLinha = d => [d.rua + (d.num ? ', ' + d.num : ''), d.compl].filter(Boolean).join(' - ');
const ART299_CAB = 'Declaro ainda, estar ciente de que a falsidade da presente declaração pode implicar na';

/* =========================================================================
   1) DECLARAÇÃO DE RESIDÊNCIA — Anexo 2-I (NORMAM-211/DPC)
   ========================================================================= */
function residencia(d, o, e) {
  const end = `${d.rua}${d.num ? ', ' + d.num : ''}${d.compl ? ' - ' + d.compl : ''}  – ${d.bairro} – ${d.cidade} -  ${d.uf}   CEP: ${d.cep}.`;
  const nat = [d.nat].filter(Boolean).join('');
  return [folha(
    T(441.0, 57.1, '<b>NORMAM-211/DPC</b>') +
    T(286.5, 98.0, '<b>ANEXO 2-I </b>') +
    T(239.2, 118.5, '<b>DECLARAÇÃO DE </b>') +
    T(239.2, 139.0, '<b>RESIDÊNCIA</b>') +
    T(85.3, 182.8, 'Sr. Capitão dos Portos/Delegado/Agente ....................................') +
    J(90.9, 241.4, 446.6, `Eu <b>${V(d.nome)}</b> CPF <b style="${TM}">${V(d.cpf)}</b> nacionalidade <b style="${TM};${fs(11)}">${V(d.nac)}</b>, naturalidade`) +
    W(90.9, 263.3, 449.5, `<b>${V(nat)}     C</b>elular <b style="${TM}">${V(d.cel)}</b>`) +
    J(90.9, 285.3, 449.5, `email:<b style="color:#0070c0">${V(d.email)}  </b>Na falta de documentos para comprovação de`) +
    J(90.9, 314.6, 449.5, `residência, em confomidade com o disposto na Lei n${sup('o', 8)} 7.115, de 29 de agosto de 1983,`) +
    J(90.9, 343.9, 449.5, '<b>DECLARO </b>para os devidos fins, sob as penas da Lei, ser residente e domicili-ado no endereço') +
    W(90.9, 369.9, 449.5, `<b style="${TM};${fs(10)}">${V(end)}</b>`) +
    J(90.9, 422.4, 449.5, ART299_CAB) +
    T(85.3, 444.4, 'sanção penal prevista no Art. 299 do Código Penal, conforme transcrição abaixo:') +
    J(90.9, 488.3, 449.7, '“Art. 299 - Omitir, em documento público ou particular, declaração que nele deveria constar,') +
    J(85.3, 510.3, 455.1, 'ou nele inserir ou fazer inserir Declaração falsa ou diversa da que deveria ser escrita, com o fim') +
    J(85.3, 532.2, 455.0, 'de prejudicar direito, criar obrigação ou alterar a verdade sobre o fato juridicamente') +
    T(85.3, 554.2, 'relevante”') +
    J(85.3, 576.1, 454.5, '“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público e reclusão de 1') +
    T(85.3, 598.1, '(um) a 3 (três) anos, se o documento é particular”.') +
    R(539.0, 634.5, `(Cidade), <b style="${TM}">${V(o.local)} ${V(o.uf)} ${V(dataBR(o.data))}.</b>`) +
    HL(323.7, 706.0, 214.8) +
    T(368.1, 706.4, 'Assinatura do Requerente') +
    T(293.8, 773.2, '<b>- 2-I-1 -</b>')
  )];
}

/* =========================================================================
   2) DECLARAÇÃO DE EXTRAVIO, FURTO, ROUBO OU DANO DA CHA — Anexo 5-D
   ========================================================================= */
function perdaCHA(d, o, e) {
  const sit = SITUACOES_CHA[+o.sit] || 'EXTRAVIADA';
  const bairro = [d.bairro, d.cidade, d.uf].filter(Boolean);
  const bLinha = bairro.length ? `${bairro[0]} – ${bairro.slice(1).join(' - ')}` : '';
  return [folha(
    T(427.7, 71.9, '<b>NORMAM-211/DPC</b>') +
    T(266.5, 89.2, '<b>ANEXO 5-D</b>') +
    T(56.8, 113.0, '<b>          DECLARAÇÃO DE EXTRAVIO, FURTO, ROUBO OU DANO DA CHA</b>') +
    J(56.8, 143.3, 447.4, `Eu <b> ${V(d.nome)}     </b>portador da carteira de identidade     n${sup('o', 8)} <b>${V(d.ident)}    ${V(d.orgao)} </b>`) +
    W(56.8, 158.0, 474.7, `expedida em <b>${V(d.dataEm)}</b>       CPF <b>${V(d.cpf)}                   </b>residente a   <b>${V(enderecoLinha(d))}   </b>`) +
    W(56.8, 172.6, 474.7, `bairro  <b>${V(bLinha)}  CEP ${V(d.cep)}  TEL: ${V(d.cel)}</b>`) +
    W(56.8, 219.7, 474.7, `<b>DECLARO QUE A MINHA CARTEIRA DE HABILITAÇÃO AMADOR CHA DE N${sup('o', 8)}${V(d.chaNum, '...............................')}</b>`) +
    W(56.8, 251.1, 474.7, `<b>EMITIDA EM${V(d.chaEm, '...............')}NA CATEGORIA DE  ${V(d.chaCat, '.................................................................................')}</b>`) +
    T(56.8, 282.5, `<b>FOI ${V(sit)}.</b>`) +
    J(98.8, 328.6, 429.4, 'Declaro ainda, estar ciente de que a falsidade da presente declaração pode implicar na') +
    T(62.0, 345.4, 'sanção penal prevista no Art. 299 do Código Penal, conforme transcrição abaixo:') +
    J(98.8, 362.2, 429.6, '“Art. 299 - Omitir, em documento público ou particular, declaração que nele deveria') +
    J(62.0, 379.0, 466.2, 'constar, ou nele inserir ou fazer inserir Declaração falsa ou diversa da que deveria ser escrita,') +
    J(62.0, 395.8, 465.9, 'com o fim de prejudicar direito, criar obrigação u alterar a verdade sobre o fato juridicamente') +
    T(62.0, 412.6, 'relevante”') +
    J(98.8, 429.4, 429.3, '“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público e reclusão') +
    T(62.0, 446.2, 'de 1 (um) a 3 (três) anos, se o documento é particular”.') +
    T(62.0, 479.8, `(Cidade), <b>${V(o.local)} ${V(o.uf)} ${V(extenso(o.data))}</b>`) +
    HL(323.6, 521.9, 214.8) +
    T(361.1, 522.7, 'Assinatura do Declarante') +
    T(62.0, 537.3, 'Anexar: cópia do comprovante de residência.') +
    T(274.2, 651.0, '<b>- 5-D-1 -</b>')
  )];
}

/* =========================================================================
   3) DECLARAÇÃO DE PERDA, ROUBO OU EXTRAVIO DO TIE — Anexo 2-D (NORMAM-212)
   ========================================================================= */
function perdaTIE(d, o, e) {
  const X = s => (s != null && String(s).trim() !== '') ? V(s) : V('', 'XXXXXXX');
  const eq = d.equip.find(q => q.id === o.equip) || d.equip[0] || { nome: '', insc: '' };
  const emb = [eq.nome, eq.insc].filter(Boolean).join('  - ');
  const doc = String(d.cpf).replace(/\D/g, '').length > 11 ? 'CNPJ' : 'CPF';
  return [folha(
    T(441.6, 56.1, '<b>NORMAM-212/DPC</b>') +
    T(277.0, 90.9, '<b>ANEXO 2-D</b>') +
    T(77.4, 118.8, '<b>DECLARAÇÃO DE PERDA, ROUBO OU EXTRAVIO DE TÍTULO DE INSCRIÇÃO DE EMBARCAÇÃO</b>') +
    T(71.2, 149.4, 'Sr. Capitão dos Portos/Delegado/Agente ....................................') +
    J(71.4, 183.0, 467.3, `Eu <b style="${TM}">${X(d.nome)}     </b>Identidade Nº <b style="${TM}"> ${X(d.ident)}     </b>Expedida em <b style="${TM}">${X(d.dataEm)} </b>`) +
    J(72.0, 204.9, 468.4, `${doc} <b>${X(d.cpf)}</b>      nacionalidade        <b style="${TM}">${X(d.nac)}</b>           naturalidade <b style="${TM}">${X(d.nat)} </b>`) +
    W(68.7, 226.9, 470, `Celular <b style="${TM}">${X(d.cel)}</b>        e-mail <b style="${TM};color:#0000ff">${X(d.email)}</b>`) +
    T(71.0, 248.9, 'DECLARO para os devidos fins, sob as penas da Lei, a perda / extravio do Título de Inscrição de') +
    W(71.0, 270.8, 468, `Embarcação (TIEM) <span style="${TM}">EMBARCAÇÃO</span><b style="${TM}"> ${V(emb, 'XXXXXXX')}.</b>`) +
    T(71.2, 299.9, 'Declaro ainda, estar ciente de que a falsidade da presente declaração pode implicar na sanção') +
    T(71.2, 321.8, 'penal prevista no Art. 299 do Código Penal, conforme transcrição abaixo:') +
    T(99.5, 343.8, '<i>“Art. 299 – Omitir, em documento público ou particular, declaração que nele deveria </i>') +
    T(99.5, 358.4, '<i>constar, ou nele inserir ou fazer inserir Declaração falsa ou diversa da que deveria ser </i>') +
    J(99.5, 373.1, 419.3, '<i>escrita, com o fim de prejudicar direito, criar obrigação ou alterar a verdade sobre o </i>') +
    T(99.5, 387.7, '<i>fato juridicamente relevante”</i>') +
    J(99.5, 402.4, 418.7, '<i>“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público e </i>') +
    T(99.5, 417.0, '<i>reclusão de 1 (um) a 3 (três) anos, se o documento é particular”.</i>') +
    T(71.0, 448.4, `(Cidade), <b style="${TM}">${V(o.local)} ${V(o.uf)} ${V(dataBR(o.data))}</b>`) +
    HL(272.0, 481.2, 256.5) +
    T(323.6, 483.1, 'Assinatura do Requerente') +
    T(292.1, 771.3, '<b>- 2-D-1 -</b>')
  )];
}

/* =========================================================================
   4) FICHA DE INSCRIÇÃO DE AMADOR — Capitania dos Portos do Paraná
   ========================================================================= */
function ficha(d, o, e) {
  const t11 = `${TM};${fs(11)}`, t12 = TM, b12 = v => `<b style="${fs(12)}">${v}</b>`;
  const cat = String(o.cat), sv = new Set((o.servs || []).map(String));
  const c = (i, sp) => PX(cat === String(i), sp);
  const s = (i, sp) => PX(sv.has(String(i)), sp);
  const L = (y, h, x = 19.0) => T(x, y, h, t11);
  return [folha(
    T(249.9, 32.2, '<b>MARINHA DO BRASIL </b>', t12) + HL(249.9, 45.0, 131.6) +
    T(203.1, 46.4, '<b>CAPITANIA DOS PORTOS DO PARANÁ</b>', t12) + HL(203.1, 59.2, 222.6) +
    T(215.4, 100.5, 'FICHA DE INSCRIÇÃO DE AMADOR', t12) +
    T(242.4, 121.7, '(Preencher em letra de forma)', t12) + HL(242.4, 134.5, 143.9) +
    W(19.0, 150.0, 560, `NOME: ${b12(V(d.nome))}`, t11) +
    W(19.0, 177.1, 560, `NACIONALIDADE: ${b12(V(d.nac))}<span class="ul">                     </span>NATURALIDADE UF: ${b12(V(d.nat))}`, t11) +
    L(204.3, '<b>CATEGORIA:</b>') +
    T(13.1, 230.0, ` (${c(0, '  ')}<b>)  </b>Motonauta`, t11) +
    T(168.4, 230.0, `<b>(${c(1, '')})</b>Arrais Amador`, t11) +
    T(307.3, 230.0, `(${c(2, ' ')})Mestre Amador`, t11) +
    T(473.9, 230.0, '(', t11) + T(479.6, 230.0, c(3, ''), t11) + T(488.6, 230.0, ')Capitão Amador ', t11) +
    T(13.1, 255.8, `(${c(4, ' ')})Arrais Amador e Motonauta    (${c(5, ' ')}) Mestre Amador e Motonauta (`, t11) +
    T(311.2, 255.8, c(6, ''), t11) + T(319.6, 255.8, ') Capitão Amador e Motonauta', t11) +
    L(282.3, '<b>SERVIÇO À SER PRESTADO:</b>') +
    L(307.9, ` (${s(0, ' ')}) PROVA         (${s(1, '  ')}) RENOVAÇÃO    (${s(2, ' ')}) 2º VIA DA HABILITAÇÃO DE AMADOR  (${s(3, '')}) CONCESSÃO`) +
    L(333.7, `(${s(4, ' ')})  INCLUSÃO DE CATEGORIA`) +
    F(19.0, 360.0, 562.4, ` NOME DA ESCOLA NÁUTICA QUE OBTEVE AULA PRÁTICA: <b>${V(o.escola)}</b>${fill()}`, t11) +
    F(13.1, 376.2, 564.3, `<span style="${fs(8)}">   </span> CPF: ${b12(V(d.cpf) + '   ')}RG: ${b12(V(d.ident))}${fill()}ORGÃO EXPEDIDOR: ${b12(V(d.orgao))}${fill()}`, t11) +
    W(13.1, 393.6, 551, `   DATA DE NASC: ${b12(V(d.nasc) + '   ')}<span style="${fs(12)}">S</span>EXO: ${b12(V(d.sexo) + '     ')}DATA DE EMISSÃO DO RG: ${b12(V(d.dataEm))}<span style="${fs(12)}">____________</span>`, t11) +
    W(13.1, 410.1, 551, `   ENDEREÇO:<b style="${fs(12)}"> </b><b>${V(d.rua + (d.num ? ', ' + d.num : '') + (d.compl ? ' - ' + d.compl : ''))}  </b>_____BAIRRO: <b>${V(d.bairro)}</b>____________________________________`, t11) +
    W(13.1, 427.3, 551, `   CIDADE: <b>${V(d.cidade)}</b><b style="${fs(12)}">   </b>ESTADO: ${b12(V(d.uf) + '   ')}CEP: ${b12(V(d.cep) + ' -')}   CELULAR:${b12(' ' + V(d.cel))}<span style="${fs(12)}">__________________</span>`, t11) +
    W(19.0, 444.7, 246, `  N° DE REGISTRO DA CNH: ${b12(V(d.cnhNum))}<span class="ul">               </span>`, t11) +
    W(265.7, 444.7, 298, `      DATA DE VALIDADE DA CNH: ${b12(V(d.cnhVal))}<span style="${fs(12)}">_____________</span>`, t11) +
    W(14.1, 471.1, 560, `    E-MAIL: <b style="color:#002465">${V(d.email)}</b>`, t11) +
    W(19.0, 497.0, 560, `  LOCAL: ${b12(V(o.local) + ' (' + V(o.uf) + ')')}<span class="ul">                      </span>DATA: ${b12(V(dataBR(o.data)) + '.')}`, t11) +
    HL(360.4, 536.7, 220.9) +
    T(385.1, 535.8, 'ASSINATURA DO CANDIDATO', t11) +
    T(19.0, 555.9, '<b>1) Cópia autenticada da Cart. de Identidade e CPF. </b>(a autenticação poderá ser feita no próprio local de inscrição, mediante cotejo ', `${TM};${fs(10)}`) +
    T(33.1, 567.5, 'da cópia com ooriginal)', `${TM};${fs(10)}`) +
    T(19.0, 579.3, '<b>2) CNHdentrodoprazodevalidadeouAtestadoMédico</b>quecomprovebomestadodesaúdeFÍSICOeMENTAL,especificandoas acuidades ', `${TM};${fs(10)}`) +
    T(33.1, 591.0, 'AUDITIVA eVISUAL.', `${TM};${fs(10)}`) +
    T(19.0, 602.8, '<b>3) RequerimentoeFichadeinscrição</b>(quetambémpoderáseradquiridonaCapitaniadosPortos)', `${TM};${fs(10)}`) +
    T(19.0, 614.7, '<b>4) CópiadoComprovantedeResidência</b>(contadeágua,luzoutelefone)', `${TM};${fs(10)}`) +
    T(19.0, 626.6, '<b>5) AtestadodeEmbarque,</b>paraacategoriaMTA<b>anexo5-E</b>eARA<b>anexo5-F</b>da<b>NORMAM03</b>.', `${TM};${fs(10)}`) +
    T(19.0, 638.5, '<b>6) Nocasodeestrangeiro,apresentarcomprovantedepermanêncialegalnopai</b>', `${TM};${fs(10)}`) +
    J(29.1, 650.2, 410.9, '<b>- Taxa de Inscrição para EXAME DE HABILITAÇÃO DE  AMADOR...........VALOR...R$ 40,00</b>', `${TM};${fs(10)}`) +
    J(29.1, 661.9, 412.4, '<b>- Taxa de Renovação.................................................................................................VALOR...R$ 50,00</b>', `${TM};${fs(10)}`) +
    J(31.8, 673.6, 410.2, '<b>- Taxa de 2</b>□ <b>VIA..................................................................................................... VALOR...R$ 50,00</b>', `${TM};${fs(10)}`) +
    T(39.3, 685.2, '<b>Diretoria de Portos e Costas</b>', `${TM};${fs(10)}`) +
    T(39.3, 708.2, `<b style="color:#0000ff;${fs(12)};text-decoration:underline">www.dpc.mar.mil.br</b><b>Diretoria de Hidrografia e Navegação </b>`, `${TM};${fs(10)}`) +
    T(39.3, 722.0, `<b style="color:#0000ff;${fs(12)};text-decoration:underline">www.dhn.mar.mil.br</b><b>Capitania dos Portos do Paraná</b>`, `${TM};${fs(10)}`) +
    T(199.8, 735.8, `<b style="color:#0000ff;text-decoration:underline">www.mar.mil.br/cppr</b>`, TM) +
    T(60.5, 761.6, '<b style="text-decoration:underline">A GUIA DE RECOLHIMENTO PODERÁ SER IMPRESSA PELA INTERNET E O PAGAMENTO EFETUADO NA REDE BANCÁRIA.</b>', `${TM};${fs(8)}`)
  , 'ficha')];
}

/* =========================================================================
   5) REQUERIMENTO — Anexo 5-H (NORMAM-211/DPC)
   ========================================================================= */
function req5H(d, o, e) {
  const it = new Set((o.itens || []).map(String)), rn = new Set((o.ren || []).map(String));
  const ck = (x, y, n) => CK(x, y, it.has(String(n)));
  const ckr = (x, y, n) => CK(x, y, rn.has(String(n)), 15.3, 9.55);
  const resid = [d.rua + (d.num ? ', ' + d.num : ''), d.compl].filter(Boolean).join(' – ');
  return [folha(
    T(440.5, 57.7, '<b>NORMAM-211/DPC</b>') +
    T(284.8, 66.4, '<b>ANEXO 5-H</b>') +
    T(85.3, 86.9, 'Ao: Sr. Capitão dos Portos, Delegado ou Agente') +
    T(269.6, 101.7, '<b>REQUERIMENTO</b>') +
    W(85.3, 116.3, 455, `Eu<b> ${V(d.nome)} </b>`) +
    W(85.3, 131.0, 455, `CPF : <b>${V(d.cpf)}  </b>Identidade n${sup()}  <b>${V(d.ident)}   </b>Órgão  expedidor <b>${V(d.orgao)}</b>`) +
    W(85.3, 145.6, 455, `Residente:<b> ${V(resid)}  </b>Bairro<b>: ${V(d.bairro, 'XXXXXX')} </b>`) +
    W(85.3, 160.3, 455, `Cidade: <b>${V(d.cidade)} </b>UF <b>${V(d.uf)}        </b>CEP <b>${V(d.cep)} </b>`) +
    W(85.3, 175.0, 455, `Celular<b>: ${V(d.cel)}</b>`) +
    W(85.3, 189.6, 455, `email: <b>${V(d.email)}</b>`) +
    T(80.1, 218.9, `Vem requerer a V. S${sup('a', 6.5)}  a realização do seguinte serviço:`) +
    ck(85.6, 248.3, 1) + T(101.0, 247.4, ' 1 - CONCESSÃO DE CHA POR CORRESPONDÊNCIA/ EQUIVALÊNCIA PROFISSIONAL') +
    ck(85.6, 264.5, 2) + T(106.6, 263.2, '2 – EMISSÃO/RENOVAÇÃO') +
    ck(85.6, 278.9, 3) + J(108.0, 277.7, 432.3, '3 - RENOVAÇÃO DE CHA DE ARA, MSA OU CPA COM AGREGAÇÃO DA CATEGORIA DE') +
    T(85.3, 292.3, 'MTA) (SERÁ COBRADO APENAS UMA TAXA DE GRU RELATIVO AO SERVIÇO DE RENOVAÇÃO)') +
    ck(85.2, 306.9, 4) + T(103.6, 307.2, ' 4 – EMISSÃO DE CERTIFICADO DE CADASTRAMENTO DE MARINAS, CLUBES E ENTIDADES') +
    T(106.6, 322.0, 'DESPORTIVAS NÁUTICAS') +
    ck(85.6, 336.4, 5) + T(103.4, 336.7, ' 5 - RENOVAÇÃO DO CERTIFICADO DE CADASTRAMENTO DE MARINAS, CLUBES E') +
    T(106.6, 351.3, 'ENTIDADES DESPORTIVAS NÁUTICAS') +
    ck(85.6, 365.9, 6) + T(103.4, 366.2, ' 6 - CANCELAMENTO DE CADASTRAMENTO DE MARINAS, CLUBES E ENTIDADES') +
    T(106.6, 380.8, 'DESPORTIVAS NÁUTICAS') +
    ck(85.6, 395.8, 7) + J(103.4, 395.5, 436.9, ' 7 - CREDENCIAMENTO DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA') +
    T(120.7, 410.7, 'FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA ARA') +
    ck(85.6, 425.3, 8) + T(103.5, 424.4, ' 8 - CREDENCIAMENTO DE ÓRGÃO DO ESCOTEIRO DO MAR') +
    ck(85.6, 440.1, 9) + J(103.4, 440.3, 437.6, ' 9 - CREDENCIAMENTO DE ESTABELECIMENTOS NÁUTICOS PARA CURSO NA CATEGORIA') +
    T(127.8, 454.5, 'DE VELEIRO') +
    ck(85.6, 469.2, 10) + T(103.5, 469.4, ' 10 - RENOVAÇÃO DO CREDENCIAMENTO: (ASSINALAR A OPÇÃO ABAIXO)') +
    ckr(121.1, 486.3, 'A') + T(138.9, 483.9, ' A) DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA FÍSICA PARA') +
    T(156.2, 499.1, 'EMISSÃO DE ATESTADOS DE TREINAMENTO PARA ARA') +
    ckr(120.9, 515.8, 'B') + T(138.8, 513.4, ' B) DE ÓRGÃO DO ESCOTEIRO DO MAR') +
    ckr(120.7, 530.2, 'C') + T(138.6, 528.3, ' C)DE ESTABELECIMENTOS NÁUTICOS PARA CURSO NA CATEGORIA DE VELEIRO') +
    ck(85.6, 542.9, 11) + T(103.4, 543.1, ' 11 - DESCREDENCIAMENTO VOLUNTÁRIO DE ETN-A/PF, ETN-VLA E ÓRGÃO DO') +
    T(106.6, 557.8, 'ESCOTEIRO DO MAR') +
    ck(85.6, 572.8, 12) + T(103.5, 572.5, ' 12 - PEDIDO DE REVISÃO DE PROVA DE CAPITÃO-AMADOR') +
    F(85.3, 591.9, 533.5, `DESCRIÇÃO DO PEDIDO:  <b>${V(o.desc)}</b>${fill()}`) +
    T(85.3, 609.1, 'Observações:') +
    T(85.2, 623.7, '1) O requerente poderá requerer mais de uma opção de serviço no requerimento; e') +
    T(85.3, 638.4, '2) Deverá ser apensada ao presente requerimento toda a documentação pertinente e exigida na') +
    T(85.3, 653.0, 'NORMAM-211/DPC, para os serviços solicitados.') +
    T(85.3, 682.4, `<b>${V(o.local)} - ${V(o.uf)},</b> <b>${V(dataBR(o.data))}</b>`) +
    T(88.0, 712.0, `<b>${V(d.cpf)}</b>`) +
    T(237.1, 712.0, '                      ___________________________________') +
    T(80.1, 726.7, '   CPF') +
    T(326.0, 726.6, '     assinatura do requerente') +
    T(292.1, 771.6, `<b>- 5-H-</b><span style="${fs(11)}">1</span><b> -</b>`)
  )];
}

/* =========================================================================
   6) REQUERIMENTO — Anexo 3-A (NORMAM-212/DPC) · motonauta · 2 páginas
   ========================================================================= */
function req3A(d, o, e) {
  const it = new Set((o.itens || []).map(String));
  const ck = (x, y, n) => CK(x, y, it.has(String(n)), 15.3, 11.55);
  const ac = (x, y, k, n) => CK(x, y, String(o[k]) === String(n), 15.3, 11.55);
  const t10 = `${TM};${fs(10)}`;
  const cab = T(440.5, 56.7, 'NORMAM-212/DPC', `${TA};${fs(10)}`);
  const tel = String(d.cel || '').match(/^\s*\(?(\d{2})\)?\s*(.+)$/);
  return [folha(
    cab +
    T(268.0, 70.1, 'ANEXO 3-A', `${TA}`) +
    T(256.5, 101.3, 'REQUERIMENTO', `${TA};${fs(11.4)}`) +
    T(78.1, 173.5, '  Ao: Sr. Capitão dos Portos, Delegado ou Agente') +
    F(85.3, 188.3, 470, `Eu <b style="${TM}">${V(d.nome)}</b>___________________________________${fill('border:0')}`) +
    W(85.3, 204.1, 455, `CPF: <b style="${TM}">${V(d.cpf)}</b><span style="${TM}">_______  </span>Identidade n${sup()} <b style="${TM}">${V(d.ident)}</b><span style="${TM}">   </span>Órgão expedidor <b style="${TM}">${V(d.orgao)}</b>`) +
    `<div class="b" style="left:85.3pt;top:221.5pt;width:455pt;white-space:pre-wrap;line-height:16.2pt">residente: <b style="${TM}">${V(d.rua)},  </b>n${sup()} <b style="${TM}">${V(d.num)}   </b> Bairro:<b style="${TM}">${V(d.bairro, 'XXXXX')}        </b>Cidade: <b style="${TM}">${V(d.cidade)}</b> UF <b style="${TM}">${V(d.uf)}</b><span class="ul" style="${TM}">                       </span>CEP <b style="${TM}">${V(d.cep)}</b><span style="${TM}">________ </span>TEL (<b style="${TM}">${V(tel ? tel[1] : '')}</b>)<b style="${TM}">  ${V(tel ? tel[2] : d.cel)} </b></div>` +
    W(85.3, 253.8, 455, `E-mail: <b>${V(d.email)}</b>`) +
    T(85.3, 270.0, 'Venho requerer a V. Sa. a realização do seguinte serviço:') +
    ck(86.5, 284.7, 1) + T(101.9, 286.7, `  1 - EMISSÃO/RENOVAÇÃO/2<span style="${fs(5.8)};vertical-align:4pt">a</span> VIA DE CHA NA CATEGORIA DE MTA`, t10) +
    ck(85.6, 300.6, 2) + T(101.0, 302.7, ' 2 - EMISSÃO DE CHA-MTA-E (HABILITAÇÃO TEMPORÁRIA PARA ALUGUEL DE MA)', t10) +
    ck(85.6, 317.4, 3) + T(101.0, 319.5, ' 3 - RENOVAÇÃO COM AGREGAÇÃO DE CATEGORIA (MTA) NA CHA', t10) +
    T(142.4, 333.5, `<b><span data-px class="px">${o.cond ? 'X' : ' '}</span> </b><b style="color:#111">Declaro que conduzo ou já conduzi Moto Aquática</b>`, `${TM};${fs(14)}`) +
    ck(85.6, 364.6, 4) + J(101.0, 366.1, 438.8, ' 4 - CREDENCIAMENTO DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA ', t10) +
    T(85.3, 380.8, 'FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA MTA', t10) +
    ck(85.6, 394.1, 5) + T(101.0, 395.1, ' 5 - CREDENCIAMENTO DE ESTABELECIMENTO DE ALUGUEL DE MOTO AQUÁTICA', t10) +
    ck(85.6, 410.6, 6) + J(112.0, 410.8, 428.0, '6 - RENOVAÇÃO DO CREDENCIAMENTO DE ESTABELECIMENTO DE TREINAMENTO ', t10) +
    T(85.3, 424.0, 'NÁUTICO / PESSOA FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA MTA', t10) +
    ac(123.5, 437.4, 'alt6', 0) + J(141.4, 439.5, 398.6, '<span style="color:#111">NÃO HOUVE ALTERAÇÃO NOS DADOS APRESENTADOS NO CREDENCIAMENTO </span>', t10) +
    T(120.7, 453.4, '<span style="color:#111">ANTERIOR.</span>', t10) +
    ac(123.5, 466.6, 'alt6', 1) + J(141.4, 468.7, 398.9, '<span style="color:#111">HOUVE ALTERAÇÃO NOS DADOS APRESENTADOS NO CREDENCIAMENTO </span>', t10) +
    J(120.7, 482.6, 419.6, '<span style="color:#111">ANTERIOR. A DOCUMENTAÇÃO EXIGIDA NO CREDENCIAMENTO INICIAL DEVERÁ SER </span>', t10) +
    T(120.7, 495.7, '<span style="color:#111">APRESENTADA PARA A EFETIVA RENOVAÇÃO.</span>', t10) +
    ck(84.4, 508.8, 7) + J(99.8, 510.9, 439.9, ' 7 – RENOVAÇÃO DE CREDENCIAMENTO DE ESTABELECIMENTO DE ALUGUEL DE MOTO ', t10) +
    T(85.3, 525.1, 'AQUÁTICA', t10) +
    ac(123.5, 537.8, 'alt7', 0) + T(141.4, 539.9, '<span style="color:#111">NÃO HOUVE ALTERAÇÃO NOS DADOS APRESENTADOS NO CREDENCIAMENTO</span>', t10) +
    T(120.7, 554.1, '<span style="color:#111">ANTERIOR.</span>', t10) +
    ac(123.5, 568.0, 'alt7', 1) + J(141.4, 570.1, 398.9, '<span style="color:#111">HOUVE ALTERAÇÃO NOS DADOS APRESENTADOS NO CREDENCIAMENTO </span>', t10) +
    J(120.7, 584.0, 419.6, '<span style="color:#111">ANTERIOR. A DOCUMENTAÇÃO EXIGIDA NO CREDENCIAMENTO INICIAL DEVERÁ SER </span>', t10) +
    T(120.7, 597.1, '<span style="color:#111">APRESENTADA PARA A EFETIVA RENOVAÇÃO.</span>', t10) +
    ck(85.6, 610.5, 8) + T(103.5, 611.3, '8 - DESCREDENCIAMENTO VOLUNTÁRIO DE ETN-M/PF', t10) +
    ck(85.6, 627.4, 9) + T(103.5, 628.1, '9 - DESCREDENCIAMENTO VOLUNTÁRIO DE EAMA', t10) +
    W(85.3, 641.9, 455, `DESCRIÇÃO DO PEDIDO: <b style="${fs(11)}">${V(o.desc)}</b>`, t10) +
    T(85.3, 654.7, 'Observações:') +
    J(85.3, 671.0, 454.3, '1) O requerente deverá marcar apenas uma opção por requerimento. Caso deseje requerer') +
    T(85.3, 687.3, 'outro serviço, o interessado deverá apresentar novo requerimento; e') +
    T(85.3, 704.0, '2)') +
    J(106.1, 703.9, 434.0, 'Deverá ser apensada ao presente requerimento toda a documentação pertinente e') +
    J(85.3, 720.2, 454.8, 'exigida nas Normas da Autoridade Marítima (NORMAM-212/DPC), para os serviços') +
    T(85.3, 736.5, 'solicitados.') +
    T(85.2, 753.6, `<b style="${TM}">${V(o.local)} ${V(o.uf)}</b>, <b style="${TM}">${V(dataBR(o.data))}</b>`) +
    T(292.5, 770.9, '- 3-A-1 -', `${TA};${fs(10)}`)
  ), folha(
    cab +
    T(88.0, 77.6, `<b>${V(d.cpf)}</b>`, `${TM};${fs(11)}`) +
    HL(231.9, 89.4, 178.5) +
    T(78.1, 92.3, '    CPF') +
    T(256.2, 92.2, 'assinatura do requerente') +
    T(292.5, 770.9, '- 3-A-2 -', `${TA};${fs(10)}`)
  )];
}

/* =========================================================================
   Tabelas dos atestados (linhas desenhadas como no Word)
   ========================================================================= */
// cols: posições x das linhas verticais; rows: posições y das linhas horizontais; cel(i,j) → html
function tabela(cols, rows, cel, o = {}) {
  let h = '';
  const x0 = cols[0], x1 = cols[cols.length - 1];
  rows.forEach((y, i) => { h += HL(x0, y, x1 - x0, (i == 0 || i == rows.length - 1) ? 'border-top-width:1pt' : ''); });
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r], y1 = rows[r + 1];
    const cs = (o.colsLinha && o.colsLinha(r)) || cols;
    cs.forEach((x, k) => { h += VL(x, y0, y1 - y0); });
    for (let c = 0; c < cs.length - 1; c++) {
      const v = cel(r, c); if (v == null) continue;
      const st = typeof v === 'object' ? v : { h: v };
      h += `<div class="cel" style="left:${cs[c]}pt;top:${y0}pt;width:${cs[c + 1] - cs[c]}pt;height:${y1 - y0}pt;${st.s || ''}">${st.h}</div>`;
    }
  }
  return h;
}

const OBS_ETN = ['OBS: A apresentação de informações inverídicas poderá acarretar no cancelamento da', 'inscrição do candidato, sujeitando, ainda, o responsável do Estabelecimento de', 'Treinamento Náutico, o Coordenador Técnico de Ensino e o Instrutor, às sanções', 'administrativas, cíveis ou penais previstas em Lei.'];

function instrutorDe(o, e) { return e.instrutores[+o.instr] || e.instrutores[0] || { nome: '', t211: '', t212: '', hab: '', cha: '' }; }

/* =========================================================================
   7) ATESTADO DE TREINAMENTO PARA ARRAIS-AMADOR — Anexo 5-E · 3 páginas
   ========================================================================= */
export const TEO_211 = [
  ['Apresentação da embarcação', '10 m'], ['Apresentação das regras de governo', '10 m'], ['Luzes e marcas', '10 m'],
  ['Providências para saída/chegada e para manutenção preventiva da embarcação', '10 m'],
  ['Funcionamento e utilização do transceptor de VHF', '10 m'], ['Frequência/Chamada de socorro/Urgência', '10 m'],
  ['Exemplos práticos de primeiros socorros à bordo', '10 m'], ['Noções de combate à incêndio', '15 m'],
  ['Pontos de ignição e de Fulgor dos combustíveis (gasolina, etano e diesel)', '5 m'],
  ['Procedimentos para abastecimento (ventilação, uso do suspiro, etc)', '10 m'], ['Noções de sobrevivência e segurança', '10 m'],
  ['Tipos de materiais de segurança e salvatagem', '10 m'],
];
export const PRA_211 = [
  ['Preparar a embarcação para navegar', '30 m'], ['Demonstração dos procedimentos para abastecimento (ventilação, uso do suspiro, etc)', '20 m'],
  ['Demonstração de luzes, marcas e sinais sonoros', '20 m'], ['Demonstração das regras de governo', '40 m'],
  ['Demonstração da ação do Leme / Hélice', '25 m'], ['Execução de manobras de atração/desatracação/fundeio/suspender', '60 m'],
  ['Apresentação da saída e aproximação segura da margem', '30m'], ['Execução da lista de verificação', '15 m'],
];

function atestado211(d, o, e) {
  const ins = instrutorDe(o, e), r = e.resp;
  const dt = curta(o.treino), emi = partes(o.data);
  const cDt = { s: `${TM};${fs(11)};font-weight:bold;padding:2pt 0 0 .5pt` };
  const tCel = (h, s = '') => ({ h, s: `${fs(10.5)};color:#1b1b1b;padding:2.6pt 3pt 0 3.2pt;text-align:justify;line-height:12.8pt;${s}` });
  const tNum = (h, s = '') => ({ h, s: `${TM};${fs(11)};padding:0 0 0 .4pt;line-height:12.7pt;${s}` });
  const linhaInstr = (sz, larg) => ({ nome: { h: V(ins.t211 || ins.nome), s: `${TM};${fs(sz)};line-height:${sz * 1.15}pt;padding:0 2pt 0 .3pt` }, hab: { h: V(ins.hab), s: `${TM};${fs(sz)};text-align:center` }, cha: { h: V(ins.cha), s: `${TM};${fs(sz)};text-align:center` } });
  const cab = T(440.4, 57.5, '<b>NORMAM-211/DPC</b>');
  const cabTab = (s, meio) => ({ h: s, s: `${fs(11)};color:#1b1b1b;text-align:center;line-height:13.5pt;white-space:nowrap;${meio ? 'display:flex;flex-direction:column;justify-content:center;line-height:13.3pt' : 'padding-top:4pt'}` });
  // página 1
  const c1 = [85.1, 127.8, 264.8, 313.2, 381.6, 441.3, 540.9];
  const r1 = [517.3, 589.8, 615.6, 646.2, 672.0, 726.6];
  const i1 = linhaInstr(11);
  const t1 = tabela(c1, r1, (ri, ci) => {
    if (ri == 0) return cabTab(['Data', 'Tipo de Treinamento<br>conforme alínea (a) da<br>Seção II do anexo 5-A', 'Duração', 'Nome<br>do<br>Instrutor', 'Habilitação<br>do<br>Instrutor', 'Número da CHA<br>ou documento<br>comprobatório<br>de habilitação do<br>Instrutor'][ci]);
    const a = TEO_211[ri - 1];
    return [{ h: `<b>${V(dt)}</b>`, s: `${TM};${fs(11)};padding:2.3pt 0 0 .3pt` }, tCel(a[0]), tNum(V(a[1]), 'padding-top:0'), i1.nome, { ...i1.hab, s: i1.hab.s + ';padding-top:0' }, { ...i1.cha, s: i1.cha.s + ';padding-top:0' }][ci];
  });
  // página 2 — continuação da tabela teórica e a prática
  const c2 = [85.1, 121.4, 286.2, 334.6, 388.5, 453.3, 538.6];
  const r2 = [85.1, 112.2, 139.3, 166.3, 189.9, 229.8, 256.9, 284.0, 311.0, 349.4];
  const i2 = linhaInstr(10);
  const t2 = tabela(c2, r2, (ri, ci) => {
    if (ri == 8) return ci == 0 ? { h: 'DURAÇÃO DO TREINAMENTO TEÓRICO<br>(mínimo de 2h)', s: `${fs(10.5)};color:#1b1b1b;padding:.6pt 0 0 4.3pt;line-height:12.6pt;width:201pt;white-space:nowrap` } : ci == 2 ? { h: 'Assinatura do(s) Instrutor(es):', s: `${fs(10.5)};color:#1b1b1b;padding:.4pt 0 0 4.3pt;white-space:nowrap` } : null;
    const a = TEO_211[ri + 4];
    return [{ h: `<b>${V(dt)}</b>`, s: `${TM};${fs(10)};padding:0 0 0 .3pt` }, tCel(a[0], 'padding:.7pt 2.6pt 0 4.3pt;line-height:13.1pt'), tNum(V(a[1]), `${fs(10)};padding:0`), i2.nome, { ...i2.hab, s: i2.hab.s }, { ...i2.cha, s: i2.cha.s }][ci];
  }, { colsLinha: r => r == 8 ? [85.1, 286.2, 334.6, 538.6] : null });
  const c3 = [85.1, 121.2, 286.2, 334.6, 388.5, 453.3, 535.1];
  const r3 = [391.6, 460.3, 483.9, 525.7, 554.0, 582.4, 610.8, 654.0, 681.5, 705.1, 743.4];
  const t3 = tabela(c3, r3, (ri, ci) => {
    if (ri == 0) return [cabTab('Data', 1), cabTab('Tipo de Treinamento conforme<br>alínea (a) da Seção II do anexo 5-A', 1), cabTab('Duração', 1), cabTab('Nome<br>do<br>Instrutor', 1), cabTab('Habilitação<br>do<br>Instrutor', 1), cabTab('Número da CHA<br>ou documento<br>comprobatório de<br>habilitação do<br>Instrutor', 1)][ci];
    if (ri == 9) return ci == 0 ? { h: 'DURAÇÃO DO TREINAMENTO PRÁTICO<br>(mínimo de 4h)', s: `${fs(10.5)};color:#1b1b1b;padding:6.5pt 0 0 .5pt;line-height:12.6pt;width:201pt;white-space:nowrap` } : ci == 2 ? { h: 'Assinatura do(s) Instrutor(es):', s: `${fs(10.5)};color:#1b1b1b;padding:.4pt 0 0 .4pt;white-space:nowrap` } : null;
    const a = PRA_211[ri - 1];
    return [{ h: `<b>${V(dt)}</b>`, s: `${TM};${fs(10)};padding:0 1pt 0 .3pt;line-height:11.6pt;word-break:break-all` }, { h: a[0], s: `${fs(11)};color:#1b1b1b;padding:.6pt 0 0 .4pt;line-height:12.9pt;text-align:justify;overflow-wrap:anywhere` }, tNum(V(a[1]), `${fs(10)};padding:0;text-indent:2.5pt`), i2.nome, i2.hab, i2.cha][ci];
  }, { colsLinha: r => r == 9 ? [85.1, 286.2, 334.6, 535.1] : null });

  const pag1 = folha(
    cab +
    T(284.7, 97.1, '<b>ANEXO 5-E</b>') +
    T(179.1, 117.7, '<b>ATESTADO DE TREINAMENTO PARA ARRAIS-AMADOR</b>') +
    T(88.0, 147.0, 'Campo de Preenchimento do Estabelecimento de Treinamento Náutico') +
    HL(85.6, 171.0, 451.8) + VL(85.6, 171.0, 309.8) + VL(537.4, 171.0, 309.8) + HL(85.6, 480.8, 451.8) +
    W(92.9, 175.1, 440, `Atesto, para os devidos fins, que o(a) Sr.(a.) <b> ${V(d.nome)}</b><b style="${fs(11)}">,</b>`) +
    W(92.9, 189.7, 440, `CPF n${sup()} <b>${V(d.cpf)} </b>cumpriu<b> ${V(o.horas)}</b><span class="ul" style="${TM}">        </span>horas de treinamento teórico e prático em`) +
    T(229.3, 204.3, '(mínimo de seis horas)', fs(9)) +
    T(92.9, 215.1, `embarcação de esporte e/ou recreio junto à <b>${V(e.nome)} </b>`) +
    T(92.9, 229.8, `CNPJ: <b>${V(e.cnpj)}</b>`) +
    F(92.9, 244.5, 527.0, `ou tendo o(a) Sr.(a.) <b>${V(ins.nome)}</b><span class="ulf"></span>como instrutor(a).`) +
    T(223.4, 261.9, '(nome da pessoa física cadastrada na CP/DL/AG)', fs(9)) +
    F(92.9, 273.8, 527.6, `Nome <b>${V(r.nome)}</b><span class="ulf"></span>`) +
    T(135.4, 291.2, '(responsável pelo estabelecimento de treinamento náutico ou pessoa física cadastrados na CP/DL/AG)', fs(9)) +
    F(92.9, 303.1, 307.2, `Identidade n${sup()}: <b>${V(r.ident)}</b><span class="ulf"></span>`) + F(304.2, 303.1, 526.0, `<span style="${TM}"> </span>, Órgão emissor:<b>${V(r.orgao)}</b><span class="ulf"></span>`) + T(523.1, 303.1, ',') +
    F(92.9, 317.8, 276.3, `Data de emissão: <b>${V(r.emissao)}</b><span class="ulf"></span>`) + F(276.3, 317.8, 526.0, `, CPF: <b class="ulb" style="${TM}">${V(r.cpf)}</b><span class="ulf"></span>`) + T(523.1, 317.8, ',') +
    F(92.9, 332.4, 526.0, `N${sup()} da CHA/CIR <span style="${fs(9)}">(se Amador/Aquaviário)</span>: <b>${V(r.cha)}</b><span class="ulf"></span>`) +
    T(92.9, 361.9, 'Assinatura do responsável/pessoa física:') +
    HL(92.8, 389.4, 429.6) + T(522.4, 376.5, '.') +
    J(92.9, 404.4, 440.1, OBS_ETN[0]) + J(92.9, 419.0, 440.1, OBS_ETN[1]) + J(92.9, 433.7, 440.1, OBS_ETN[2]) + T(92.9, 448.3, OBS_ETN[3]) +
    FUNDO(85.1, 486.6, 455.8, 30.7, '#dcdcdc') + HL(84.8, 486.9, 456.3) + VL(85.1, 486.6, 30.7) + VL(540.9, 486.6, 30.7) +
    J(88.2, 490.1, 450.5, '<b>PLANO DE TREINAMENTO TEÓRICO – ARRAIS-AMADOR REALIZAÇÃO OBRIGATÓRIA NO AMBIENTE</b>', `${fs(11)};color:#1b1b1b`) +
    T(88.2, 503.6, '<b>NÁUTICO (MARINA, BERÇO OU ATRACADO)</b>', `${fs(11)};color:#1b1b1b`) +
    t1 +
    T(293.1, 771.3, '<b>- 5-E-1 -</b>'), 'at');

  const pag2 = folha(
    cab + t2 +
    FUNDO(85.1, 364.5, 450.0, 27.1, '#d8d8d8') + HL(84.8, 364.8, 450.5) + VL(85.1, 364.5, 27.1) + VL(535.1, 364.5, 27.1) +
    T(88.3, 365.4, '<b>PLANO DE TREINAMENTO PRÁTICO – ARRAIS-AMADOR REALIZAÇÃO OBRIGATÓRIA A BORDO EM</b>', `${fs(11)};color:#1b1b1b`) +
    T(88.3, 377.9, '<b>NAVEGAÇÃO</b>', `${fs(11)};color:#1b1b1b`) +
    t3 +
    T(305.9, 771.3, '<b>- 5-E-2 -</b>') + T(500.9, 771.3, '<b>MOD.2</b>'), 'at');

  const pag3 = folha(
    cab +
    T(85.3, 85.1, 'Campo de Preenchimento do Aluno') +
    HL(92.2, 119.2, 454.1) + VL(92.2, 119.2, 323.5) + VL(546.3, 119.2, 323.5) + HL(92.2, 442.6, 454.1) +
    J(99.6, 123.0, 441.8, 'Atesto, para os devidos fins, que cumpri o treinamento náutico para Arrais Amador, conforme', fs(11)) +
    J(99.6, 136.5, 441.9, 'plano de treinamento do presente atestado, tendo o instrutor concluído o programa e o período', fs(11)) +
    T(99.6, 149.9, 'descrito.', fs(11)) +
    W(92.7, 173.3, 445, `  Nome:  <b>${V(d.nome)}   </b><span style="${fs(8)}">(aluno)</span>`, fs(11)) +
    F(92.3, 192.8, 527.1, `   Identidade n${sup('o', 6.4)}: <b>${V(d.ident)}</b><span class="ulf"></span>, Órgão Emissor: <b>${V(d.orgao)}</b><span class="ulf"></span>`, fs(11)) +
    F(99.6, 213.5, 531.0, `Data de Emissão: <b>${V(d.dataEm)}</b><span class="ulf"></span>, CPF: <b>${V(d.cpf)}</b><span class="ulf"></span>`, fs(11)) +
    J(99.6, 234.1, 441.7, 'Declaro ainda, estar ciente de que a falsidade da presente declaração por parte do responsável', fs(11)) +
    J(99.6, 247.5, 441.7, 'pelo estabelecimento de treinamento, pelo instrutor e por mim pode implicar na sanção penal', fs(11)) +
    T(99.6, 261.0, 'prevista no Art. 299 do Código Penal, conforme transcrição abaixo:', fs(11)) +
    J(105.2, 280.6, 434.1, '<i>“Art. 299 – Omitir, em documento público ou particular, declaração que nele deveria constar, ou</i>', fs(11)) +
    J(99.6, 294.0, 440.3, '<i>nele inserir ou fazer inserir declaração falsa ou diversa da que deveria ser escrita, com o fim de</i>', fs(11)) +
    T(99.6, 307.5, '<i>prejudicar direito, criar obrigação ou alterar a verdade sobre o fato juridicamente relevante.”</i>', fs(11)) +
    J(105.2, 326.9, 434.5, '<i>“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público e reclusão de 1</i>', fs(11)) +
    T(99.6, 340.4, '<i>(um) a 3 (três) anos, se o documento é particular.”</i>', fs(11)) +
    T(99.6, 380.8, 'Assinatura do Aluno/Candidato: ', fs(11)) + HL(244.8, 392.6, 283.5) + T(528.6, 380.8, '.', fs(11)) +
    T(99.6, 394.3, '(A apresentação de informações inverídicas poderá acarretar no cancelamento da inscrição', fs(11)) +
    T(99.6, 407.7, 'sujeitando, ainda, o responsável às sanções administrativas, cíveis ou penais previstas em Lei.)', fs(11)) +
    T(85.3, 451.3, `Data de Emissão: <b>${V(o.local)}, ${V(emi ? String(+emi.d) : '')} de ${V(emi ? MESES[emi.m - 1] : '')}<span style="text-decoration:underline"> </span>de ${V(emi ? emi.a : '')}</b>.`) +
    T(201.4, 471.7, '(local)', fs(8)) + T(282.0, 478.0, '<span style="font-size:6pt">(</span>dia<span style="font-size:6pt">)</span>', fs(8)) + T(352.9, 476.9, '(mês)', fs(8)) + T(433.1, 477.5, '(ano)', fs(8)) +
    J(85.3, 499.4, 455.9, 'Obs.: 1.<span style="font-size:14.7pt"> </span>O Atestado de Treinamento de Arrais Amador possui abrangência nacional e') +
    T(127.8, 515.7, 'validade de 02 anos a partir da data de sua emissão.') +
    T(127.8, 530.4, '2.') + J(156.1, 530.4, 385.0, 'A inscrição para o exame de Arrais-Amador estará condicionada a') +
    T(127.8, 545.0, 'apresentação deste atestado.') +
    T(127.8, 559.7, '3.') + J(156.1, 559.7, 385.0, 'Para o cômputo total das aulas práticas poderão ser aceitos mais de um') +
    J(127.8, 574.3, 413.3, 'atestado de treinamento para Arrais Amador desde que o tempo de treinamento') +
    T(127.8, 589.0, 'não seja inferior a uma hora.') +
    T(127.8, 603.6, '4.') + J(156.1, 603.6, 384.7, 'Este documento deverá ser impresso frente e verso e não poderá ser alterado') +
    T(127.8, 618.3, 'ou rediagramado, devendo seguir este original.') +
    J(85.3, 632.9, 454.8, '5. Os atestados de treinamento náutico deverão ser emitidos em até 30 dias corridos a') +
    T(127.8, 647.6, 'partir da data de realização do último treinamento náutico.') +
    T(293.1, 771.3, '<b>- 5-E-3 -</b>'), 'at');
  return [pag1, pag2, pag3];
}

/* =========================================================================
   8) ATESTADO DE TREINAMENTO NÁUTICO PARA MOTONAUTA — Anexo 3-B · 3 páginas
   ========================================================================= */
export const TEO_212 = [
  ['Apresentação da moto aquática', '20 m'], ['Apresentação das regras de governo', '20 m'], ['Apresentação das regras para saída e aproximação', '5 m'],
  ['Apresentação de situações práticas de emergência', '5 m'], ['Procedimentos para o transporte de passageiros', '5 m'], ['Utilização de equipamentos de segurança', '5 m'],
];
export const PRA_212 = [
  ['Realização de manobras e técnicas de pilotagem', '15 m'], ['Limites operacionais do equipamento', '5 m'], ['Execução das regras de governo', '25 m'],
  ['Execução de saída e aproximação de praias e margens', '5 m'], ['Execução de situações práticas de emergência', '5  m'], ['Utilização de equipamentos de segurança', '5 m'],
];

function atestado212(d, o, e) {
  const ins = instrutorDe(o, e), r = e.resp;
  const dt = dataBR(o.treino), emi = partes(o.data);
  const cab = T(440.4, 35.8, '<b>NORMAM-212/DPC</b>');
  const h8 = s => ({ h: `<b>${s}</b>`, s: `${fs(8)};color:#1b1b1b;text-align:center;line-height:11.3pt;display:flex;align-items:center;justify-content:center` });
  const cols = [85.1, 131.4, 284.5, 330.1, 415.1, 465.8, 538.7];
  const PAD_T = [4.5, 4.5, 1.4, 1.4, 1.4, 6.8], PAD_P = [1.7, 2.2, 2.2, .3, 4.5, 2.2];
  const linha = (a, ri, pr) => (ci) => [
    { h: `<b>${V(dt)}</b>`, s: `${TM};${fs(10)};padding:0 0 0 .3pt;white-space:nowrap` },
    { h: `<b>${a[0]}</b>`, s: `${fs(8)};color:#1b1b1b;text-align:center;line-height:9.7pt;padding:${(pr ? PAD_P : PAD_T)[ri - 1]}pt 2pt 0` },
    { h: `<b>${V(a[1])}</b>`, s: `${TM};${fs(pr ? 9 : 10)};padding-left:.3pt` },
    { h: `<b>${V(ins.t212 || ins.nome)}</b>`, s: `${TM};${fs(10)};padding-left:.4pt;white-space:nowrap` },
    { h: `<b>${V(ins.hab)}</b>`, s: `${TM};${fs(10)};padding-left:1.5pt;white-space:nowrap` },
    { h: `<b>${V(ins.cha)}</b>`, s: `${TM};${fs(10)};padding-left:.5pt;white-space:nowrap;letter-spacing:-.15pt` },
  ][ci];
  const cabCols = ['Data', 'Tipo de Treinamento conforme anexo 3-C', 'Duração', 'Nome do Instrutor', 'Habilitação<br>do<br>Instrutor', 'Número da CHA<br>ou<br>documento comprobatório<br>de habilitação do<br>Instrutor'];
  const rT = [505.2, 576.8, 598.3, 619.8, 641.3, 662.8, 684.3, 705.8, 739.3];
  const tT = tabela(cols, rT, (ri, ci) => {
    if (ri == 0) return h8(cabCols[ci]);
    if (ri == 7) return ci == 0 ? { h: '<b>DURAÇÃO DO TREINAMENTO<br>TEÓRICO (MÍNIMO DE<br>60MIN)</b>', s: `${fs(9)};color:#1b1b1b;padding:.1pt 0 0 62.3pt;text-indent:-33.1pt;line-height:11pt;white-space:nowrap` } : ci == 2 ? { h: '<b>Assinatura do(s) Instrutor(es)</b>', s: `${fs(9)};padding:3.1pt 0 0 4.4pt;white-space:nowrap` } : null;
    return linha(TEO_212[ri - 1], ri, false)(ci);
  }, { colsLinha: r => r == 7 ? [85.1, 284.5, 330.1, 538.7] : null });
  const colsP = [83.3, 131.3, 284.4, 330.2, 415.1, 465.7, 538.7];
  const rP = [106.8, 167.1, 197.5, 214.2, 230.9, 250.8, 275.1, 291.8, 314.3];
  const tP = tabela(colsP, rP, (ri, ci) => {
    if (ri == 0) return h8(['Data', 'Tipo de Treinamento conforme<br>anexo 3-C', 'Duração', 'Nome do Instrutor', 'Habilitação<br>do<br>Instrutor', 'Número da CHA ou<br>documento<br>comprobatório<br>de habilitação do<br>Instrutor'][ci]);
    if (ri == 7) return ci == 0 ? { h: '<b>DURAÇÃO DO TREINAMENTO PRÁTICO<br>(MÍNIMO DE 60MIN)</b>', s: `${fs(9)};color:#1b1b1b;padding:.4pt 0 0 63.0pt;text-indent:-32.5pt;line-height:11pt;white-space:nowrap` } : ci == 2 ? { h: '<b>Assinatura do(s) Instrutor(es)</b>', s: `${fs(9)};padding:3.3pt 0 0 .4pt;white-space:nowrap` } : null;
    return linha(PRA_212[ri - 1], ri, true)(ci);
  }, { colsLinha: r => r == 7 ? [83.3, 284.4, 330.2, 538.7] : null });

  const pag1 = folha(
    cab +
    T(284.3, 68.7, '<b>ANEXO 3-B</b>') +
    T(164.2, 102.7, '<b>ATESTADO DE TREINAMENTO NÁUTICO PARA MOTONAUTA</b>') +
    T(88.0, 123.3, '<b>Campo de Preenchimento do Estabelecimento de Treinamento Náutico</b>') +
    HL(84.3, 140.1, 455.2) + VL(84.3, 140.1, 328.4) + VL(539.6, 140.1, 328.4) + HL(84.3, 468.5, 455.2) +
    W(91.8, 156.0, 442, `Atesto, para os devidos fins, que o(a) Sr.(a.) <b> ${V(d.nome)}</b>`) +
    W(91.8, 177.9, 442, `CPF n${sup()}  <b>${V(d.cpf)} </b> cumpriu o treinamento prático em moto aquática junto à`) +
    F(91.8, 199.9, 530.9, `<b>${V(e.nome)} </b>CNPJ<b>: ${V(e.cnpj)}</b><span class="ulf"></span>`) +
    T(220.1, 224.5, '(nome do estabelecimento de treinamento náutico)', fs(9)) +
    F(94.8, 243.7, 532.0, `ou tendo o(a) Sr.(a.) <b>${V(ins.nome)}</b><span class="ulf"></span>como instrutor(a).`) +
    T(241.0, 268.4, '(nome da pessoa física cadastrada na CP/DL/AG)', fs(9)) +
    F(91.8, 287.6, 526.4, `Nome:<b>${V(r.nome)}</b><span class="ulf"></span>`) +
    T(137.2, 312.4, '(responsável pelo estabelecimento de treinamento náutico ou pessoa física cadastrados na CP/DL/AG)', fs(9)) +
    W(91.8, 337.6, 442, `Identidade n${sup()}: <b>${V(r.ident)}</b><span class="ul" style="${TM}">          </span>Órgão emissor: <b>${V(String(r.orgao).replace(/^(\S+)\s+(\S+)$/, '$1 - $2'))}</b><span class="ul" style="${TM}">    </span>Data de emissão: <b>${V(r.emissao)}</b>`) +
    F(91.8, 354.4, 526.2, `CPF:<b>${V(r.cpf)}</b><span class="ul" style="${TM}">                   </span><span style="${TM}">      </span>N${sup()} da CHA <span style="${fs(9)}">(se Amador)</span>:<b>${V(r.cha)}</b><span class="ulf"></span>`) +
    T(91.8, 371.2, 'Assinatura do responsável/pessoa física: ') + HL(291.1, 384.0, 231.5) + T(522.6, 371.2, '.') +
    J(91.8, 393.0, 443.0, 'OBS: A apresentação de informações inverídicas poderá acarretar no cancelamento da inscrição', fs(11)) +
    J(91.8, 406.4, 443.0, 'do candidato, sujeitando, ainda, o responsável do Estabelecimento de Treinamento Náutico, o', fs(11)) +
    J(91.8, 419.9, 442.9, 'Coordenador Técnico de Ensino e o Instrutor, às sanções administrativas, cíveis ou penais', fs(11)) +
    T(91.8, 433.3, 'previstas em Lei.', fs(11)) +
    FUNDO(85.1, 475.6, 453.6, 29.6, '#d8d8d8') + HL(84.8, 475.9, 454.1) + VL(85.1, 475.6, 29.6) + VL(538.7, 475.6, 29.6) +
    T(183.8, 476.3, '<b>PLANO DE TREINAMENTO TEÓRICO – MOTONAUTA</b>', 'color:#1b1b1b') +
    T(96.2, 490.3, '<b>REALIZAÇÃO OBRIGATÓRIA NO AMBIENTE NÁUTICO (MARINA, BERÇO OU ATRACADO)</b>', 'color:#1b1b1b') +
    tT +
    T(292.5, 789.9, '<b>- 3-B-1 -</b>'), 'at');

  const pag2 = folha(
    cab +
    FUNDO(83.3, 62.0, 455.4, 44.8, '#d8d8d8') + HL(83.1, 62.3, 455.9) + VL(83.3, 62.0, 44.8) + VL(538.7, 62.0, 44.8) +
    T(184.2, 62.5, '<b>PLANO DE TREINAMENTO PRÁTICO – MOTONAUTA </b>', 'color:#1b1b1b') +
    T(175.4, 77.2, '<b>REALIZAÇÃO OBRIGATÓRIA A BORDO EM </b>', 'color:#1b1b1b') +
    T(175.4, 91.8, '<b>NAVEGAÇÃO</b>', 'color:#1b1b1b') +
    tP +
    T(85.3, 329.3, '<b>Campo de Preenchimento do Aluno</b>') +
    HL(83.9, 347.6, 455.6) + VL(83.9, 347.6, 269.4) + VL(539.5, 347.6, 269.4) + HL(83.9, 617.0, 455.6) +
    T(91.4, 351.4, 'Atesto, para os devidos fins, que cumpri o treinamento náutico para Motonauta, conforme plano de ', fs(11)) +
    T(91.4, 366.9, 'treinamento do presente atestado, tendo o instrutor concluído o programa e o período descrito.', fs(11)) +
    W(91.4, 381.4, 442, `Nome:<b>  ${V(d.nome)} </b>       (aluno) `, fs(11)) +
    W(91.4, 398.0, 442, `Identidade n${sup('o', 6.4)}:   <b>${V(d.ident)}</b><span class="ul" style="${TM}">      </span>Órgão Emissor: <b>${V(String(d.orgao).replace(/^(\S+)\s+(\S+)$/, '$1 $2'))}</b><span class="ul" style="${TM}">                      </span>`, fs(11)) +
    W(91.4, 414.8, 442, `Data de Emissão:  <b>${V(d.dataEm)}</b><span class="ul" style="${TM}">      </span><span style="${TM}">  </span>CPF: <b>${V(d.cpf)}</b><span class="ul" style="${TM}">                        </span>`, fs(11)) +
    J(91.4, 437.1, 442.4, 'Declaro, ainda, estar ciente de que a falsidade da presente declaração por parte do responsável', fs(11)) +
    J(91.4, 450.5, 443.0, 'pelo estabelecimento de treinamento, pelo instrutor e por mim pode implicar na sanção penal', fs(11)) +
    T(91.4, 464.0, 'prevista no Art. 299 do Código Penal, conforme transcrição abaixo:', fs(11)) +
    J(91.4, 483.5, 442.0, '<i>“Art. 299 – Omitir, em documento público ou particular, declaração que nele deveria constar, ou</i>', fs(11)) +
    J(91.4, 496.9, 441.9, '<i>nele inserir ou fazer inserir declaração falsa ou diversa da que deveria ser escrita, com o fim de</i>', fs(11)) +
    T(91.4, 510.4, '<i>prejudicar direito, criar obrigação ou alterar a verdade sobre o fato juridicamente relevante.”</i>', fs(11)) +
    J(91.4, 523.8, 442.6, '<b>“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público, e reclusão de 1</b>', fs(11)) +
    T(91.4, 537.3, '<b>(um) a 3 (três) anos, se o documento é particular.”</b>', fs(11)) +
    T(91.4, 564.3, 'Assinatura do Aluno/Candidato: ', fs(11)) + HL(236.7, 576.1, 228.1) + T(465.0, 564.3, '.', fs(11)) +
    J(91.4, 583.2, 442.5, '(A apresentação de informações inverídicas poderá acarretar no cancelamento da inscrição', fs(11)) +
    T(91.4, 598.6, 'sujeitando, ainda, o responsável às sanções administrativas, cíveis ou penais previstas em Lei.)', fs(11)) +
    T(78.1, 636.8, `<b>   Data de Emissão: ${V(o.local)}, ${V(emi ? String(+emi.d) : '')} de ${V(emi ? MESES[emi.m - 1] : '')} de</b><b style="${TM}"> </b><b>DE ${V(emi ? emi.a : '')}</b><b style="${TM}">.</b>`) +
    T(85.3, 669.6, '<b>Observações:</b>', fs(11)) +
    J(120.7, 685.0, 418.6, '1<b> - O Atestado de Treinamento de Motonauta possui abrangência nacional e validade de </b>', fs(11)) +
    T(85.3, 700.5, '<b>dois anos a partir da data de sua emissão.</b>', fs(11)) +
    J(120.7, 715.9, 418.6, '2<b> - A inscrição para o exame de Motonauta estará condicionada à apresentação deste </b>', fs(11)) +
    T(85.3, 731.4, '<b>atestado.</b>', fs(11)) +
    T(292.5, 789.9, '<b>- 3-B-2 -</b>'), 'at');

  const pag3 = folha(
    cab +
    T(120.7, 62.0, '3<b> - Este documento deverá ser impresso frente e verso e não poderá ser alterado ou </b>', fs(11)) +
    T(85.3, 77.5, '<b>rediagramado, devendo seguir este original.</b>', fs(11)) +
    T(119.0, 93.3, '4<b> - Os atestados de treinamento náutico deverão ser emitidos em até 30 dias corridos a </b>', fs(11)) +
    T(85.3, 108.7, '<b>partir da data de realização do último treinamento náutico.</b>', fs(11)) +
    T(292.5, 789.9, '<b>- 3-B-3 -</b>'), 'at');
  return [pag1, pag2, pag3];
}


/* =========================================================================
   FORMULÁRIOS OFICIAIS DA NORMAM-211 E NORMAM-212 (anexos em vigor)
   O texto e as linhas vêm do anexo oficial (oficiais.js); aqui só entram os
   dados do cadastro. Moto aquática usa a 1ª moto do cliente; embarcação, a
   1ª embarcação (ou a escolhida em "Moto ou embarcação").
   ========================================================================= */
const OFICIAIS_IDS = new Set([...Object.keys(OFICIAIS), ...Object.keys(ESCOLA_MODELOS)]);
function itemDe(d, tipo, o) {
  const lst = (d.frota || []).filter(f => f.tipo === tipo);
  const todos = lst.length ? lst : (d.frota || []);
  return todos[+(o.item || 0)] || todos[0] || {};
}
function valoresOficiais(d, o, e, tipo) {
  const U = v => String(v == null ? '' : v).trim().toUpperCase();
  const it = itemDe(d, tipo === 'moto' ? 'moto' : 'barco', o);
  const pr = (d.proc && d.proc[tipo]) || {};
  const dataDoc = pr.dataDocumento ? dataBR(pr.dataDocumento) : dataBR(o.data);
  const pd = partes(dataDoc) || { d: '', m: 0, a: '' };
  const localAss = U(pr.localAssinatura) || [o.local, o.uf].filter(Boolean).join(' ');
  const ends = [d.rua + (d.num ? ', ' + d.num : ''), d.compl].filter(Boolean).join(' - ');
  const v = {
    nome: d.nome, cpf: d.cpf, ident: d.ident, identTipo: d.ident ? 'RG' : '', orgao: d.orgao, dataEm: d.dataEm, nasc: d.nasc, nac: d.nac, nat: d.nat,
    cel: d.cel, tel: d.tel || d.cel, email: d.email, rua: d.rua, num: d.num, compl: d.compl, bairro: d.bairro, cidade: d.cidade, uf: d.uf, cep: d.cep,
    endereco: ends, endereco1: [d.rua, d.num].filter(Boolean).join(', '), endereco2: [d.num ? 'Nº ' + d.num : '', d.compl].filter(Boolean).join(' - '),
    enderecoCompleto: ends, cidadeUf: [d.cidade, d.uf].filter(Boolean).join('/'), chaNum: d.chaNum, chaEm: d.chaEm,
    cap: U(pr.capitania), local: localAss.split(/\s*[-,\/]\s*/)[0] || localAss, localUf: localAss, data: dataDoc, localData: [localAss, dataDoc].filter(Boolean).join(', '),
    dia: pd.d, mesNome: pd.m ? MESES[pd.m - 1] : '', ano: pd.a, ano2: String(pd.a).slice(2), obs: '',
    'e.nome': U(it.nome), 'e.insc': U(it.inscricao), 'e.comp': it.comprimento ? String(it.comprimento).replace('.', ',') + (/m/i.test(it.comprimento) ? '' : ' M') : '',
    'e.casco': U(it.casco), 'e.ano': U(it.ano), 'e.lot': U(it.lotacao), 'e.nf': U(it.notaFiscal), 'e.dataVenda': dataBR(it.dataCompra), 'e.localVenda': U(it.localCompra),
    'e.vendedor': U(it.vendedor), 'e.vendedorDoc': U(it.vendedorDoc), 'e.valor': String(it.valorCompra || '').trim(), telFixo: d.tel, 'e.tipo': U(it.tipoEmbarcacao), 'e.ativ': U(it.atividade),
    'e.class': U(it.classificacao), 'e.area': U(it.areaNavegacao), 'e.boca': U(it.boca), 'e.pontal': U(it.pontal), 'e.trip': U(it.tripulantes), 'e.pass': U(it.passageiros),
    'e.mat': U(it.materialCasco), 'e.cor': U(it.cor), 'e.contorno': U(it.contorno), 'e.arqB': U(it.arqueacaoBruta), 'e.arqL': U(it.arqueacaoLiquida),
    'e.cLocal': U(it.construcaoLocal), 'e.cInicio': dataBR(it.construcaoInicio), 'e.cFim': dataBR(it.construcaoFim), 'e.propulsao': U(it.propulsao),
    'e.resp': U(it.responsavelTecnico), 'e.crea': U(it.crea),
    'copro.nome': U(pr.coproprietarioNome), 'copro.doc': U(pr.coproprietarioDoc), 'copro.tel': U(pr.coproprietarioTelefone), 'copro.email': String(pr.coproprietarioEmail || '').toLowerCase(),
    'comp.nome': U(pr.compradorNome), 'comp.doc': U(pr.compradorDoc), 'comp.tel': U(pr.compradorTelefone), 'comp.email': String(pr.compradorEmail || '').toLowerCase(),
    'comp.rua': U(pr.compradorLogradouro), 'comp.num': U(pr.compradorNumero), 'comp.compl': U(pr.compradorComplemento), 'comp.bairro': U(pr.compradorBairro),
    'comp.cidade': U(pr.compradorCidade), 'comp.cep': U(pr.compradorCep),
    'e.compN': String(it.comprimento || '').trim().replace('.', ','),
    endRua: [d.rua, d.num].filter(Boolean).join(' '), cidadeUfSp: [d.cidade, d.uf].filter(Boolean).join(' '),
    endNo: [d.rua + (d.num ? ' , nº ' + d.num : ''), d.compl].filter(Boolean).join(' - '), rep: d.rep || U((e.empresa || {}).fantasia) || 'REI DOS MARES',
    docTipo: String(d.cpf).replace(/\D/g, '').length > 11 ? 'CNPJ' : 'CPF', localDataSp: [localAss, dataDoc].filter(Boolean).join(' '),
    endRes1: [d.rua, d.num, d.compl].filter(Boolean).join(' '), endRes2: [d.bairro ? 'BAIRRO ' + d.bairro : '', d.cidade, d.uf, d.cep ? 'CEP ' + d.cep : ''].filter(Boolean).join(' '),
    'comp.end': [U(pr.compradorLogradouro), U(pr.compradorNumero)].filter(Boolean).join(' '), 'comp.cidadeUf': U(pr.compradorCidade),
    nome1: U(pr.nomeSugerido1), nome2: U(pr.nomeSugerido2), nome3: U(pr.nomeSugerido3), outros1: U(pr.outrosServicos), outros2: U(pr.outrosServicos2),
  };
  // motores: 1º na ficha da moto/embarcação, 2º e 3º em "motores"
  const ms = [{ marca: it.motorMarca, potencia: it.motorPotencia, serie: it.motorSerie }, ...(it.motores || [])];
  [0, 1, 2, 3].forEach(i => { const m = ms[i] || {}, n = i + 1, tem = !!(m.marca || m.potencia || m.serie);
    v[`m${n}.marca`] = U(m.marca); v[`m${n}.pot`] = U(m.potencia) + (m.potencia && !/[a-z]/i.test(m.potencia) ? ' HP' : ''); v[`m${n}.serie`] = U(m.serie); v[`m${n}.potN`] = U(m.potencia).replace(/\s*HP\s*/i, '');
    v[`xM${n}s`] = tem; v[`xM${n}n`] = !tem && i > 0 && !!(ms[0].marca); });
  ['d', 'm', 'a'].forEach((p, i) => ['dataEm', 'nasc', 'chaEm', 'data', 'e.cInicio', 'e.cFim'].forEach(k => { const q = String(v[k] || '').split('/'); v[`${k}.${p}`] = q.length === 3 ? q[i] : ''; }));
  // o que foi pedido (natureza e serviço do TIE)
  const nat = U((tipo === 'moto' ? pr.naturezaBdmoto : pr.naturezaBsade) + ' ' + (pr.servicoTie || ''));
  const tem = re => re.test(nat);
  const tp = tem(/PROPRIET/), tj = tem(/JURISDI/);
  Object.assign(v, {
    xInsc: tem(/INSCRI/) && !tem(/CANCEL/), xCanc: tem(/CANCEL/), xTP: tp && !tj, xTJ: tj && !tp, xTPJ: tp && tj, xTPb: tp, xTJb: tj, xAtual: tem(/ATUALIZ|ALTERA/), xCert: tem(/CERTID/),
    xNome: !!(pr.nomeSugerido1 || tem(/NOME/)), xRenov: tem(/RENOV/), xRenovSim: tem(/RENOV/) && /SIM/.test(U(pr.tieAlteracao)), xRenovNao: tem(/RENOV/) && /N[ÃA]O/.test(U(pr.tieAlteracao)),
    x2via: tem(/2.? ?VIA|SEGUNDA/), xPerda: /PERDA/.test(U(pr.motivoSegundaVia)), xRoubo: /ROUB/.test(U(pr.motivoSegundaVia)), xExtravio: /EXTRAV/.test(U(pr.motivoSegundaVia)), xMau: /MAU|ESTADO/.test(U(pr.motivoSegundaVia)),
    xAltEmb: tem(/DADOS.*EMBARCA|ALTERA.*EMBARCA/), xAltProp: tem(/DADOS.*PROPRIET|ALTERA.*PROPRIET/), xOutros: !!pr.outrosServicos, xMotor: tem(/MOTOR/),
    xLicC: tem(/LICEN.*CONSTRU/), xLicA: tem(/LICEN.*ALTERA/), xLicR: tem(/RECLASSIF/),
    xInterior: /INTERIOR/.test(U(it.areaNavegacao)), xCosteira: /COSTEIRA/.test(U(it.areaNavegacao)), xOceanica: /OCE/.test(U(it.areaNavegacao)), xTie: true,
  });
  const sit = String(o.sit != null && o.sit !== '' ? o.sit : (d.curso.sitCha || '0')); [0, 1, 2, 3].forEach(i => { v['xSit' + i] = sit === String(i); });
  return v;
}
function oficial(id, tipo, fonte = OFICIAIS) {
  return (d, o, e) => {
    const v = valoresOficiais(d, o, e, tipo);
    return fonte[id].map(h => folha(h.replace(/\{\{(x:)?([\w.]+)(?:\|([^}]*))?\}\}/g, (m, x, k, vz) => x ? PX(!!v[k]) : `<b>${V(v[k], vz || '')}</b>`), 'oficial'));
  };
}
const daEscola = (id, tipo) => oficial(id, tipo, ESCOLA_MODELOS);

/* ---------- procuração — texto do modelo da escola (Procuração.docx) ---------- */
const PROC_REPS = [{ nome: 'SERGIO LUIZ PEREIRA', cpf: '184.836.749-04' }, { nome: 'CLAUDIA REGINA H.  PEREIRA', cpf: '242.356.952-15' }, { nome: 'MARCELO TRAGUETA', cpf: '023.145.989-03' }];
const MESES_T = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const titulo = s => String(s || '').toLowerCase().replace(/(^|[\s\-\/])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, w => w.toLowerCase());
function procuracao(d, o, e) {
  const emp = e.empresa || {}, pj = String(d.cpf).replace(/\D/g, '').length > 11;
  const reps = ((e.representantes || []).filter(r => r.ativo !== false && r.nome).map(r => ({ nome: String(r.nome).toUpperCase(), cpf: r.cpf || '' }))).concat([]);
  const lista = reps.length ? reps : PROC_REPS;
  const end = [d.rua && titulo(d.rua), d.num, d.compl && titulo(d.compl)].filter(Boolean).join(' ');
  const pd = partes(dataBR(o.data));
  const cidade = titulo(d.cidade || o.local), uf = d.uf || o.uf;
  const nomeEsc = String(emp.fantasia || 'REI DOS MARES').toUpperCase(), cnpjEsc = emp.cnpj || e.cnpj || '19.128.767/0001-29';
  const sedeEsc = [titulo(emp.cidade || 'Guaratuba'), emp.uf || 'PR'].join(' ');
  const B = t => `<b>${t}</b>`;
  const li = t => `<li>${t}</li>`;
  return [folha(`<div class="procE">
    <p class="t1">REI DOS MARES.</p>
    <p class="t2">INSTRUMENTO PARTICULAR DE PROCURAÇÃO.</p>
    <p>Pelo Presente instrumento particular de procuração ${B(V(d.nome))} ${pj ? 'Inscrita no CNPJ N°' : 'inscrito(a) no CPF N°'} ${V(d.cpf)} ${pj ? 'localizada a' : 'residente a'} ${V(end)} Bairro ${V(titulo(d.bairro))} em ${V(cidade)} – ${V(uf)} CEP: ${V(d.cep)} nomeia e constitui como seu procurador ${B(`A EMPRESA ${esc(nomeEsc)} CNPJ ${esc(cnpjEsc)}`)} Localizada em ${esc(sedeEsc)}, sendo representada por:</p>
    <p class="reps">${lista.map(r => B(`${esc(r.nome)} CPF ${esc(r.cpf)}`)).join('<br>')}</p>
    <p>Ao qual confere ${B('poderes específicos e expressos')} para o fim especial de representá-la junto a Marinha do Brasil, suas Capitanias dos Portos, Delegacias e Agências, para tratar de assuntos relacionados a processo administrativo náutico, podendo para tanto:</p>
    <ul>${li('Protocolar, requerer, acompanhar e retirar processos administrativos;')}${li('Assinar requerimentos, formulários, declarações, termos e anexos;')}${li('Apresentar defesa, recurso administrativo, impugnação e demais manifestações;')}${li('Cumprir exigências, juntar e retirar documentos;')}${li('Receber notificações e dar ciência;')}${li('Solicitar inscrição, transferência, regularização, alteração ou cancelamento de registro de embarcações, motores ou habilitações;')}${li('Solicitar restituição ou estorno de valores pagos mediante guia de recolhimento da união (GRU), quando cabível;')}${li('Praticar todos os atos necessários ao fiel cumprimento do presente mandato, limitados ao objeto do respectivo processo administrativo.')}</ul>
    <p class="rec">É expressamente vedado á OUTORGDA substabelecer, no todo ou em parte, os poderes ora conferidos, permanecendo o exercício do mandato restrito a mandatária indicada.</p>
    <p class="cal">A presente procuração vigorará ${B('até a decisão final de deferimento do processo administrativo pela Marinha do Brasil')} extinguindo-se automaticamente na data da publicação, ciência ou emissão do ato administrativo que formalize o respectivo deferimento.</p>
    <p class="cal">Declara o (a) OUTORGANTE, sob as penas da lei, que as informações prestadas são verdadeiras, assumindo responsabilidade civil e criminal por sua veracidade.</p>
    <p>${V(cidade)}, ${V(uf)}, ${pd ? `${+pd.d} ${MESES_T[pd.m - 1]} de ${pd.a}` : V(dataBR(o.data))}.</p>
    <p class="ass">${B(V(d.nome) + '.')}<br>${B(`${pj ? 'CNPJ' : 'CPF'}: ${V(d.cpf)}`)}</p>
  </div>`, 'oficial')];
}

// ---------- catálogo ----------
export const MODELOS = [
  { id: 'res', nome: 'Declaração de residência', sub: 'Anexo 2-I · NORMAM-211', fn: residencia },
  { id: 'pcha', nome: 'Declaração de extravio, furto, roubo ou dano da CHA', sub: 'Anexo 5-D · NORMAM-211', fn: perdaCHA },
  { id: 'cha3d', nome: 'Declaração de extravio, furto, roubo ou dano da CHA de Motonauta', sub: 'Anexo 3-D · NORMAM-212', fn: oficial('cha3d', 'moto') },
  { id: 'ficha', nome: 'Ficha de inscrição de amador', sub: 'Capitania dos Portos do Paraná', fn: ficha },
  { id: 'req5h', nome: 'Requerimento (Arrais, Mestre, 2ª via)', sub: 'Anexo 5-H · NORMAM-211', fn: req5H },
  { id: 'req3a', nome: 'Requerimento do motonauta', sub: 'Anexo 3-A · NORMAM-212 · 2 páginas', fn: req3A },
  { id: 'at211', nome: 'Atestado de treinamento Arrais-Amador', sub: 'Anexo 5-E · NORMAM-211 · 3 páginas', fn: atestado211 },
  { id: 'at212', nome: 'Atestado de treinamento Motonauta', sub: 'Anexo 3-B · NORMAM-212 · 3 páginas', fn: atestado212 },
  { id: 'req2a', nome: 'Requerimento de moto aquática (inscrição, transferência, TIE)', sub: 'Anexo 2-A · NORMAM-212 · modelo da escola', fn: daEscola('req2a', 'moto'), grupo: 'moto' },
  { id: 'bdmoto', nome: 'BDMOTO · Boletim de dados de moto aquática', sub: 'Anexo 2-B · NORMAM-212 · modelo da escola', fn: daEscola('bdmoto', 'moto'), grupo: 'moto' },
  { id: 'aut212', nome: 'Autorização de transferência de propriedade (jet ski)', sub: 'Anexo 2-M · modelo da escola', fn: daEscola('aut212', 'moto'), grupo: 'moto' },
  { id: 'com212', nome: 'Comunicação de transferência de propriedade (moto aquática)', sub: 'Anexo 2-E · NORMAM-212', fn: oficial('com212', 'moto'), grupo: 'moto' },
  { id: 'ptie', nome: 'Declaração de perda, roubo ou extravio do TIE (telefone e celular)', sub: 'Anexo 2-D · NORMAM-212 · modelo da escola', fn: daEscola('ptie', 'moto'), grupo: 'moto' },
  { id: 'ptiem', nome: 'Declaração de perda, roubo ou extravio do TIEM (só celular)', sub: 'Anexo 2-D · NORMAM-212 · modelo da escola', fn: perdaTIE, grupo: 'moto' },
  { id: 'res212', nome: 'Declaração de residência (moto aquática)', sub: 'Anexo 2-I · NORMAM-212 · modelo da escola', fn: daEscola('res212', 'moto'), grupo: 'moto' },
  { id: 'bsade', nome: 'BSADE · Boletim simplificado de dados de embarcação', sub: 'Anexo 2-D · NORMAM-211 · modelo da escola', fn: daEscola('bsade', 'barco'), grupo: 'barco' },
  { id: 'req2c', nome: 'Requerimento de serviços para embarcação', sub: 'Anexo 2-E · NORMAM-211 · modelo da escola', fn: daEscola('req2c', 'barco'), grupo: 'barco' },
  { id: 'constr', nome: 'Declaração de construção', sub: 'Anexo 2-F · NORMAM-211 · 2 páginas', fn: oficial('constr', 'barco'), grupo: 'barco' },
  { id: 'miuda', nome: 'Declaração de construção de embarcação miúda', sub: 'Anexo 2-J · NORMAM-211', fn: oficial('miuda', 'barco'), grupo: 'barco' },
  { id: 'perda2h', nome: 'Declaração de perda ou extravio de documento (TIE de embarcação)', sub: 'Anexo 2-H · NORMAM-211', fn: oficial('perda2h', 'barco'), grupo: 'barco' },
  { id: 'aut211', nome: 'Autorização de transferência de propriedade (embarcação)', sub: 'Anexo 2-K · NORMAM-211 · 2 páginas', fn: oficial('aut211', 'barco'), grupo: 'barco' },
  { id: 'com211', nome: 'Comunicação de transferência de propriedade (embarcação)', sub: 'Anexo 2-I · NORMAM-211', fn: oficial('com211', 'barco'), grupo: 'barco' },
  { id: 'proc', nome: 'Procuração para a Rei dos Mares', sub: 'Instrumento particular · modelo da escola', fn: procuracao, grupo: 'outros' },
];
