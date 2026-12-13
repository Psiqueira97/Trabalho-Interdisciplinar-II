# Banco de dados

Esta pasta contém os scripts SQL usados para preparar o banco de dados MySQL do sistema da Panificadora Trindade. Os dados de produtos, usuários, vendas, pagamentos, estoque e caixa ficam armazenados em tabelas relacionadas.

## Arquivos

- [`criar_tabelas.sql`](criar_tabelas.sql): cria o banco `padaria_pdv`, as tabelas iniciais e uma regra para validar sangrias do caixa.
- [`migrations/001_integracao.sql`](migrations/001_integracao.sql): acrescenta campos e tabelas para a integração, incluindo estoque e configurações, e registra os perfis e outras informações iniciais.

## Como preparar um banco local novo

1. Abra o MySQL Workbench e conecte-se ao servidor MySQL.
2. Execute `criar_tabelas.sql` uma vez para criar o banco `padaria_pdv` e as tabelas iniciais.
3. Na mesma conexão, selecione o banco `padaria_pdv` e execute `migrations/001_integracao.sql` uma vez.
4. Configure a conexão do servidor no arquivo local `server/.env`, usando `server/.env.example` como modelo.
5. Após instalar as dependências, crie o primeiro administrador pelo script `server/src/create-admin.js`, conforme as instruções do [README do código-fonte](../README.md). A senha não deve ser cadastrada em texto puro por SQL nem enviada ao GitHub.

**Atenção:** esses scripts são destinados à preparação de uma instalação nova. Não os execute novamente em um banco já criado sem antes verificar seu estado e fazer backup. Eles criam e alteram estruturas e podem apresentar erros se tabelas ou colunas já existirem.

## Banco online

O banco hospedado online é separado do banco instalado no computador. Os scripts desta pasta usam o nome `padaria_pdv` no início; antes de aplicá-los em um provedor online, é necessário conferir o nome e o estado do banco de destino e adaptar uma cópia dos comandos quando necessário. Dados locais não são transferidos automaticamente.
