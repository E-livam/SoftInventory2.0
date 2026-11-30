# Softinventory
# Sistema Web de Gestão de Estoque para Microempreendedores

![Status do Projeto](https://img.shields.io/badge/status-concluído-green)
![Versão](https://img.shields.io/badge/versão-1.0.0-blue)
![Licença](https://img.shields.io/badge/licença-MIT-yellow)

Aplicação web leve, *offline-first* e de baixo custo, desenvolvida para auxiliar pequenos comércios (mercearias, farmácias de bairro e lojas de conveniência) no controle operacional de estoque, mitigando rupturas e perdas por vencimento.

🔗 [Acesse a Demonstração ao Vivo (Live Demo)]([https://e-livam.github.io/Softinventory2.0](https://e-livam.github.io/SoftInventory2.0/)/)

---

##  Sobre o Projeto

Este sistema é a evolução web de projetos acadêmicos anteriores desenvolvidos em Python (Desktop/CLI). O objetivo principal é democratizar o acesso a ferramentas de gestão para microempreendedores que operam com infraestrutura tecnológica precária, sem exigir instalação de softwares, configuração de bancos de dados ou dependência de conexão estável com a internet.

A solução utiliza apenas tecnologias nativas do navegador (HTML5, CSS3 e JavaScript puro), com persistência de dados via *Web Storage API* (`localStorage`), garantindo portabilidade total e custo operacional zero.

##  Funcionalidades Principais

- Cadastro Completo de Produtos: Registro de código único, descrição, preços (custo/venda) e data de validade.
- Movimentação de Estoque: Registro ágil de entradas (compras) e saídas (vendas) com validação de integridade.
- Bloqueio de Erros Operacionais: Impedimento automático de saídas que resultem em saldo negativo.
- Alertas Inteligentes: Notificações visuais em tempo real para:
  -  Estoque Baixo: Itens com quantidade ≤ 5 unidades.
  -  Validade Próxima: Itens com vencimento em até 7 dias.
- Persistência Local: Os dados permanecem salvos no navegador do usuário, mesmo após fechar a aba ou desligar o computador.
- Interface Responsiva: Layout adaptável para desktops, tablets e smartphones.

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Função no Projeto |
| :--- | :--- |
| **HTML5** | Estruturação semântica do conteúdo e formulários. |
| **CSS3** | Estilização, layout responsivo (Flexbox/Grid) e identidade visual. |
| **JavaScript (Vanilla)** | Lógica de negócio, manipulação do DOM, validações e eventos. |
| **Web Storage API** | Persistência de dados local via `localStorage` (formato JSON). |
| **GitHub Pages** | Hospedagem estática e gratuita da aplicação web. |

## 📂 Estrutura do Projeto

```bash
gestao-estoque-web/
├── index.html      # Estrutura e semântica da página
├── style.css       # Estilos visuais e responsividade
├── script.js       # Lógica de negócio e manipulação de dados
└── README.md       # Documentação do projeto
