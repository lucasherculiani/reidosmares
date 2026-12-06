// =========================================================
// Dados da escola + componentes compartilhados (topo, rodapé,
// botão de WhatsApp). Para mudar telefone, cidade ou textos
// fixos, altere só este arquivo.
// =========================================================
export const ESCOLA = {
  nome: 'Escola Náutica Rei dos Mares',
  curto: 'Rei dos Mares',
  cidade: 'Guaratuba - PR',
  whatsapp: '5541996312186',          // só números, com 55 + DDD
  whatsappTexto: '(41) 99631-2186',
  instagram: 'reidosmares_escolanautica', // sem @
  endereco: '',                        // ex.: 'Rua X, 123 - Centro'
};

// Link do WhatsApp com mensagem pronta
export function linkZap(msg = 'Olá! Vim pelo site da Escola Náutica Rei dos Mares.', numero = ESCOLA.whatsapp) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;
}

const ICONE_ZAP = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8C29 8.7 23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4a10.4 10.4 0 0 1-1.7-5.7C5.1 9.9 10 5.2 16 5.2s10.9 4.7 10.9 10.6S22 26.4 16 26.4zm6-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.3 1.4.5 1.9.7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';

// Monta o topo em qualquer página que tenha <div id="topo"></div>
export function montarTopo(ativo = '') {
  const el = document.getElementById('topo');
  if (!el) return;
  const itens = [
    ['/', 'Início', 'inicio'],
    ['/#cursos', 'Cursos', 'cursos'],
    ['/gratis/', 'Simulados grátis', 'gratis'],
    ['/aluno/', 'Área do aluno', 'aluno'],
  ];
  el.outerHTML = `
  <header class="topo">
    <div class="container">
      <a class="marca" href="/"><img src="/assets/img/logo-140.png" alt="">
        <span>Rei dos Mares<small>Escola Náutica</small></span></a>
      <button class="menu-botao" aria-label="Abrir menu" id="menuBotao">☰</button>
      <nav class="menu" id="menu">
        ${itens.map(([h, t, k]) => `<a href="${h}" class="${k === ativo ? 'ativo' : ''}">${t}</a>`).join('')}
        <a class="btn btn-ouro btn-pequeno" href="${linkZap()}" target="_blank" rel="noopener">Fale conosco</a>
      </nav>
    </div>
  </header>`;
  const menu = document.getElementById('menu');
  document.getElementById('menuBotao').addEventListener('click', () => menu.classList.toggle('aberto'));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('aberto')));
}

// Monta o rodapé em <div id="rodape"></div>
export function montarRodape() {
  const el = document.getElementById('rodape');
  if (!el) return;
  const ano = new Date().getFullYear();
  el.outerHTML = `
  <footer class="rodape">
    <div class="container">
      <div class="grade">
        <div>
          <img src="/assets/img/logo-320.png" alt="Rei dos Mares" style="width:120px;height:auto">
          <p style="margin-top:14px">Formação de Arrais Amador e Motonauta em ${ESCOLA.cidade}. Estude online com simulados e faça a prática com a gente.</p>
        </div>
        <div>
          <h4>Navegue</h4>
          <p><a href="/#cursos">Cursos</a><br><a href="/gratis/">Simulados grátis</a><br><a href="/aluno/">Área do aluno</a><br><a href="/admin/">Acesso da escola</a></p>
        </div>
        <div>
          <h4>Contato</h4>
          <p><a href="${linkZap()}" target="_blank" rel="noopener">WhatsApp ${ESCOLA.whatsappTexto}</a><br>
          ${ESCOLA.instagram ? `<a href="https://www.instagram.com/${ESCOLA.instagram}/" target="_blank" rel="noopener">Instagram @${ESCOLA.instagram}</a><br>` : ''}
          ${ESCOLA.endereco ? ESCOLA.endereco + '<br>' : ''}${ESCOLA.cidade}</p>
        </div>
      </div>
      <div class="fim">© ${ano} ${ESCOLA.nome}. Todos os direitos reservados.</div>
    </div>
  </footer>
  <a class="zap-flutuante" href="${linkZap()}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${ICONE_ZAP}</a>`;
}

// Aviso rápido na tela
export function toast(msg, ms = 2600) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

// Escapa texto para inserir em HTML com segurança
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
