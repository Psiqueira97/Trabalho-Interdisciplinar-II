# Projeto: Automação do Processo de Caixa da Panificadora Trindade

`CURSO: Análise e Desenvolvimento de Sistemas / Sistemas de Informação`

`DISCIPLINA: Trabalho Interdisciplinar — Aplicações para Processos de Negócios`

`SEMESTRE: 2º semestre — 2026/2`

Este projeto propõe o desenvolvimento de um sistema para automação de um processo de negócio da Panificadora Trindade, estabelecimento do setor de alimentação cuja operação diária ainda depende de atividades manuais no atendimento e registro das vendas. A rotina do comércio exige agilidade e controle constante sobre os produtos, vendas e atendimento e, quando essas atividades dependem de procedimentos manuais, podem surgir problemas como erros no registro dos produtos, maior tempo de atendimento, retrabalho e sobrecarga dos funcionários. O acesso direto à operação — a empresa pertence à família de uma das integrantes do grupo — permitiu investigar de perto o funcionamento do processo e identificar as principais dificuldades enfrentadas no cotidiano.

A partir dessa investigação, o processo de Atendimento e Registro de Vendas no Caixa foi selecionado como foco do projeto, por apresentar oportunidades de automação e melhoria. O trabalho compreende a modelagem do processo atual (AS-IS) em BPMN, a identificação das dores e gargalos, a proposta de um processo redesenhado (TO-BE) e o desenvolvimento de uma aplicação web que automatize o registro dos produtos, o cálculo das vendas e a organização das informações. Espera-se, com isso, reduzir erros operacionais, diminuir a dependência de atividades manuais, agilizar o atendimento e ampliar a organização e a visibilidade dos dados para a gestão da Panificadora.


## Integrantes

* Giovanna Luísa Quintão de Freitas
* Isabela Loscha Rajão Silva
* Izadora Santiago Fernandes
* //Paulo Júlio Gonçalves Santos
* //Pedro Augusto Noronha Palumbo
* Pedro Siqueira Godinho

## Orientador

* Juliana Padilha

## Instruções de utilização

### Requisitos

- Node.js 22 ou superior;
- MySQL 8.0;
- MySQL Workbench;
- Git.

### Configuração do banco de dados

No MySQL Workbench, execute os seguintes arquivos, respeitando a ordem:

1. `src/db/criar_tabelas.sql`
2. `src/db/migrations/001_integracao.sql`

### Configuração do back-end

Em um terminal, a partir da pasta principal do projeto:

```bash
cd server
npm install --workspaces=false
```

Crie o arquivo `.env` utilizando o `.env.example` como modelo. Configure as credenciais do MySQL e uma chave JWT própria.

Crie o primeiro administrador:

```bash
node src/create-admin.js "Administrador" admin "SUA_SENHA"
```

Inicie o servidor:

```bash
npm run dev --workspaces=false
```

### Configuração do front-end

Em outro terminal, a partir da pasta principal do projeto:

```bash
cd client
npm install --workspaces=false
npm run dev --workspaces=false
```

Acesse http://localhost:5173 pelo navegador e entre com as credenciais do administrador cadastrado.

O servidor e o front-end devem permanecer em execução simultaneamente.

Informações complementares:

- [Documentação do código-fonte](src/README.md)
- [Documentação do banco de dados](src/db/README.md)

## Tecnologias utilizadas

- React
- HTML, CSS e JavaScript
- Vite
- Node.js
- Express
- MySQL
- JWT
- Git e GitHub

## Funcionalidades do sistema

- Autenticação e controle de acesso por perfil;
- Dashboard com indicadores de vendas e estoque;
- Cadastro e gerenciamento de produtos;
- Busca por nome e código de barras;
- Registro de pedidos e pagamentos;
- Agrupamento de produtos repetidos no pedido;
- Validação de quantidades conforme a unidade de venda;
- Cálculo automático de totais e troco;
- Cancelamento de vendas com justificativa;
- Controle e movimentação de estoque;
- Abertura e fechamento de caixa;
- Registro de sangrias e suprimentos;
- Apuração de diferenças no fechamento do caixa;
- Gerenciamento de funcionários.

## Documentação

1. [Documentação de Contexto](docs/1-Contexto.md)
2. [Cronograma e Gestão de Papéis por Sprint](docs/2-Planejamento-Projeto.md)
3. [Contexto do Negócio e Arquitetura de Processos](docs/3-Arquitetura_Processo.md)
4. [Modelagem dos Processos de Negócio](docs/4-Modelagem-Processos-Negócio.md)
5. [Projeto da solução](docs/5-Projeto-Solucao.md)
6. [Interface do Sistema](docs/6-Interface-Sistema.md)
7. [Métricas por Indicadores do Negócio](docs/7-Metricas.md)
8. [Conclusão](docs/8-Conclusão.md)
9. [Referências](docs/9-Referências.md)

## Código

* [Código Fonte](src/)

## Apresentação

* [Apresentação da solução](docs/apresentacao/)

## Histórico de versões

* 1.0.0
  * CHANGE: Sprint final — Implementação e integração da aplicação web.
  * Melhorias na interface, autenticação e navegação.
  * Dashboard com indicadores gerenciais.
  * Busca e filtros no catálogo de produtos.
  * Controle financeiro e fechamento de caixa.
  * Aprimoramento do PDV e cancelamento de vendas.
  * Validação de quantidades conforme a unidade de venda.
  * Testes manuais de integração entre vendas, estoque e caixa.
  * Atualização da documentação e das instruções de instalação.

* 0.2.0
  * CHANGE: Sprint 2 — Documentação e planejamento do projeto. Preenchimento do README, do cronograma com divisão de papéis por sprint e da arquitetura do processo, incluindo investigação de campo, análise da situação atual e proposta de solução.
* 0.1.0
  * CHANGE: Sprint 1 — Documentação de contexto: introdução, contextualização, problema, objetivos, justificativas e participantes do processo.
* 0.0.1
  * Configuração inicial do repositório a partir do template da disciplina.
