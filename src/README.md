# Código-fonte do projeto

O sistema da Panificadora Trindade foi organizado em pastas separadas para a interface, o servidor e o banco de dados:

- [`client`](../client/): interface desenvolvida com React, HTML, CSS e JavaScript. Contém as telas do sistema e os arquivos responsáveis pela comunicação com o servidor.
- [`server`](../server/): back-end desenvolvido com Node.js e Express. Recebe as solicitações das telas, verifica os dados e acessa o banco MySQL.
- [`src/db`](db/): scripts SQL de criação das tabelas e de integração do banco de dados.

## Como as partes funcionam juntas

Quando uma pessoa realiza uma ação na interface, como cadastrar um produto, o front-end envia os dados ao servidor. O back-end confere as informações e as grava no banco MySQL. Depois, a resposta é apresentada na tela.

## Como executar

É necessário ter Node.js e MySQL instalados. Na primeira execução, configure o banco de dados e os arquivos `.env` a partir dos arquivos `.env.example` das pastas `client` e `server`. As credenciais devem ficar apenas no computador ou no serviço de hospedagem e não devem ser enviadas ao GitHub.

Em um banco novo, execute no MySQL Workbench primeiro `src/db/criar_tabelas.sql` e depois `src/db/migrations/001_integracao.sql`. Para criar o primeiro administrador, após configurar o banco e instalar as dependências, entre na pasta `server` e execute `node src/create-admin.js "Administrador" admin "SUA_SENHA"`, substituindo `SUA_SENHA` por uma senha escolhida para o site. Não compartilhe essa senha. Esse comando pode ficar no histórico do terminal.

No terminal, na pasta principal do projeto, instale as dependências:

```bash
npm install
```

Depois, inicie a aplicação:

```bash
npm run dev
```

Abra no navegador o endereço local mostrado no terminal. Os scripts em `src/db` são para preparar uma instalação do banco; antes de executá-los em uma base que já existe, confira as instruções e faça backup dos dados importantes.
