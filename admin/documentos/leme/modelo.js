/* =========================================================================
   Leme · Documentos Náuticos — modelo de dados do cliente
   Escola Náutica Rei dos Mares

   Um cliente (aluno, proprietário de moto aquática ou de embarcação) tem:
     pessoa, endereco, cha, cnh  → dados pessoais
     curso                       → categoria, serviço e opções da prova
     frota[]                     → motos aquáticas e embarcações
     processos                   → dados usados em transferências e serviços
   Datas sempre no formato AAAA-MM-DD.
   ========================================================================= */

export const VERSAO = 1;

export const vazio = () => ({
  id: '', alunoUid: '', criadoEm: '', atualizadoEm: '',
  pessoa: { nome: '', cpf: '', rg: '', rgOrgao: '', rgEmissao: '', nascimento: '', sexo: '', nacionalidade: 'BRASILEIRA', naturalidade: '', telefone: '', celular: '', email: '', representante: '' },
  endereco: { logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', uf: 'PR', cep: '' },
  cha: { numero: '', categoria: '', emissao: '', validade: '' },
  cnh: { numero: '', categoria: '', validade: '' },
  curso: { categoria: '', servicos: [], escola: '', req5h: [], req5hRen: [], req3a: [], conduz: true, credenciamento: '', descricao: '', situacaoCha: '0' },
  frota: [],
  processos: { moto: {}, barco: {} },
  obs: '',
  outros: {},
});

export const novoItemFrota = tipo => ({
  id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tipo,
  nome: '', inscricao: '', ano: '', comprimento: '', casco: '', lotacao: '',
  motorMarca: '', motorPotencia: '', motorSerie: '', motores: [],
  tieValidade: '', pirotecnicosValidade: '', seguroApolice: '', seguroValidade: '',
  notaFiscal: '', dataCompra: '', localCompra: '', vendedor: '', vendedorDoc: '', valorCompra: '',
  // embarcação (BSADE/BADE)
  tipoEmbarcacao: '', atividade: '', classificacao: '', boca: '', pontal: '', tripulantes: '', passageiros: '',
  materialCasco: '', cor: '', contorno: '', arqueacaoBruta: '', arqueacaoLiquida: '', combustivel: '', areaNavegacao: '',
  processoBade: '', registroTribunal: '', dataInscricao: '', situacao: '', capitaniaInscricao: '', hipoteca: '', licencaConstrucao: '', tonnage: '',
  construcaoLocal: '', construcaoInicio: '', construcaoFim: '', propulsao: '', responsavelTecnico: '', crea: '',
});

export const novoId = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- utilidades ----------
export const dig = s => String(s == null ? '' : s).replace(/\D/g, '');
export function dataISO(v) {
  if (!v) return '';
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/); if (m) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return '';
}
export const dataBR = v => { const i = dataISO(v); return i ? i.split('-').reverse().join('/') : String(v || ''); };

// junta um cliente salvo com a estrutura completa (campos novos ganham valor padrão)
export function completar(c) {
  const b = vazio(), x = c || {};
  const out = { ...b, ...x };
  ['pessoa', 'endereco', 'cha', 'cnh', 'curso'].forEach(k => { out[k] = { ...b[k], ...(x[k] || {}) }; });
  out.processos = { moto: { ...((x.processos || {}).moto || {}) }, barco: { ...((x.processos || {}).barco || {}) } };
  out.frota = (Array.isArray(x.frota) ? x.frota : []).map(f => ({ ...novoItemFrota(f.tipo === 'barco' ? 'barco' : 'moto'), ...f }));
  out.outros = { ...(x.outros || {}) };
  ['servicos', 'req5h', 'req5hRen', 'req3a'].forEach(k => { if (!Array.isArray(out.curso[k])) out.curso[k] = []; });
  return out;
}

// texto de busca do cliente
export const textoBusca = c => [c.pessoa.nome, c.pessoa.cpf, c.pessoa.celular, c.pessoa.telefone, c.pessoa.email, c.endereco.cidade, ...c.frota.map(f => f.nome + ' ' + f.inscricao)]
  .join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* =========================================================================
   Importação dos cadastros que estavam no sistema anterior da escola.
   Lê cada registro antigo e monta o cliente no formato do Leme, sem perder
   nenhuma informação (o que não tem campo próprio vai para "outros").
   ========================================================================= */
const ANT_PESSOA = {
  nome: 'pessoa.nome', cpf: 'pessoa.cpf', ident: 'pessoa.rg', orgao: 'pessoa.rgOrgao', dataEm: 'pessoa.rgEmissao', nasc: 'pessoa.nascimento',
  nac: 'pessoa.nacionalidade', nat: 'pessoa.naturalidade', tel: 'pessoa.telefone', cel: 'pessoa.celular', email: 'pessoa.email', repr: 'pessoa.representante',
  rua: 'endereco.logradouro', num: 'endereco.numero', compl: 'endereco.complemento', bairro: 'endereco.bairro', cidade: 'endereco.cidade', uf: 'endereco.uf', cep: 'endereco.cep',
  chaNum: 'cha.numero', chaCat: 'cha.categoria', chaEm: 'cha.emissao', chaVal: 'cha.validade', cnhNum: 'cnh.numero', cnhCat: 'cnh.categoria', cnhVal: 'cnh.validade',
  prEscola: 'curso.escola', prDesc: 'curso.descricao',
};
const ANT_FROTA = {
  nomeM: 'nome', nomeE: 'nome', insc: 'inscricao', ano: 'ano', comp: 'comprimento', casco: 'casco', lot: 'lotacao', marca: 'motorMarca', pot: 'motorPotencia', serie: 'motorSerie',
  tieVal: 'tieValidade', piroVal: 'pirotecnicosValidade', apol: 'seguroApolice', apolV: 'seguroValidade',
  nf: 'notaFiscal', dv: 'dataCompra', lv: 'localCompra', vend: 'vendedor', cnpjV: 'vendedorDoc', valor: 'valorCompra',
  tipo: 'tipoEmbarcacao', ativ: 'atividade', classif: 'classificacao', boca: 'boca', pontal: 'pontal', trip: 'tripulantes', pass: 'passageiros',
  matCasco: 'materialCasco', cor: 'cor', contorno: 'contorno', ab: 'arqueacaoBruta', al: 'arqueacaoLiquida', comb: 'combustivel', areaNav: 'areaNavegacao',
  bProc: 'processoBade', bReg: 'registroTribunal', dInsc: 'dataInscricao', sit: 'situacao', cpIns: 'capitaniaInscricao', bHip: 'hipoteca', lc: 'licencaConstrucao', bTon: 'tonnage',
  cLocal: 'construcaoLocal', cIni: 'construcaoInicio', cFim: 'construcaoFim', cProp: 'propulsao', cResp: 'responsavelTecnico', crea: 'crea',
};
const ANT_PROCESSO = {
  del: 'capitania', loc: 'localAssinatura', dd: 'dataDocumento',
  coNome: 'coproprietarioNome', coCpf: 'coproprietarioDoc', coTel: 'coproprietarioTelefone', coEmail: 'coproprietarioEmail',
  cNome: 'compradorNome', cCpf: 'compradorDoc', cTel: 'compradorTelefone', cEmail: 'compradorEmail', cRua: 'compradorLogradouro', cNum: 'compradorNumero',
  cCompl: 'compradorComplemento', cBairro: 'compradorBairro', cCidade: 'compradorCidade', cCep: 'compradorCep',
  nat1: 'naturezaBdmoto', natB: 'naturezaBsade', tie: 'servicoTie', tn1: 'nomeSugerido1', tn2: 'nomeSugerido2', tn3: 'nomeSugerido3',
  tAlt: 'tieAlteracao', tMot: 'motivoSegundaVia', tOut: 'outrosServicos', tObs: 'outrosServicos2', pCha: 'situacaoCha',
};
const CAMPOS_DATA = new Set(['pessoa.nascimento', 'pessoa.rgEmissao', 'cha.emissao', 'cha.validade', 'cnh.validade', 'tieValidade', 'pirotecnicosValidade', 'seguroValidade', 'dataCompra', 'dataInscricao', 'construcaoInicio', 'construcaoFim', 'dataDocumento']);
const lista = v => (Array.isArray(v) ? v : String(v == null ? '' : v).split(',')).map(s => String(s).trim()).filter(s => s !== '');
const temValor = v => v != null && String(v).trim() !== '';
const por = (obj, caminho, v) => { const p = caminho.split('.'); let o = obj; p.slice(0, -1).forEach(k => { o = o[k] = o[k] || {}; }); o[p[p.length - 1]] = v; };

export function importarAntigo(a) {
  const c = vazio();
  const p = a.p || {};
  c.id = 'c' + String(a.id || novoId()).replace(/[^\w-]/g, '');
  c.alunoUid = a.siteUid || '';
  c.criadoEm = a.criado || a.criado_em || new Date().toISOString();
  c.atualizadoEm = a.atualizado || c.criadoEm;
  const usados = new Set();
  Object.entries(p).forEach(([k, v]) => {
    if (!temValor(v)) return;
    if (ANT_PESSOA[k]) { por(c, ANT_PESSOA[k], CAMPOS_DATA.has(ANT_PESSOA[k]) ? dataISO(v) || String(v) : String(v).trim()); usados.add(k); }
  });
  // sexo e nacionalidade
  if (temValor(p.sexo)) { const s = String(p.sexo).trim(); c.pessoa.sexo = (s === '0' || /^m/i.test(s)) ? 'M' : (s === '1' || /^f/i.test(s)) ? 'F' : ''; usados.add('sexo'); }
  if (/BRASIL/i.test(c.pessoa.nacionalidade || '')) c.pessoa.nacionalidade = 'BRASILEIRA';
  if (dig(c.pessoa.cpf).length > 11 && !temValor(p.nac)) c.pessoa.nacionalidade = '';
  // curso e prova
  const fichaAnt = { 0: '0', 1: '1', 2: '3', 3: '4' }; // prova, renovação, concessão, inclusão
  if (temValor(p.prCat)) { c.curso.categoria = String(p.prCat); usados.add('prCat'); }
  if (temValor(p.prFicha)) { c.curso.servicos = lista(p.prFicha).map(i => fichaAnt[i]).filter(Boolean); usados.add('prFicha'); }
  if (temValor(p.prReq)) { c.curso.req5h = lista(p.prReq).map(i => String(+i + 1)); usados.add('prReq'); }
  if (temValor(p.prRen)) { c.curso.req5hRen = lista(p.prRen).map(i => 'ABC'[+i] || String(i)); usados.add('prRen'); }
  if (temValor(p.prMta)) { c.curso.req3a = lista(p.prMta).map(i => String(+i + 1)); usados.add('prMta'); }
  if (temValor(p.prMtaCond)) { c.curso.conduz = String(p.prMtaCond) === '0' || /sim/i.test(p.prMtaCond); usados.add('prMtaCond'); }
  if (temValor(p.prMtaAlt)) { c.curso.credenciamento = String(p.prMtaAlt); usados.add('prMtaAlt'); }
  ['prMedico', 'prMtaDoc', 'prRes'].forEach(k => usados.add(k)); // escolhas de impressão do sistema anterior
  Object.entries(p).forEach(([k, v]) => { if (!usados.has(k) && temValor(v)) c.outros['pessoa_' + k] = String(v); });

  // motos (212) e embarcações (211)
  [['212', 'moto'], ['211', 'barco']].forEach(([s, tipo]) => {
    const itens = ((a.equip || {})[s] || []).map(e => e && (e.data || e)).filter(Boolean);
    const legado = (a.s || {})[s] || {};
    const processo = {};
    const montar = dados => {
      const f = novoItemFrota(tipo); let tem = false;
      const motores = [];
      Object.entries(dados || {}).forEach(([k, v]) => {
        if (!temValor(v)) return;
        if (ANT_FROTA[k]) { f[ANT_FROTA[k]] = CAMPOS_DATA.has(ANT_FROTA[k]) ? dataISO(v) || String(v) : String(v).trim(); tem = true; }
        else if (/^[mps][123]$/.test(k)) { const i = +k[1] - 1; motores[i] = motores[i] || { marca: '', potencia: '', serie: '' }; motores[i][{ m: 'marca', p: 'potencia', s: 'serie' }[k[0]]] = String(v).trim(); tem = true; }
        else if (ANT_PROCESSO[k]) processo[ANT_PROCESSO[k]] = CAMPOS_DATA.has(ANT_PROCESSO[k]) ? dataISO(v) || String(v) : String(v);
        else if (!ANT_PESSOA[k]) f['outro_' + k] = String(v);
      });
      if (motores.length) {
        // 1º motor vai nos campos principais; 2º e 3º ficam em "motores"
        const [m1, ...resto] = motores;
        if (m1) { if (!f.motorMarca) f.motorMarca = m1.marca; if (!f.motorPotencia) f.motorPotencia = m1.potencia; if (!f.motorSerie) f.motorSerie = m1.serie; }
        f.motores = resto.map(x => x || { marca: '', potencia: '', serie: '' });
      }
      return tem ? f : null;
    };
    const novos = itens.map(montar).filter(Boolean);
    const doLegado = montar(legado);
    if (doLegado && !novos.some(f => f.nome === doLegado.nome && f.inscricao === doLegado.inscricao)) novos.unshift(doLegado);
    c.frota.push(...novos);
    c.processos[tipo] = processo;
    if (processo.situacaoCha) { c.curso.situacaoCha = processo.situacaoCha; delete processo.situacaoCha; }
  });
  return c;
}

// dados da escola/empresa vindos do sistema anterior (treinamentos e representantes)
export function importarEscola(treJson, repJson) {
  const e = {};
  try {
    const t = JSON.parse(treJson || '{}');
    if (t.responsavel && t.responsavel.nome) e.resp = { nome: t.responsavel.nome || '', ident: t.responsavel.identidade || '', orgao: t.responsavel.orgao || '', emissao: t.responsavel.emissao || '', cpf: t.responsavel.cpf || '', cha: t.responsavel.cha || '' };
    if (t.etn && t.etn.nome) { e.nome = String(t.etn.nome).toUpperCase(); if (t.etn.cnpj) e.cnpj = t.etn.cnpj; }
    if (Array.isArray(t.instrutores) && t.instrutores.length) e.instrutoresAntigos = t.instrutores;
  } catch {}
  try {
    const r = JSON.parse(repJson || '{}');
    if (r.empresa) e.empresa = r.empresa;
    if (Array.isArray(r.representantes)) e.representantes = r.representantes.map(x => ({ nome: x.nome || '', cpf: x.cpf || '', cargo: x.cargo || '', rg: x.rg || x.identidade || '', ativo: x.ativo !== false }));
  } catch {}
  return e;
}
