/* =========================================================================
   Leme · leitura e gravação no banco da escola (Firestore)
   leme_clientes/{id}  → um documento por cliente
   leme/escola         → dados da escola, responsável, instrutores, empresa
   leme/avisos         → vencimentos já avisados
   leme/estado         → controle da importação dos cadastros antigos
   ========================================================================= */
import { db, doc, getDoc, setDoc, deleteDoc, getDocs, collection, writeBatch, serverTimestamp } from '/assets/js/firebase.js';
import { completar, importarAntigo, importarEscola, novoId, dig } from './modelo.js?v=1';

const limpo = o => JSON.parse(JSON.stringify(o));

export async function carregarTudo(aviso = () => {}) {
  let estado = null;
  try { const e = await getDoc(doc(db, 'leme', 'estado')); estado = e.exists() ? e.data() : null; } catch (e) { throw e; }
  if (!estado || !estado.importadoEm) { aviso('Trazendo os cadastros da escola para o Leme…'); await importarDoSistemaAnterior(); }
  const [cs, esc, av] = await Promise.all([getDocs(collection(db, 'leme_clientes')), getDoc(doc(db, 'leme', 'escola')), getDoc(doc(db, 'leme', 'avisos'))]);
  const clientes = cs.docs.map(d => completar({ ...d.data(), id: d.id }));
  const escola = esc.exists() ? (() => { try { return JSON.parse(esc.data().json || '{}'); } catch { return {}; } })() : {};
  const avisos = av.exists() ? Object.fromEntries(Object.entries(av.data()).filter(([k, v]) => k !== 'atualizadoEm' && v)) : {};
  return { clientes, escola, avisos };
}

// Uma única vez: copia os cadastros do sistema anterior para o formato do Leme.
async function importarDoSistemaAnterior() {
  let antigos = [], kv = {}, decl = null;
  try {
    const [cs, k, d] = await Promise.all([
      getDocs(collection(db, 'sidmar_clientes')),
      getDoc(doc(db, 'sidmar', 'kv')).catch(() => null),
      getDoc(doc(db, 'sidmar', 'declaracoes')).catch(() => null),
    ]);
    antigos = cs.docs.map(x => { try { return JSON.parse(x.data().json); } catch { return null; } }).filter(Boolean);
    kv = k && k.exists() ? k.data() : {};
    decl = d && d.exists() ? d.data().json : null;
  } catch (e) { console.warn('Sem acesso aos cadastros anteriores:', e.code || e.message); }
  const clientes = antigos.map(importarAntigo);
  for (let i = 0; i < clientes.length; i += 300) {
    const b = writeBatch(db);
    clientes.slice(i, i + 300).forEach(c => b.set(doc(db, 'leme_clientes', c.id), limpo(c)));
    await b.commit();
  }
  let escola = {};
  try { escola = decl ? JSON.parse(decl) : {}; } catch {}
  const doAnterior = importarEscola(kv.sidmar_treinamentos_v1, kv.sidmar_empresa_representantes_v2);
  if (!escola.resp && doAnterior.resp) escola.resp = doAnterior.resp;
  if (doAnterior.empresa) escola.empresa = doAnterior.empresa;
  if (doAnterior.representantes) escola.representantes = doAnterior.representantes;
  if (Object.keys(escola).length) await setDoc(doc(db, 'leme', 'escola'), { json: JSON.stringify(escola), atualizadoEm: serverTimestamp() }, { merge: true });
  await setDoc(doc(db, 'leme', 'estado'), { importadoEm: new Date().toISOString(), importados: clientes.length }, { merge: true });
}

export async function salvarCliente(c) { await setDoc(doc(db, 'leme_clientes', c.id), limpo(c)); }
export async function excluirCliente(id) { await deleteDoc(doc(db, 'leme_clientes', id)); }
export async function salvarEscola(e) { await setDoc(doc(db, 'leme', 'escola'), { json: JSON.stringify(e), atualizadoEm: serverTimestamp() }, { merge: true }); }
export async function salvarAviso(chave, valor) { await setDoc(doc(db, 'leme', 'avisos'), { [chave]: valor || null, atualizadoEm: serverTimestamp() }, { merge: true }); }

// Todo aluno que se cadastrou no site também aparece como cliente (sem duplicar).
// Devolve os clientes novos ou alterados, que precisam ser gravados.
export async function sincronizarAlunos(clientes) {
  const us = await getDocs(collection(db, 'usuarios'));
  const porUid = new Map(clientes.filter(c => c.alunoUid).map(c => [c.alunoUid, c]));
  const porEmail = new Map(clientes.filter(c => c.pessoa.email).map(c => [c.pessoa.email.toLowerCase(), c]));
  const porTel = new Map(clientes.flatMap(c => [dig(c.pessoa.celular), dig(c.pessoa.telefone)].filter(t => t.length >= 10).map(t => [t, c])));
  const mudados = [], agora = new Date().toISOString();
  us.docs.forEach(d => {
    const u = d.data(), em = String(u.email || '').toLowerCase();
    if (!u.nome || em.endsWith('@reidosmares.com.br')) return;
    const c = porUid.get(d.id) || (em && porEmail.get(em)) || (dig(u.telefone).length >= 10 && porTel.get(dig(u.telefone)));
    if (c) {
      let alterou = false;
      if (c.alunoUid !== d.id) { c.alunoUid = d.id; alterou = true; }
      if (!c.pessoa.email && u.email) { c.pessoa.email = u.email; alterou = true; }
      if (!c.pessoa.celular && !c.pessoa.telefone && u.telefone) { c.pessoa.celular = u.telefone; alterou = true; }
      if (alterou) { c.atualizadoEm = agora; mudados.push(c); }
      return;
    }
    const n = completar({ id: 'a' + d.id, alunoUid: d.id, criadoEm: agora, atualizadoEm: agora, pessoa: { nome: String(u.nome).toUpperCase(), email: u.email || '', celular: u.telefone || '' } });
    clientes.push(n); mudados.push(n);
  });
  return mudados;
}

export { novoId };
