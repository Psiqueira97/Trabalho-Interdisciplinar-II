# Banco de Dados — Padaria PDV

## Sobre

Este diretório contém os scripts SQL responsáveis pela criação, configuração e manutenção do banco de dados do sistema de gerenciamento da Panificadora Trindade.

O banco utiliza MySQL 8.

## Requisitos

Antes de configurar o banco, é necessário instalar:

- MySQL Server 8
- MySQL Workbench (opcional, para executar e visualizar consultas SQL)

## Configuração do banco

Cada desenvolvedor deverá possuir uma instalação local do MySQL e criar seu próprio banco de dados.

O banco utilizado pelo projeto se chama:

`padaria_pdv`

## Ordem de execução dos scripts

Os scripts devem ser executados na seguinte ordem:

1. `scripts/01_create_database.sql` — criação do banco de dados.
2. `scripts/02_create_tables.sql` — criação das tabelas.
3. `scripts/03_alter_tables.sql` — alterações e adição de colunas.
4. `scripts/04_create_triggers.sql` — criação das triggers.
5. `scripts/05_insert_initial_data.sql` — inserção dos dados iniciais.

## Como configurar o banco local

1. Instale o MySQL Server 8.
2. Abra o MySQL Workbench e conecte-se à instância local.
3. Abra os scripts SQL da pasta `scripts`.
4. Execute os scripts seguindo a ordem indicada acima.
5. Confira se as tabelas foram criadas utilizando:

```sql
USE padaria_pdv;
SHOW TABLES;
```

## Estrutura do diretório

```text
database/
├── README.md
├── scripts/
│   ├── 01_create_database.sql
│   ├── 02_create_tables.sql
│   ├── 03_alter_tables.sql
│   ├── 04_create_triggers.sql
│   └── 05_insert_initial_data.sql
└── migrations/
```

## Trabalho em equipe

Cada integrante utilizará seu próprio banco de dados local.

As alterações na estrutura do banco deverão ser compartilhadas por meio dos scripts SQL versionados no GitHub, mantendo os bancos locais sincronizados com o projeto.

Não devem ser compartilhadas senhas ou credenciais pessoais no repositório.