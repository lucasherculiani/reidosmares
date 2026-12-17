/* =========================================================
   Vencimentos dos documentos dos clientes (Documentos da Marinha)
   - Seguro obrigatório (DPEM): validade da apólice, todo ano
   - TIE da embarcação / moto aquática: "TIE válido até" (5 anos)
   - CHA: "CHA válida até" ou, se vazio, emissão + 10 anos
   Avisa a partir de 45 dias antes. Usado no painel e nos Documentos.
   ========================================================= */

export const DIAS_AVISO = 45;
const DIAS_ATRAS = 120; // continua mostrando o que já venceu por até 4 meses

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const lerData = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const somaAnos = (d, n) => { if (!d) return null; const x = new Date(d); x.setFullYear(x.getFullYear() + n); return x; };
const br = d => d.toLocaleDateString('pt-BR');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function equipamentos(c, s) {
  if (c.equip && Array.isArray(c.equip[s]) && c.equip[s].length) return c.equip[s];
  const d = c.s && c.s[s];
  return d && Object.keys(d).length ? [{ id: 'cad', data: d }] : [];
}

/** Lista de documentos vencendo (até 45 dias) ou vencidos recentemente. */
export function calcularVencimentos(clientes, hoje = new Date()) {
  const zero = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const lista = [];
  const add = (c, tipo, equip, equipId, data) => {
    if (!data) return;
    const dias = Math.round((data - zero) / 86400000);
    if (dias > DIAS_AVISO || dias < -DIAS_ATRAS) return;
    const p = c.p || {};
    lista.push({
      chave: `${c.id}|${tipo}|${equipId}|${iso(data)}`, tipo, equip, dias, data, dataBR: br(data),
      clienteId: c.id, cliente: p.nome || 'Cliente sem nome', telefone: p.cel || p.tel || '',
    });
  };
  (clientes || []).forEach(c => {
    if (!c || !c.p) return;
    add(c, 'CHA (habilitação náutica)', '', 'pessoa', lerData(c.p.chaVal) || somaAnos(lerData(c.p.chaEm), 10));
    [['212', 'nomeM', 'Moto aquática'], ['211', 'nomeE', 'Embarcação']].forEach(([s, campo, padrao]) => {
      equipamentos(c, s).forEach(e => {
        const d = e.data || {};
        const nome = d[campo] ? `${padrao} ${d[campo]}` : padrao;
        add(c, 'Seguro obrigatório', nome, `${s}-${e.id}`, lerData(d.apolV));
        add(c, 'TIE (documento da embarcação)', nome, `${s}-${e.id}`, lerData(d.tieVal));
        add(c, 'Pirotécnicos (sinalizadores)', nome, `${s}-${e.id}`, lerData(d.piroVal));
      });
    });
  });
  return lista.sort((a, b) => a.dias - b.dias);
}

const zap = t => { const n = String(t || '').replace(/\D/g, ''); return n.length >= 10 ? `https://wa.me/${n.startsWith('55') ? n : '55' + n}` : ''; };
const quando = v => v.dias < 0 ? `venceu há ${-v.dias} dia${v.dias === -1 ? '' : 's'}` : v.dias === 0 ? 'vence hoje' : `vence em ${v.dias} dia${v.dias === 1 ? '' : 's'}`;

function mensagem(v) {
  const nome = (v.cliente || '').split(' ')[0];
  const alvo = v.equip ? ` da ${v.equip.charAt(0).toLowerCase()}${v.equip.slice(1)}` : '';
  const doc = v.tipo.startsWith('Seguro') ? `o seguro obrigatório${alvo}` : v.tipo.startsWith('TIE') ? `o TIE${alvo}` : v.tipo.startsWith('Pirot') ? `a validade dos pirotécnicos (sinalizadores)${alvo}` : 'a sua CHA (habilitação náutica)';
  return `Olá, ${nome}! Aqui é da Escola Náutica Rei dos Mares. Passando para avisar que ${doc} ${v.dias < 0 ? 'venceu em' : 'vence em'} ${v.dataBR}. Podemos cuidar da renovação para você. Quer que a gente providencie?`;
}

/** HTML da lista de avisos. `avisados` = objeto {chave: data}. */
export function htmlVencimentos(lista, avisados = {}, { linkCadastro = id => `/admin/documentos/#cliente=${encodeURIComponent(id)}`, limite = 0 } = {}) {
  const pend = lista.filter(v => !avisados[v.chave]), feitos = lista.filter(v => avisados[v.chave]);
  const mostrar = limite ? pend.slice(0, limite) : pend;
  const linha = (v, feito) => `<li class="venc-item ${v.dias < 0 ? 'venc-vencido' : v.dias <= 15 ? 'venc-urgente' : ''} ${feito ? 'venc-feito' : ''}">
      <div class="venc-txt"><b>${esc(v.tipo)}</b>${v.equip ? ` · ${esc(v.equip)}` : ''}<br><span>${esc(v.cliente)} · ${v.dataBR} · <strong>${quando(v)}</strong>${feito ? ` · avisado em ${esc(String(avisados[v.chave]).split('-').reverse().join('/'))}` : ''}</span></div>
      <div class="venc-acoes">
        ${zap(v.telefone) ? `<a class="venc-btn venc-zap" target="_blank" rel="noopener" href="${zap(v.telefone)}?text=${encodeURIComponent(mensagem(v))}">WhatsApp</a>` : ''}
        <a class="venc-btn" href="${linkCadastro(v.clienteId)}" data-venc-abrir="${esc(v.clienteId)}">Abrir cadastro</a>
        <button type="button" class="venc-btn" data-venc-avisado="${esc(v.chave)}">${feito ? 'Desfazer' : '✓ Avisado'}</button>
      </div></li>`;
  return `<div class="venc-caixa">
    <div class="venc-topo"><b>⚠️ Vencimentos dos próximos ${DIAS_AVISO} dias</b>
      <span>${pend.length ? `${pend.length} para avisar` : 'Nenhum aviso pendente'}${feitos.length ? ` · ${feitos.length} já avisado${feitos.length === 1 ? '' : 's'}` : ''}</span></div>
    ${mostrar.length ? `<ul class="venc-lista">${mostrar.map(v => linha(v, false)).join('')}</ul>` : '<p class="venc-vazio">Nenhum seguro, TIE, pirotécnico ou CHA vencendo agora.</p>'}
    ${limite && pend.length > limite ? `<p class="venc-mais">+ ${pend.length - limite} aviso(s). <a href="/admin/documentos/">Ver todos nos Documentos da Marinha</a></p>` : ''}
    ${!limite && feitos.length ? `<details class="venc-feitos"><summary>Ver os já avisados (${feitos.length})</summary><ul class="venc-lista">${feitos.map(v => linha(v, true)).join('')}</ul></details>` : ''}
    <p class="venc-nota">Seguro obrigatório: validade da apólice · TIE: campo "TIE válido até" (5 anos) · Pirotécnicos: campo "Pirotécnicos válidos até" · CHA: "CHA válida até" ou emissão + 10 anos.</p>
  </div>`;
}

export const CSS_VENCIMENTOS = `
.venc-caixa{background:#fff;border:1.5px solid #f1d58e;border-radius:14px;padding:14px 16px;margin:0 0 16px;box-shadow:0 4px 16px rgba(6,18,58,.06)}
.venc-topo{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:baseline;justify-content:space-between;margin-bottom:8px}
.venc-topo b{color:#06123a;font-size:1rem}.venc-topo span{font-size:.82rem;color:#5b6b7c;font-weight:600}
.venc-lista{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.venc-item{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:#fff8e6;border-left:4px solid #e0a82e}
.venc-item.venc-urgente{background:#fff1e6;border-left-color:#e07a1f}
.venc-item.venc-vencido{background:#fdecec;border-left-color:#c53030}
.venc-item.venc-feito{background:#f3f6f9;border-left-color:#9aa9ba;opacity:.8}
.venc-txt{font-size:.88rem;line-height:1.45;color:#1e2a38;min-width:220px;flex:1}.venc-txt span{color:#4a5a6c}
.venc-acoes{display:flex;gap:6px;flex-wrap:wrap}
.venc-btn{font:inherit;font-size:.78rem;font-weight:700;padding:.4em .85em;border-radius:999px;border:1.5px solid #c9d6e8;background:#fff;color:#06123a;text-decoration:none;cursor:pointer}
.venc-btn:hover{background:#eef4ff}.venc-zap{background:#1fa855;border-color:#1fa855;color:#fff}.venc-zap:hover{background:#178a45}
.venc-vazio,.venc-mais,.venc-nota{font-size:.82rem;color:#5b6b7c;margin:8px 0 0}.venc-nota{font-size:.74rem}
.venc-feitos{margin-top:10px}.venc-feitos summary{cursor:pointer;font-size:.82rem;font-weight:700;color:#1f56d6;margin-bottom:8px}
`;
