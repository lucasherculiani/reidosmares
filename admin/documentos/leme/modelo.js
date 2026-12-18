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
