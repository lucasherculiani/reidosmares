/* =========================================================================
   Leme · leitura e gravação no banco da escola (Firestore)
   leme_clientes/{id}  → um documento por cliente
   leme/escola         → dados da escola, responsável, instrutores, empresa
   leme/avisos         → vencimentos já avisados
   ========================================================================= */
import { db, doc, getDoc, setDoc, deleteDoc, getDocs, collection, serverTimestamp } from '/assets/js/firebase.js';
import { completar, novoId, dig } from './modelo.js?v=2';

const limpo = o => JSON.parse(JSON.stringify(o));

export async function carregarTudo(aviso = () => {}) {
  const [cs, esc, av] = await Promise.all([getDocs(collection(db, 'leme_clientes')), getDoc(doc(db, 'leme', 'escola')), getDoc(doc(db, 'leme', 'avisos'))]);
  const clientes = cs.docs.map(d => completar({ ...d.data(), id: d.id }));
  const escola = esc.exists() ? (() => { try { return JSON.parse(esc.data().json || '{}'); } catch { return {}; } })() : {};
  const avisos = av.exists() ? Object.fromEntries(Object.entries(av.data()).filter(([k, v]) => k !== 'atualizadoEm' && v)) : {};
  return { clientes, escola, avisos };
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
