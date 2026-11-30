📦 SoftInventory

Sistema de controle de estoque offline-first, sem dependências, feito em HTML, CSS e JavaScript puro. Todos os dados ficam armazenados localmente no navegador — nada é enviado para servidores.

https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white
https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white
https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black
https://img.shields.io/badge/license-MIT-blue
https://img.shields.io/badge/vers%C3%A3o-2.0.0-brightgreen

---

📋 Índice

· Sobre o projeto
· Funcionalidades
· Como executar
· Estrutura do projeto
· Guia de uso
· Persistência de dados
· Arquitetura e decisões de projeto
· Acessibilidade
· Segurança
· Roadmap
· Contribuindo
· Licença

---

🎯 Sobre o projeto

O SoftInventory é uma aplicação web leve para controle de estoque, projetada para funcionar 100% offline diretamente no navegador — ideal para pequenos comércios, feiras, estoques domésticos ou como base de estudo de boas práticas de front-end.

Princípios de design

Princípio Como é aplicado
Offline-first Funciona sem conexão; dados em localStorage
Zero dependências Sem frameworks, sem CDN, sem bundler
Portável Basta abrir index.html no navegador
Progressivo Funciona em qualquer navegador moderno
Privado por padrão Nenhum dado sai do dispositivo

---

✨ Funcionalidades

Cadastro

· ✅ Código, nome, categoria, quantidade, preço de custo, preço de venda e validade
· ✅ Validação completa de campos (obrigatórios, numéricos, formato de data)
· ✅ Verificação de duplicidade de código
· ✅ Regra de negócio: preço de venda ≥ preço de custo

Gestão de estoque

· ✅ Tabela com todos os produtos em ordem de cadastro
· ✅ Busca em tempo real por código, nome ou categoria
· ✅ Entrada e saída de estoque com diálogo modal
· ✅ Bloqueio de saída maior que o estoque disponível
· ✅ Exclusão com confirmação

Alertas inteligentes

· ⚠️ Estoque baixo — destaca produtos com quantidade ≤ 5
· 📅 Validade próxima — alerta para produtos vencendo em até 7 dias
· 🔴 Produto vencido — destaque visual na tabela e no painel de alertas

Backup e relatórios

· 💾 Exportar estoque completo em JSON
· 📥 Importar arquivo JSON (com sanitização dos dados)
· 🖨 Imprimir relatório do estoque com CSS otimizado para papel

Interface

· 📱 Responsiva — adapta-se a desktop, tablet e celular
· 🌗 Foco visível — navegação por teclado em todos os controles
· ♿ Acessível — labels associados, aria-live, skip-link e contraste adequado
· 🎨 Feedback não bloqueante — toasts substituem alert()
· 🖨 Modo impressão — layout limpo ao imprimir a página

---

🚀 Como executar

Opção 1 — Abrir direto no navegador (mais simples)

```bash
git clone https://github.com/E-livam/Softinventory.git
cd Softinventory
```

Depois arraste o arquivo index.html para o navegador ou dê duplo clique.

✅ Funciona via file:// — sem servidor necessário.

Opção 2 — Servidor local (para desenvolvimento)

```bash
# Com Python 3
python -m http.server 8000

# Ou com Node.js
npx serve .
```

Acesse http://localhost:8000.

Opção 3 — GitHub Pages

O projeto pode ser publicado diretamente via GitHub Pages nas configurações do repositório — basta selecionar a branch main e a pasta /root.

---

📁 Estrutura do projeto

```
Softinventory/
├── index.html      # Estrutura semântica e acessível
├── style.css       # Design system com variáveis CSS
├── script.js       # Lógica em IIFE (sem poluição global)
└── README.md       # Este arquivo
```

Responsabilidades de cada arquivo

Arquivo Contém
index.html Marcação semântica, <dialog>, <table> com <thead>/<tbody>, labels associados, meta tags
style.css Variáveis CSS, responsividade, estilos de foco, @media print, prefers-reduced-motion
script.js Validação, persistência, renderização, formatação com Intl, delegação de eventos

---

📖 Guia de uso

1. Cadastrar um produto

1. Preencha os campos no formulário Cadastrar Produto
2. Campos com * são obrigatórios
3. Clique em Cadastrar produto

💡 O preço de venda não pode ser menor que o custo.

2. Registrar movimentação

Na tabela de estoque, use os botões:

· + Entrada — adiciona unidades ao estoque
· − Saída — remove unidades (bloqueia se insuficiente)
· Excluir — remove o produto (pede confirmação)

Cada movimentação abre um diálogo modal para informar a quantidade.

3. Buscar produtos

Use o campo 🔎 Buscar no topo da tabela. O filtro é instantâneo e busca em código, nome e categoria.

4. Exportar / Importar

· ⬇ Exportar — baixa um arquivo estoque-YYYY-MM-DD.json com todos os produtos
· ⬆ Importar — carrega um arquivo JSON previamente exportado

⚠️ A importação substitui todo o estoque atual. Você será avisado antes de confirmar.
Todos os dados importados passam por sanitização — campos inválidos são descartados.

5. Imprimir relatório

O botão 🖨 Imprimir aciona a impressão do navegador com layout otimizado: formatação e toolbar são ocultos, tabela e alertas aparecem em formato limpo.

---

💾 Persistência de dados

Onde os dados ficam?

No localStorage do navegador, sob a chave softinventory.produtos, com estrutura versionada:

```json
{
  "versao": 2,
  "atualizadoEm": "2026-11-29T12:00:00.000Z",
  "itens": [
    {
      "codigo": "PROD-001",
      "nome": "Café 500g",
      "categoria": "Alimentos",
      "quantidade": 12,
      "precoCusto": 15.5,
      "precoVenda": 24.9,
      "validade": "2027-03-15",
      "criadoEm": "2026-11-29T12:00:00.000Z"
    }
  ]
}
```

Migração automática

A versão 2.0 detecta o formato legado (array puro) e converte automaticamente para o formato versionado na primeira execução, sem perda de dados.

Limitações

· 📉 Limite de ~5 MB (depende do navegador)
· 🚫 Dados não sincronizam entre dispositivos
· 🗑 Limpar dados do navegador = apagar estoque

💡 Recomendação: exporte backups periodicamente pelo botão ⬇ Exportar.

---

🏗 Arquitetura e decisões de projeto

Por que IIFE em vez de ES Modules?

O arquivo script.js está encapsulado em uma IIFE ((function(){ ... })()) porque:

· Permite funcionar via file:// sem servidor (ES Modules exigem CORS)
· Evita poluição do escopo global (window.*)
· Mantém o projeto portável — basta abrir o HTML

🔮 Quando houver servidor garantido, migre para type="module" com import/export.

Constantes configuráveis

Regras de negócio ficam no topo do arquivo, fáceis de ajustar:

```javascript
const LIMIAR_ESTOQUE_BAIXO = 5;   // qtd que dispara alerta
const DIAS_ALERTA_VALIDADE = 7;   // dias antes do vencimento
const MAX_CODIGO           = 50;
const MAX_NOME             = 120;
const MAX_CATEGORIA        = 60;
```

Delegação de eventos

Os botões da tabela não usam onclick inline. Um único listener no <tbody> trata todos os cliques via data-acao, evitando funções globais e melhorando a performance.

Renderização eficiente

A tabela é reconstruída com DocumentFragment + replaceChildren(), sem chamadas repetidas ao DOM. O filtro de busca re-renderiza apenas o <tbody>.

Formatação com Intl

Moeda e datas usam APIs nativas do navegador:

```javascript
new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })
```

---

♿ Acessibilidade

O projeto segue boas práticas do WCAG 2.1 nível AA:

· ✅ <label> associados a todos os inputs via for/id
· ✅ aria-required nos campos obrigatórios
· ✅ aria-live em alertas (polite) e toasts (assertive)
· ✅ role="alert" em mensagens de erro
· ✅ Skip-link para pular a navegação
· ✅ :focus-visible com contorno de 3px em todos os interativos
· ✅ Contraste adequado em textos e componentes
· ✅ prefers-reduced-motion desativa animações para quem prefere
· ✅ <caption> e scope="col" na tabela

---

🔒 Segurança

Mesmo sendo uma aplicação local, o código adota defesas contra:

Risco Mitigação
XSS Toda saída do usuário passa por escapeHtml() antes de entrar no DOM
Injeção via import Produtos importados são validados e sanitizados campo a campo
Dados corrompidos JSON.parse protegido por try/catch — falha não quebra o app
Quota excedida Erro de localStorage.setItem é capturado e reportado via toast

---

🗺 Roadmap

☐ Migrar persistência para IndexedDB (assíncrono, maior volume)
☐ Adicionar testes unitários com Vitest para validar(), statusValidade() e movimentações
☐ Transformar em PWA com Service Worker (instalável, 100% offline)
☐ Migrar para ES Modules com import/export
☐ Adicionar histórico de movimentações (auditoria)
☐ Implementar relatórios de lucro (custo × venda)
☐ Modo dark via prefers-color-scheme
☐ Suporte a múltiplos estoques/almoxarifados

---

🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Faça um fork do repositório
2. Crie uma branch descritiva:
   ```bash
   git checkout -b feature/nova-funcionalidade
   ```
3. Faça suas alterações seguindo o estilo do código existente
4. Commit com mensagens claras:
   ```bash
   git commit -m "feat: adiciona exportação em CSV"
   ```
5. Envie o push:
   ```bash
   git push origin feature/nova-funcionalidade
   ```
6. Abra um Pull Request descrevendo a mudança

Diretrizes

· 🎨 Mantenha a consistência visual (variáveis CSS)
· 📝 Documente funções públicas com JSDoc
· ♿ Toda nova feature deve ser acessível por teclado
· 🔒 Nunca insira dados do usuário com innerHTML sem escapeHtml()
· 🧪 Se adicionar lógica de negócio, inclua testes (quando houver suíte)

Convenção de commits

Seguimos o padrão Conventional Commits:

Prefixo Uso
feat: Nova funcionalidade
fix: Correção de bug
docs: Documentação
style: Formatação/estilo
refactor: Refatoração
perf: Melhoria de performance
test: Testes
chore: Tarefas auxiliares

---

📄 Licença

Este projeto está licenciado sob a MIT License — consulte o arquivo LICENSE para detalhes. Se o arquivo ainda não existir, considere adicioná-lo:

```
MIT License

Copyright (c) 2026 E-livam

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

👤 Autor

E-livam

· GitHub: @E-livam

---

<div align="center">

⭐ Se este projeto foi útil, considere dar uma estrela! ⭐

Feito com 💚 e JavaScript puro

</div>