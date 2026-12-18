/* =========================================================================
   Leme · leitor de documentos
   Lê RG/CNH, comprovante de residência, CHA, nota fiscal e TIE no próprio
   navegador (foto ou PDF) e sugere os campos do cadastro do cliente.
   Nenhum arquivo é enviado ou guardado: a imagem é lida e descartada.
   ========================================================================= */
const TESSERACT = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.min.mjs';
const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs';

export const TIPOS = { auto: 'Detectar sozinho', ident: 'RG ou CNH', endereco: 'Comprovante de residência', cha: 'CHA (habilitação náutica)', nf: 'Nota fiscal', tie: 'TIE (título de inscrição)' };

// campo lido → onde fica no cadastro do Leme (f: = item da frota)
export const DESTINO = {
  nome: ['pessoa.nome', 'Nome completo'], ident: ['pessoa.rg', 'RG'], orgao: ['pessoa.rgOrgao', 'Órgão emissor'], dataEm: ['pessoa.rgEmissao', 'Emissão do RG'],
  cpf: ['pessoa.cpf', 'CPF'], nasc: ['pessoa.nascimento', 'Nascimento'], nac: ['pessoa.nacionalidade', 'Nacionalidade'], nat: ['pessoa.naturalidade', 'Naturalidade'],
  rua: ['endereco.logradouro', 'Rua / avenida'], num: ['endereco.numero', 'Número'], compl: ['endereco.complemento', 'Complemento'], bairro: ['endereco.bairro', 'Bairro'],
  cidade: ['endereco.cidade', 'Cidade'], uf: ['endereco.uf', 'UF'], cep: ['endereco.cep', 'CEP'],
  cnhNum: ['cnh.numero', 'CNH nº de registro'], cnhCat: ['cnh.categoria', 'Categoria da CNH'], cnhVal: ['cnh.validade', 'Validade da CNH'],
  chaNum: ['cha.numero', 'CHA nº'], chaCat: ['cha.categoria', 'Categoria da CHA'], chaEm: ['cha.emissao', 'CHA emitida em'],
  nf: ['f:notaFiscal', 'Nota fiscal nº'], dv: ['f:dataCompra', 'Data da compra'], vend: ['f:vendedor', 'Vendedor'], cnpjV: ['f:vendedorDoc', 'CPF/CNPJ do vendedor'],
  lv: ['f:localCompra', 'Local da compra'], valor: ['f:valorCompra', 'Valor'], casco: ['f:casco', 'Nº do casco/chassi'], serie: ['f:motorSerie', 'Nº de série do motor'],
  marca: ['f:motorMarca', 'Marca do motor'], pot: ['f:motorPotencia', 'Potência (HP)'], ano: ['f:ano', 'Ano de construção'], insc: ['f:inscricao', 'Nº de inscrição'],
  nomeE: ['f:nome', 'Nome da embarcação/moto'], comp: ['f:comprimento', 'Comprimento (m)'], tipo: ['f:tipoEmbarcacao', 'Tipo'], matCasco: ['f:materialCasco', 'Material do casco'], cor: ['f:cor', 'Cor'],
};

let worker = null;

// ---------- utilidades de texto ----------

// ---------- utilidades de texto ----------
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const U = s => semAcento(String(s || '')).toUpperCase();
const dig = s => String(s || '').replace(/\D/g, '');
const titulo = s => String(s || '').toLowerCase().replace(/(^|\s|-)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(Da|De|Do|Das|Dos|E)\b/g, m => m.toLowerCase());
const iso = d => { const m = String(d).match(/(\d{2})[\/.\-](\d{2})[\/.\-](\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };

function cpfValido(c) {
  c = dig(c); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +c[9] && dv(10) === +c[10];
}
const fmtCpf = c => { c = dig(c); return `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9)}`; };
const fmtCep = c => { c = dig(c); return `${c.slice(0, 5)}-${c.slice(5)}`; };

function linhas(t) { return t.split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean); }
// valor na mesma linha do rótulo ou na linha seguinte
function aposRotulo(ls, rx, filtro = () => true) {
  for (let i = 0; i < ls.length; i++) {
    const u = U(ls[i]); const m = u.match(rx);
    if (!m) continue;
    const resto = ls[i].slice(m.index + m[0].length).replace(/^[\s:.\-–]+/, '').trim();
    if (resto && filtro(resto)) return resto;
    for (let j = i + 1; j < Math.min(ls.length, i + 3); j++) if (filtro(ls[j])) return ls[j];
  }
  return '';
}
function datas(t) { return [...t.matchAll(/\b(\d{2})[\/.\-](\d{2})[\/.\-](\d{4})\b/g)].map(m => ({ txt: m[0], i: m.index, ano: +m[3], mes: +m[2], dia: +m[1] })).filter(d => d.mes >= 1 && d.mes <= 12 && d.dia >= 1 && d.dia <= 31); }
function dataPerto(t, rx) {
  const u = U(t); const ds = datas(t); let melhor = null, dist = 1e9;
  for (const m of u.matchAll(new RegExp(rx.source, 'g'))) for (const d of ds) { const x = d.i - m.index; if (x >= -10 && x < dist && x < 120) { dist = x; melhor = d; } }
  return melhor ? melhor.txt : '';
}
const ehNome = s => /^[A-ZÀ-Ü' ]{5,}$/.test(U(s).trim()) && U(s).trim().split(' ').length >= 2 && !/(NOME|FILIACAO|REPUBLICA|BRASIL|CARTEIRA|NACIONAL|HABILITACAO|IDENTIDADE|REGISTRO|SECRETARIA|VALIDA|ASSINATURA|PERMISSAO|DOCUMENTO)/.test(U(s));

// ---------- detecção do tipo ----------
function detectar(t) {
  const u = U(t);
  if (/HABILITACAO DE AMADOR|ARRAIS[- ]AMADOR|MOTONAUTA|MESTRE[- ]AMADOR|CAPITAO[- ]AMADOR|\bCHA\b/.test(u) && /MARINHA|AMADOR|DPC/.test(u)) return 'cha';
  if (/TITULO DE INSCRICAO|\bTIE\b|TITULO DE INSCRICAO DE EMBARCACAO/.test(u)) return 'tie';
  if (/DANFE|NOTA FISCAL|NF-E|DOCUMENTO AUXILIAR/.test(u)) return 'nf';
  if (/CARTEIRA NACIONAL DE HABILITACAO|PERMISSAO PARA DIRIGIR|REGISTRO GERAL|CARTEIRA DE IDENTIDADE|DETRAN|SECRETARIA DE (ESTADO DA )?SEGURANCA|DOC\. IDENTIDADE/.test(u)) return 'ident';
  if (/\bCEP\b|\d{5}-\d{3}/.test(u) && /FATURA|CONTA|VENCIMENTO|ENERGIA|AGUA|SANEAMENTO|COPEL|SANEPAR|CELESC|TELEFON|INTERNET|CONSUMO|LEITURA|ENDERECO/.test(u)) return 'endereco';
  if (/\d{5}-\d{3}/.test(u)) return 'endereco';
  return 'ident';
}

// ---------- extratores ----------
function extrairIdent(t) {
  const ls = linhas(t), u = U(t), c = {};
  const cpfs = [...t.matchAll(/\b\d{3}[.\s]?\d{3}[.\s]?\d{3}[\s.\-–]?\d{2}\b/g)].map(m => m[0]).filter(cpfValido);
  if (cpfs[0]) c.cpf = fmtCpf(cpfs[0]);
  const nome = aposRotulo(ls, /\bNOME( E SOBRENOME)?\b(?! SOCIAL)/, ehNome) || ls.find(ehNome);
  if (nome) c.nome = U(nome).replace(/[^A-Z' ]/g, '').replace(/\s+/g, ' ').trim();
  // CNH: "DOC. IDENTIDADE / ORG. EMISSOR / UF" -> "123456789 SSP PR"
  const doc = aposRotulo(ls, /DOC\.?\s*IDENTIDADE|IDENTIDADE\s*\/?\s*ORG/, s => /\d{5,}/.test(s));
  const rx = /(\d[\d.\-xX]{4,14}\d|\d{5,})\s*[-\/]?\s*(SSP|SESP|PC|IIRGD|SDS|SJS|IFP|DETRAN|SEJUSP|DGPC|SSPDS|POLITEC|IGP|SPTC|SECC|SSPPR|SSPSC)\s*[-\/]?\s*([A-Z]{2})?/;
  const m1 = U(doc || '').match(rx) || u.match(rx);
  if (m1) { c.ident = m1[1].replace(/[^\dX]/gi, ''); c.orgao = (m1[2].replace(/^SSP(PR|SC)$/, 'SSP') + ' ' + (m1[3] || (m1[2].match(/^SSP(PR|SC)$/) || [])[1] || '')).trim(); }
  if (!c.ident) { const rg = aposRotulo(ls, /REGISTRO GERAL|\bRG\b|IDENTIDADE N/, s => /\d{5,}/.test(s)); const m = rg.match(/\d[\d.\-xX]{4,14}/); if (m) c.ident = m[0].replace(/[^\dX]/gi, ''); }
  if (!c.orgao) { const m = u.match(/\b(SSP|SESP|IIRGD|SDS|SJS|IFP|SEJUSP|DGPC|POLITEC|IGP|SPTC)\s*[-\/]?\s*([A-Z]{2})\b/); if (m) c.orgao = m[1] + ' ' + m[2]; }
  const nasc = dataPerto(t, /NASC/); if (nasc) c.nasc = iso(nasc);
  const exp = dataPerto(t, /EXPEDI|EMISS|DATA DE EMISSAO/); if (exp) c.dataEm = iso(exp);
  if (!c.nasc) { const ds = datas(t).filter(d => d.ano > 1920 && d.ano <= new Date().getFullYear() - 16).sort((a, b) => a.ano - b.ano); if (ds[0]) c.nasc = iso(ds[0].txt); }
  const nat = aposRotulo(ls, /NATURALIDADE|LOCAL DE NASCIMENTO|LOCAL E DATA DE NASC/, s => /[A-Za-zÀ-ü]{3,}/.test(s));
  if (nat) { const m = U(nat).match(/([A-Z' ]{3,}?)\s*[-\/,]\s*([A-Z]{2})\b/); c.nat = m ? `${titulo(m[1].trim())}/${m[2]}` : titulo(U(nat).replace(/\d.*$/, '').trim()); }
  if (/BRASILEIR/.test(u)) c.nac = 'BRASILEIRA';
  // dados da própria CNH (registro, categoria e validade)
  if (/HABILITACAO|PERMISSAO PARA DIRIGIR|DETRAN/.test(u)) {
    const reg = aposRotulo(ls, /N[º°O]?\.?\s*REGISTRO|REGISTRO\b/, s => /\d{9,11}/.test(s));
    const mr = (reg || '').match(/\b\d{9,11}\b/) || u.match(/\b0\d{10}\b/);
    if (mr) c.cnhNum = mr[0];
    const cat = aposRotulo(ls, /CAT\.?\s*HAB|CATEGORIA/, s => /\b(ACC|AB|AC|AD|AE|A|B|C|D|E)\b/.test(U(s)));
    const mc = U(cat || '').match(/\b(ACC|AB|AC|AD|AE|A|B|C|D|E)\b/); if (mc) c.cnhCat = mc[1];
    const val = dataPerto(t, /VALIDADE/); if (val) c.cnhVal = iso(val);
  }
  return c;
}

async function extrairEndereco(t) {
  const ls = linhas(t), u = U(t), c = {};
  const cep = (t.match(/\b\d{5}-?\d{3}\b/) || [])[0];
  if (cep) c.cep = fmtCep(cep);
  const lr = ls.find(l => /^(RUA|R\.|AV\.?|AVENIDA|TRAVESSA|TV\.|ALAMEDA|AL\.|ESTRADA|EST\.|RODOVIA|ROD\.|PRACA|SERVIDAO|LOTEAMENTO|VIA)\b/.test(U(l)) || /\b(RUA|AVENIDA|AV\.)\s+[A-Z]/.test(U(l)));
  if (lr) {
    const m = lr.match(/^(.*?)(?:,|\s+N[º°o.]?\s*|\s+)(\d{1,6}|S\/?N)\b\s*[,\-–]?\s*(.*)$/i);
    if (m) { c.rua = titulo(m[1].replace(/,$/, '').trim()); c.num = m[2].toUpperCase(); if (m[3] && !/\d{5}-?\d{3}/.test(m[3])) c.compl = m[3].replace(/^[-–,\s]+/, '').slice(0, 40); }
    else c.rua = titulo(lr);
  }
  const bairro = aposRotulo(ls, /\bBAIRRO\b/, s => /[A-Za-z]{3,}/.test(s)); if (bairro) c.bairro = titulo(bairro.replace(/CEP.*$/i, '').trim());
  const mc = u.match(/([A-Z' ]{3,})\s*[-\/]\s*(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)\b/);
  if (mc) { c.cidade = titulo(mc[1].trim().split(' ').slice(-4).join(' ')); c.uf = mc[2]; }
  // CEP -> endereço oficial (ViaCEP), completa o que faltou
  if (c.cep) {
    try {
      const r = await (await fetch(`https://viacep.com.br/ws/${dig(c.cep)}/json/`)).json();
      if (!r.erro) { if (r.logradouro && !c.rua) c.rua = r.logradouro; if (r.bairro && !c.bairro) c.bairro = r.bairro; if (r.localidade) c.cidade = r.localidade; if (r.uf) c.uf = r.uf; }
    } catch {}
  }
  const cpfs = [...t.matchAll(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g)].map(m => m[0]).filter(cpfValido);
  if (cpfs[0]) c.cpf = fmtCpf(cpfs[0]);
  return c;
}

function extrairCha(t) {
  const ls = linhas(t), u = U(t), c = {};
  const cat = u.match(/\b(ARRAIS[- ]AMADOR|MOTONAUTA|MESTRE[- ]AMADOR|CAPITAO[- ]AMADOR|VELEIRO)\b/g);
  if (cat) c.chaCat = [...new Set(cat.map(x => x.replace('-', ' ').replace('CAPITAO', 'CAPITÃO')))].join(' / ');
  const num = aposRotulo(ls, /\bN[º°O]?\.?\s*(DA\s*)?(CHA|INSCRICAO|REGISTRO)|NUMERO/, s => /\d{5,}/.test(s));
  const m = (num || t).match(/\b([A-Z]{0,4}[\s\-]?\d{6,14})\b/); if (m) c.chaNum = m[1].replace(/\s/g, '');
  const em = dataPerto(t, /EMISS|EXPEDI|EMITIDA/); if (em) c.chaEm = iso(em);
  Object.assign(c, Object.fromEntries(Object.entries(extrairIdent(t)).filter(([k]) => ['nome', 'cpf', 'nasc'].includes(k))));
  return c;
}

function extrairNf(t) {
  const ls = linhas(t), u = U(t), c = {};
  const n = u.match(/NF-?E\s*N?[º°O]?\.?\s*([\d.]{1,13})|\bN[º°O]\.?\s*([\d.]{1,13})/); if (n) { const v = (n[1] || n[2]).replace(/\D/g, '').replace(/^0+/, ''); if (v) c.nf = v; }
  const cnpj = (t.match(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/) || [])[0]; if (cnpj) c.cnpjV = cnpj;
  const em = dataPerto(t, /EMISS/) || (datas(t)[0] || {}).txt; if (em) c.dv = iso(em);
  const vend = aposRotulo(ls, /RAZAO SOCIAL|EMITENTE|NOME\s*\/\s*RAZAO/, s => /[A-Za-z]{3,}/.test(s) && !/CNPJ|CPF/i.test(s)) || ls[0];
  if (vend) c.vend = vend.replace(/\s{2,}.*/, '').slice(0, 60);
  const casco = u.match(/(?:CASCO|CHASSI|HIN|N[º°O]?\s*DE\s*SERIE\s*DO\s*CASCO)\s*[:.\-N°º]*\s*([A-Z0-9][A-Z0-9\-]{6,20})/); if (casco) c.casco = casco[1];
  const serie = u.match(/(?:SERIE|S\/N|N[º°O]?\s*DO\s*MOTOR|MOTOR\s*N[º°O]?)\s*[:.\-N°º]*\s*([A-Z0-9][A-Z0-9\-]{4,20})/); if (serie) c.serie = serie[1];
  const marca = u.match(/\b(YAMAHA|SEA[- ]?DOO|KAWASAKI|MERCURY|MERCRUISER|SUZUKI|HONDA|EVINRUDE|JOHNSON|VOLVO PENTA|VOLVO|TOHATSU|BRP)\b/); if (marca) c.marca = marca[1];
  const pot = u.match(/\b(\d{2,4})\s*(HP|CV)\b/); if (pot) c.pot = pot[1];
  const ano = u.match(/ANO\s*(?:DE\s*)?(?:FAB(?:RICACAO)?|MOD(?:ELO)?|CONSTRUCAO)?\D{0,6}((?:19|20)\d{2})/); if (ano) c.ano = ano[1];
  const val = u.match(/VALOR TOTAL DA NOTA\D{0,12}([\d.]+,\d{2})/) || u.match(/VALOR TOTAL\D{0,12}([\d.]+,\d{2})/); if (val) c.valor = 'R$ ' + val[1];
  const mun = aposRotulo(ls, /MUNICIPIO/, s => /[A-Za-z]{3,}/.test(s)); if (mun) c.lv = titulo(mun.slice(0, 40));
  // comprador (cliente): primeiro CPF válido
  const cpfs = [...t.matchAll(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g)].map(m => m[0]).filter(cpfValido); if (cpfs[0]) c.cpf = fmtCpf(cpfs[0]);
  return c;
}

function extrairTie(t) {
  const ls = linhas(t), u = U(t), c = {};
  const insc = aposRotulo(ls, /INSCRICAO/, s => /\d{6,}/.test(s)); const m = (insc || '').match(/\d[\d.\-\/]{6,}/); if (m) c.insc = m[0];
  const nome = aposRotulo(ls, /NOME DA (EMBARCACAO|MOTO)/, s => /[A-Za-z]{2,}/.test(s)); if (nome) c.nomeE = nome.toUpperCase();
  const comp = u.match(/COMPRIMENTO\D{0,15}(\d{1,2}[.,]\d{1,2})/); if (comp) c.comp = comp[1].replace('.', ',');
  const ano = u.match(/ANO\s*(?:DE\s*)?CONSTRUCAO\D{0,6}((?:19|20)\d{2})/); if (ano) c.ano = ano[1];
  const casco = u.match(/(?:CASCO|CHASSI)\D{0,10}([A-Z0-9][A-Z0-9\-]{6,20})/); if (casco) c.casco = casco[1];
  const mat = u.match(/\b(FIBRA DE VIDRO|FIBRA|ALUMINIO|MADEIRA|ACO|PLASTICO|POLIETILENO)\b/); if (mat) c.matCasco = titulo(mat[1]);
  const tipo = u.match(/\b(LANCHA|BOTE|VELEIRO|IATE|MOTO AQUATICA|JET[- ]?SKI|CANOA|BARCO)\b/); if (tipo) c.tipo = titulo(tipo[1]);
  const pot = u.match(/\b(\d{2,4})\s*(HP|CV)\b/); if (pot) c.pot = pot[1];
  Object.assign(c, Object.fromEntries(Object.entries(extrairIdent(t)).filter(([k]) => ['nome', 'cpf'].includes(k))));
  return c;
}

// ---------- leitura do arquivo (PDF com texto, PDF escaneado ou foto) ----------
function carregarScript(src) {
  return new Promise((ok, falha) => { if ([...document.scripts].some(s => s.src === src)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = falha; document.head.appendChild(s); });
}
async function obterWorker(progresso) {
  if (worker) return worker;
  progresso('Preparando a leitura (só na primeira vez)…');
  await carregarScript(TESSERACT);
  worker = await window.Tesseract.createWorker('por', 1, { logger: m => { if (m.status === 'recognizing text') progresso(`Lendo… ${Math.round(m.progress * 100)}%`); } });
  return worker;
}
function prepararImagem(fonte) {
  // reduz, deixa em tons de cinza e aumenta o contraste: melhora a leitura
  const max = 2200, w0 = fonte.width, h0 = fonte.height, k = Math.min(1, max / Math.max(w0, h0));
  const cv = document.createElement('canvas'); cv.width = Math.round(w0 * k); cv.height = Math.round(h0 * k);
  const cx = cv.getContext('2d'); cx.drawImage(fonte, 0, 0, cv.width, cv.height);
  const img = cx.getImageData(0, 0, cv.width, cv.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) { let g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; g = Math.max(0, Math.min(255, (g - 128) * 1.35 + 128)); d[i] = d[i + 1] = d[i + 2] = g; }
  cx.putImageData(img, 0, 0); return cv;
}
async function ocr(canvas, progresso) { const w = await obterWorker(progresso); const { data } = await w.recognize(canvas); return data.text || ''; }

async function lerArquivo(arq, progresso) {
  if (arq.type === 'application/pdf' || /\.pdf$/i.test(arq.name)) {
    progresso('Abrindo PDF…');
    const pdfjs = await import(PDFJS); pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await arq.arrayBuffer()) }).promise;
    let texto = '';
    for (let p = 1; p <= Math.min(pdf.numPages, 3); p++) {
      const pg = await pdf.getPage(p); const tc = await pg.getTextContent();
      // remonta linhas pela posição vertical
      const porY = new Map(); tc.items.forEach(it => { const y = Math.round(it.transform[5]); porY.set(y, (porY.get(y) || '') + ' ' + it.str); });
      texto += [...porY.entries()].sort((a, b) => b[0] - a[0]).map(e => e[1].trim()).join('\n') + '\n';
    }
    if (texto.replace(/\s/g, '').length > 40) return texto;
    // PDF escaneado: transforma a página em imagem e lê
    let t2 = '';
    for (let p = 1; p <= Math.min(pdf.numPages, 2); p++) {
      const pg = await pdf.getPage(p); const vp = pg.getViewport({ scale: 2 });
      const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
      await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      t2 += await ocr(prepararImagem(cv), progresso) + '\n';
    }
    return t2;
  }
  progresso('Abrindo imagem…');
  const bmp = await createImageBitmap(arq);
  const t = await ocr(prepararImagem(bmp), progresso); bmp.close?.(); return t;
}

async function extrair(tipo, texto) {
  if (tipo === 'endereco') return extrairEndereco(texto);
  if (tipo === 'cha') return extrairCha(texto);
  if (tipo === 'nf') return extrairNf(texto);
  if (tipo === 'tie') return extrairTie(texto);
  return extrairIdent(texto);
}


/** Lê um arquivo e devolve { tipo, campos } com as chaves de DESTINO. */
export async function lerDocumento(arquivo, tipoEscolhido = 'auto', progresso = () => {}) {
  const texto = await lerArquivo(arquivo, progresso);
  if (!texto || texto.replace(/\s/g, '').length < 15) throw new Error('Não deu para ler o texto. Tente uma foto mais nítida e reta.');
  const tipo = tipoEscolhido === 'auto' ? detectar(texto) : tipoEscolhido;
  const campos = await extrair(tipo, texto);
  return { tipo, campos };
}

// exportado para testes automáticos
export const _testes = { detectar, extrairIdent, extrairEndereco, extrairCha, extrairNf, extrairTie, cpfValido };
