// =========================================================
// Configuração única do Firebase (não duplicar em outro lugar).
// A chave "apiKey" de app web é pública por natureza: quem
// protege os dados são as regras do Firestore (firestore.rules).
// =========================================================
import { initializeApp, deleteApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, updateProfile, setPersistence, browserLocalPersistence,
  updatePassword, reauthenticateWithCredential, EmailAuthProvider, initializeAuth, inMemoryPersistence
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, getDocs,
  query, where, serverTimestamp, Timestamp, writeBatch, limit, orderBy
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

export const firebaseConfig = {
  apiKey: 'AIzaSyD8METjOd7iyJKzvz59Q6QCRDKxs642utM',
  authDomain: 'reidosmares.firebaseapp.com',
  projectId: 'reidosmares',
  storageBucket: 'reidosmares.firebasestorage.app',
  messagingSenderId: '858132722205',
  appId: '1:858132722205:web:74cbfb1a1a200d190b8cf4',
};

export const configurado = firebaseConfig.apiKey !== 'PREENCHER';

export const app = configurado ? initializeApp(firebaseConfig) : null;
export const auth = configurado ? getAuth(app) : null;
export const db = configurado ? getFirestore(app) : null;
if (auth) setPersistence(auth, browserLocalPersistence).catch(() => {});

export {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail,
  signOut, updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider, doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, getDocs, query,
  where, serverTimestamp, Timestamp, writeBatch, limit, orderBy
};

// Cadastro de aluno feito pelo painel: usa uma instância separada do Firebase,
// assim o administrador continua logado. O próprio aluno novo grava o perfil
// (premium: false), como manda a regra; o Premium é liberado depois pelo admin.
export async function criarContaAluno({ nome, telefone, email, senha }) {
  const app2 = initializeApp(firebaseConfig, 'cadastro-' + Date.now());
  try {
    const auth2 = initializeAuth(app2, { persistence: inMemoryPersistence });
    const cred = await createUserWithEmailAndPassword(auth2, email, senha);
    await updateProfile(cred.user, { displayName: nome });
    await setDoc(doc(getFirestore(app2), 'usuarios', cred.user.uid), { nome, telefone, email, premium: false, criadoEm: serverTimestamp() });
    await signOut(auth2);
    return cred.user.uid;
  } finally {
    deleteApp(app2).catch(() => {});
  }
}

// Login do painel por usuário (ex.: "sergio"). Por baixo, o Firebase usa um e-mail interno.
export const DOMINIO_LOGIN = 'reidosmares.com.br';
export const USUARIOS_PAINEL = ['sergio', 'claudia', 'lucas', 'vivan'];
export function emailDeUsuario(u) {
  u = String(u || '').trim().toLowerCase();
  return u.includes('@') ? u : `${u}@${DOMINIO_LOGIN}`;
}
export function usuarioDeEmail(e) {
  e = String(e || '');
  return e.endsWith('@' + DOMINIO_LOGIN) ? e.split('@')[0] : e;
}

// Configurações da oferta Premium (editáveis no painel da escola).
export const CONFIG_PADRAO = {
  precoTexto: 'R$ 49,90',
  validadeTexto: 'acesso por 6 meses',
  ofertaTitulo: 'Seja aluno Premium',
  ofertaTexto: 'Libere os mais de 100 simulados com correção na hora e chegue na prova da Marinha seguro.',
  linkPagamento: '',
  whatsapp: '5541996312186',
};

export async function lerConfig() {
  if (!db) return { ...CONFIG_PADRAO };
  try {
    const s = await getDoc(doc(db, 'config', 'site'));
    return { ...CONFIG_PADRAO, ...(s.exists() ? s.data() : {}) };
  } catch { return { ...CONFIG_PADRAO }; }
}

// Traduz os erros mais comuns do login para português
export function erroAuth(e) {
  const c = e?.code || '';
  const m = {
    'auth/invalid-email': 'E-mail inválido.',
    'auth/missing-password': 'Digite a senha.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/email-already-in-use': 'Este e-mail já tem cadastro. Use "Entrar".',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/wrong-password': 'E-mail ou senha incorretos.',
    'auth/user-not-found': 'E-mail ou senha incorretos.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
    'auth/network-request-failed': 'Sem conexão com a internet.',
  };
  return m[c] || 'Não foi possível concluir. Tente novamente.';
}
