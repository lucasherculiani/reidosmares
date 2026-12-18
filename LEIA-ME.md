# Escola Náutica Rei dos Mares: site e sistema

## Endereços
- **Site:** https://reidosmares.com.br/
- **Área do aluno:** https://reidosmares.com.br/aluno/
- **Apostila (só Premium):** https://reidosmares.com.br/aluno/apostila/
- **Painel da escola:** https://reidosmares.com.br/admin/
- **Links da bio do Instagram:** https://reidosmares.com.br/links/

## Como funciona
- **Hospedagem:** GitHub Pages, direto deste repositório, com o domínio reidosmares.com.br (arquivo `CNAME`). Cada atualização enviada ao GitHub entra no ar sozinha em 1 a 2 minutos.
- **DNS (registro.br):** 4 registros A para o GitHub (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) e `www` como CNAME para lucasherculiani.github.io.
- **Dados:** Firebase (login por e-mail e senha + banco Firestore).
- **Banco de questões Premium:** fica **só no Firestore**, nunca neste repositório. As regras em `firestore.rules` entregam as questões apenas para aluno Premium ativo ou administrador.
- **Apostila:** o texto fica **só no Firestore** (coleção `apostila`, liberada para Premium e administradores). As figuras ficam em `assets/apostila/img/`. Para publicar ou atualizar, no painel abra **Banco de questões** e escolha o arquivo `apostila-rei-dos-mares.json`. A página não tem impressão nem PDF: a impressão é bloqueada e mostra só um aviso.

## Atualizar o site
Peça a alteração ao Claude. Ele altera o código e envia para o GitHub, que publica sozinho.

## Cadastrar um aluno
- **Pelo painel:** aba **Alunos** → **+ Cadastrar aluno** (nome, WhatsApp, e-mail e senha inicial). Depois dá para liberar o Premium e enviar o acesso pelo WhatsApp na mesma hora. O aluno troca a senha em **Trocar senha**, na área do aluno.
- **Pelo próprio aluno:** ele cria a conta em /aluno.

## Liberar o Premium de um aluno
No painel (/admin), aba **Alunos**, clique em **Premium** e escolha o período.

## Estrutura
| Caminho | O que é |
|---|---|
| `index.html` + `assets/css/inicio.css` | Página inicial |
| `gratis/` | endereço antigo: redireciona para a página inicial |
| `aluno/` | Login dos alunos matriculados (conta criada pela escola), simulados por categoria e desempenho |
| `aluno/apostila/` + `assets/js/apostila.js` + `assets/css/apostila.css` | Leitor da apostila (só na tela, sem impressão) |
| `admin/` | Painel da escola: alunos, Premium, resultados, banco e oferta |
| `admin/documentos/` | Leme · Documentos Náuticos: cadastro de clientes, motos e embarcações |
| `admin/documentos/declaracoes/` | Emitir documentos: preenche os modelos com o cadastro, edita na tela e imprime ou gera PDF |
| `admin/documentos/declaracoes/oficiais.js` | Anexos da NORMAM-211 e 212 (BDMOTO, BSADE, 2-A, 2-C, transferências, construção, perda de documento, 3-D) gerados a partir do PDF oficial da Marinha |
| `admin/documentos/modelos/` | Modelos em branco para imprimir |
| `assets/js/escola.js` | Telefone, Instagram, topo e rodapé (dados da escola em um só lugar) |
| `assets/js/firebase.js` | Configuração única do Firebase |
| `assets/js/quiz.js` | Motor dos simulados com correção na hora |
| `firestore.rules` | Regras de segurança do banco (publicadas no console do Firebase) |

## Coleções do Firestore
- `usuarios/{uid}`: nome, telefone, email, premium, premiumAte, criadoEm
- `resultados/{id}`: uid, nome, simuladoId, titulo, categoria, acertos, total, data
- `simulados/{id}`: categoria, titulo, subtitulo, total, questoes[]
- `meta/catalogo`: lista dos simulados (sem as questões), para mostrar com cadeado
- `config/site`: preço e textos da oferta Premium
- `admins/{uid}`: quem acessa o painel
- `apostila/indice` e `apostila/u1` a `u11`: apresentação, sumário e o conteúdo de cada unidade (texto em JSON)

## Vídeo do topo
`assets/video/mar-1280.mp4` (computador) e `mar-720.mp4` (celular): montagem de clipes reais de lancha e jet ski do Coverr (coverr.co), licença gratuita para uso comercial em sites, sem necessidade de crédito. Para trocar por vídeos da própria escola, basta mandar os arquivos ao Claude.
