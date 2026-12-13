
# 5. Arquitetura e Projeto da Solução

<span style="color:red">Pré-requisitos: <a href="04-Modelagem do Processo de Negocio.md"> Modelagem do Processo de Negocio</a></span>

Nesta etapa, a equipe traduzirá os processos e requisitos mapeados anteriormente em uma arquitetura de software funcional, definindo o ecossistema tecnológico, a interface com o usuário, o modelo de dados e a infraestrutura do projeto.

---

## 5.1. Tecnologias Utilizadas

| Dimensão | Tecnologia / Ferramenta | Finalidade |
|---|---|---|
| Linguagem Front-end | JavaScript | Implementação da lógica da interface |
| Estrutura Web | HTML | Estruturação das páginas |
| Estilização | CSS | Aparência e organização visual |
| Biblioteca Front-end | React 18 | Desenvolvimento das interfaces e componentes |
| Ambiente Back-end | Node.js | Execução do JavaScript no servidor |
| Framework Back-end | Express 4 | Criação das rotas e gerenciamento das requisições HTTP |
| Banco de Dados | MySQL 8 | Armazenamento das informações |
| Comunicação | API REST | Integração entre Front-end e Back-end |
| Autenticação | JSON Web Token (JWT) | Gerenciamento de sessões autenticadas |
| Criptografia de senhas | bcryptjs | Geração e verificação de hashes de senhas |
| Validação | Zod | Validação dos dados recebidos pela API |
| Acesso ao banco | mysql2 | Comunicação entre Node.js e MySQL |
| Ferramenta de desenvolvimento | Visual Studio Code | Edição e organização do código |
| Versionamento | Git e GitHub | Controle de versões e colaboração |
| Gerenciamento | GitHub Projects | Organização das atividades e Sprints |
| Ferramenta Front-end | Vite | Desenvolvimento e compilação da aplicação React |

---

## 5.2. Arquitetura da Solução
A arquitetura da solução descreve a organização estrutural do sistema, detalhando os módulos, componentes e a forma como eles se comunicam com base nas tecnologias escolhidas.

![Arquitetura de solução](images/5.2.arquitetura.jpeg)

A arquitetura do sistema é dividida em três camadas: Front-end, Back-end e Banco de Dados. O Front-end utiliza HTML, CSS, JavaScript e React.js para criar a interface com os usuários. O Back-end utiliza Node.js e uma API REST para processar as solicitações, aplicar as regras de negócio e comunicar-se com o banco de dados MySQL, responsável por armazenar as informações de produtos, vendas, funcionários e estoque.

Para o desenvolvimento e gerenciamento do projeto, são utilizados Visual Studio Code, Git, GitHub e GitHub Projects. Essa arquitetura permite integrar as funcionalidades do sistema, automatizar os processos da padaria e facilitar a manutenção e a evolução da aplicação.

> 💡 **Inspiração e Alinhamento Esperado:** 
> O diagrama de arquitetura apresentado abaixo serve como principal referência e modelo inspirador para o desenvolvimento do projeto de vocês. **O motivo é estratégico:** este modelo está estruturalmente muito próximo do que a docência da disciplina espera e avalia. Ele contempla de forma clara a integração entre as camadas, a descrição do banco de dados utilizado, as ferramentas de suporte, as linguagens de programação e a infraestrutura envolvida. 


> ✏️ **[Atenção aluno: Utilize a estrutura da figura abaixo como inspiração para desenhar a arquitetura da sua equipe, apague a imagem de exemplo para manter a documentação limpa e discorra textualmente sobre ela]**
> 


---

## 5.3. Wireframes (Esquemáticas de Tela)
Os wireframes estruturam o layout, a disposição dos elementos e a experiência de uso (*User Experience*), definindo de forma esquemática a interface visual antes de iniciar a codificação. Eles devem refletir as interações necessárias para atender às Histórias de Usuário e aos Requisitos Funcionais, materializando graficamente o fluxo que a persona executará no sistema.

 ##RF01 — Realizar login no sistema

O sistema deve permitir que os funcionários acessem o sistema por meio de usuário e senha, validando suas credenciais e disponibilizando as funcionalidades de acordo com seu perfil de acesso.
![Arquitetura de solução](images/Login.png)
 ##RF02 — Registrar vendas

O sistema deve permitir que os funcionários registrem as vendas dos produtos da padaria, selecionando itens, informando quantidades, calculando subtotais e total da compra e aplicando descontos autorizados.
![Arquitetura de solução](images/caixa.png)

> ✏️ **[Atenção aluno: Insira os protótipos/wireframes das principais telas da aplicação abaixo. Aluno você deve apagar a Figura de Exemplo para evitar poluição visual da documentação.]**
> 
> *Lembre-se de informar qual Requisito Funcional corresponde a tela (wiereframe apresentada na documentação).*
> 


---

## 5.4. Modelo de Dados
O desenvolvimento da solução requer uma base de dados integrada que permita efetuar cadastros e controles associados aos processos mapeados. 

### 5.4.1. Modelo Entidade-Relacionamento (MER)
O Modelo ER representa graficamente como as entidades (objetos de negócio) se relacionam entre si na aplicação.

<img width="4520" height="4120" alt="DER_Modelo_Conceitual_1" src="https://github.com/user-attachments/assets/b6b10c7d-4f58-4f9e-9524-d2fcef9a9300" />


> 


### 5.4.2. Esquema Relacional
O Es5quema Relacional corresponde à representação estruturada dos dados em tabelas, especificando chaves primárias e estrangeiras.

<img width="3412" height="2538" alt="Modelo_Logico_1" src="https://github.com/user-attachments/assets/b1e800a3-3e2f-46fd-8863-1e3af3887b05" />




### 5.4.3. Modelo Físico

O modelo físico corresponde à implementação do banco de dados no MySQL, contendo as tabelas, colunas, tipos de dados, chaves primárias, chaves estrangeiras e restrições necessárias ao funcionamento do sistema.

O banco de dados `padaria_pdv` foi organizado para armazenar informações relacionadas aos usuários, perfis, produtos, categorias, estoque, vendas, pagamentos e movimentações financeiras.

A implementação está dividida em scripts SQL, responsáveis pela criação do banco, criação das tabelas, alterações estruturais, criação de triggers e inserção de dados iniciais.

**Local para inserir evidência:**

[criar_tabelas.sql](https://github.com/user-attachments/files/33942369/criar_tabelas.sql)

### 5.5. Desenvolvimento da Aplicação

O desenvolvimento da aplicação foi organizado em duas partes principais: Front-end e Back-end.

O Front-end foi desenvolvido com React e Vite, sendo responsável pelas telas e pela interação dos usuários com o sistema.

O Back-end utiliza Node.js e Express para receber as requisições, validar informações, aplicar regras de negócio e realizar operações no banco de dados MySQL.

A comunicação entre as duas partes ocorre por meio de uma API REST, utilizando requisições HTTP e dados no formato JSON.

### 5.6. Segurança da Aplicação

A aplicação utiliza autenticação por meio de JSON Web Token (JWT), permitindo identificar os usuários autenticados.

As senhas são armazenadas utilizando hashes gerados com bcryptjs, evitando o armazenamento de senhas em texto puro.

O sistema também possui controle de permissões baseado nos perfis de usuário, restringindo determinadas operações a usuários com os níveis de acesso autorizados.

As credenciais de conexão com o banco de dados e a chave utilizada para assinatura dos tokens são configuradas por meio de variáveis de ambiente, armazenadas em arquivos locais `.env`.

### 5.7. Organização do Código-Fonte

O código-fonte está organizado em diretórios separados para facilitar a manutenção e a divisão das responsabilidades.

- `client/`: aplicação Front-end.
- `server/`: aplicação Back-end.
- `src/db/`: scripts SQL e migrações do banco de dados.
- `docs/`: documentação do projeto.

No Back-end, os arquivos são organizados em:

- `controllers/`: processamento das operações solicitadas.
- `repositories/`: consultas e operações no banco de dados.
- `routes/`: definição dos endpoints da API.
- `middlewares/`: autenticação, autorização e tratamento de erros.
- `database/`: configuração da conexão com o MySQL.

Essa organização facilita a manutenção do sistema e separa as responsabilidades de cada camada.

 
