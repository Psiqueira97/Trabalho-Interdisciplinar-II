# 4. Modelagem dos Processos de Negócio
O Gerenciamento de Processos de Negócio (BPM) não se restringe a uma ação pontual, mas constitui um ciclo contínuo de melhoria e eficiência. Deste modo, o presente trabalho abrange as etapas de **diagnóstico e arquitetura** (Seção 2) e o **redesenho da situação futura (TO-BE)** deste capítulo, estruturando a base necessária para a posterior **implementação do produto de software** nas próximas fases da disciplina.

---

## 4.1. Diagnóstico da Situação Atual (Modelo AS-IS Descritivo)
*(Conforme alinhado com a disciplina, o modelo AS-IS não precisa ser desenhado em BPMN. Apenas descreva textualmente como o processo funciona hoje).*

Atualmente, o processo de atendimento e registro de vendas no caixa da Panificadora Trindade depende de atividades manuais realizadas pelos funcionários durante o atendimento aos clientes. O processo começa quando o cliente seleciona os produtos que deseja comprar e os apresenta ao funcionário responsável pelo atendimento ou caixa. O funcionário precisa identificar os produtos, verificar seus preços e registrar as quantidades dos itens adquiridos. Após identificar os produtos, os valores são calculados para chegar ao total da compra. Como parte dessas atividades depende de registros e conferências manuais, podem ocorrer erros na soma dos produtos ou no registro dos valores. Em seguida, o valor total da compra é informado ao cliente, que realiza o pagamento de acordo com a forma escolhida. O funcionário recebe o pagamento, confere o valor recebido e, quando necessário, calcula o troco.
Após o recebimento do pagamento, a venda é finalizada e as informações são registradas. Ao final do período de atendimento, é necessário realizar a conferência das movimentações e do saldo disponível no caixa. O processo atual apresenta dependência de registros manuais e de informações que podem estar distribuídas em diferentes registros. Essa situação dificulta a consulta de vendas anteriores e aumenta o trabalho necessário para realizar conferências e o fechamento do caixa.

### Principais problemas identificados

Durante a investigação do processo atual, foram identificados os seguintes problemas:
- Dependência de registros e conferências manuais;
- Possibilidade de erros no registro dos produtos;
- Possibilidade de erros na soma dos valores;
- Possibilidade de divergências nos valores recebidos;
- Maior tempo necessário para realizar o atendimento;
- Necessidade de conferências manuais;
- Dificuldade para consultar vendas realizadas anteriormente;
- Dificuldade no acompanhamento das movimentações pelo proprietário;
- Possibilidade de retrabalho;
- Maior dificuldade para realizar o fechamento do caixa.
  
Esses problemas justificam a necessidade de redesenhar o processo e utilizar uma solução tecnológica para apoiar as atividades do caixa e facilitar o trabalho dos operadores de caixa.

---

## 4.2. A Solução Proposta e Elementos da Notação BPMN (Modelo TO-BE)
O modelo TO-BE representa o processo de atendimento e registro de vendas da Panificadora Trindade após a implantação da solução proposta. O processo será redesenhado com o objetivo de reduzir atividades manuais, diminuir erros, agilizar o atendimento e centralizar as informações das vendas.

No processo proposto, o atendimento começa com o cliente apresentando os produtos que deseja comprar. O atendente ou operador de caixa registra os produtos e suas quantidades no sistema. A aplicação realiza automaticamente os cálculos dos subtotais e do valor total da compra. Após o cálculo do total, o valor é informado ao cliente, que realiza o pagamento. O operador de caixa registra a forma de pagamento e o valor recebido no sistema. Quando necessário, o sistema realiza o cálculo do troco. Após a confirmação do pagamento, a venda é finalizada e suas informações são armazenadas. A movimentação correspondente também é registrada, permitindo que os dados sejam utilizados posteriormente para consultas e para o fechamento do caixa.

Para representar graficamente o processo TO-BE, utilizamos a notação BPMN aplicando os seguintes elementos:

- **Raias (Pools e Swimlanes):** Delimitam claramente os papéis e responsabilidades de cada participante do processo. No cenário proposto, serão utilizadas raias para representar o **Cliente**, o **Operador de Caixa** e o **Sistema**, permitindo identificar quem é responsável por cada atividade.

- **Tarefas (Activities):** Representam as ações executadas durante o processo. Entre as principais tarefas estão o atendimento ao cliente, registro dos produtos, registro das quantidades, cálculo dos valores, registro do pagamento, cálculo do troco, finalização da venda e armazenamento das informações. As tarefas relacionadas aos cálculos e registros serão automatizadas pelo sistema.

- **Portas Lógicas (Gateways):** Representam as tomadas de decisão e os desvios condicionais do processo. No processo TO-BE, serão utilizadas para representar situações como a verificação se todos os produtos foram registrados e se o valor recebido pelo cliente é suficiente para concluir o pagamento.

- **Objetos de Dados (Data Objects):** Representam as informações utilizadas e geradas durante a execução das tarefas. No processo proposto, podem representar os produtos, quantidades, registro da venda, valor total, forma de pagamento, valor recebido e informações da movimentação do caixa.
---

## 4.3. Diagrama do Processo TO-BE dos Processos Propostos (Cenário Real)
Nesta seção, vocês deverão elaborar o fluxograma TO-BE na ferramenta BPMN — separando-o por Processo 1, Processo 2, etc. — e inserir a imagem do modelo correspondente.
Apresente uma breve descrição explicativa sobre o que o processo modelado representa. Dica: Os quadros e o detalhamento das atividades representados nestes fluxos serão extremamente úteis para a estruturação das tabelas de banco de dados e dos requisitos nas próximas etapas do Projeto da Solução.


### Processo 1 — [Gestão de Caixa]

![Diagrama TO-BE do Processo 1](images/processo-1-to-be.png)

**Descrição e Oportunidades de Melhoria:**
O Processo 1 representa a Gestão de Caixa da Panificadora Trindade após a implantação da solução proposta. Ele abrange desde a abertura do caixa, com a verificação do valor inicial disponível, até o fechamento ao final do expediente, passando pelo registro de cada venda, pelo cálculo do valor, pelo recebimento do pagamento e pela finalização da venda. O processo envolve três participantes: o Cliente, que apresenta os produtos e realiza o pagamento; o Operador de Caixa, que registra os produtos, as quantidades e as informações do pagamento; e o Sistema, que executa automaticamente os cálculos e os registros.

Processo utilizado para **registrar e controlar as vendas realizadas no caixa** de forma automatizada, no qual os atores podem **registrar produtos e quantidades, informar a forma de pagamento e o valor recebido, consultar as movimentações e conferir o saldo do caixa** em um sistema integrado, reduzindo o tempo gasto para a realização dessas tarefas e eliminando a necessidade de lidar com registros manuais e informações desconectadas.

Em relação ao modelo atual, as principais oportunidades de melhoria são:

- **Cálculos automáticos:** o sistema calcula o subtotal dos itens, o valor total da compra e o troco, reduzindo os erros de soma e de valores recebidos;
- **Registro centralizado:** cada venda e cada movimentação ficam armazenadas no sistema, o que facilita a consulta de vendas anteriores e o acompanhamento pelo proprietário;
- **Atendimento mais ágil:** o operador apenas registra os produtos e o pagamento, sem precisar fazer contas ou anotações manuais;
- **Fechamento simplificado:** o sistema apresenta as movimentações e o saldo do caixa, e o operador apenas confere os valores, o que reduz retrabalho e divergências.


| **Campo** | **Tipo** | **Restrições** | **Valor default** |
| --- | --- | --- | --- |
| data_hora_abertura | Data e Hora | preenchido automaticamente pelo sistema | data e hora atuais |
| operador | Seleção única | obrigatório | usuário logado |
| valor_inicial | Número (moeda) | obrigatório; maior ou igual a 0 | 0,00 |

| **Comandos** | **Destino** | **Tipo** |
| --- | --- | --- |
| abrir caixa | Registro da Venda | default |
| cancelar | Fim do Processo 1 | cancel |

**Atividade 2 — Registro da Venda (Registrar os itens e suas quantidades)**

| **Campo** | **Tipo** | **Restrições** | **Valor default** |
| --- | --- | --- | --- |
| produto | Caixa de seleção/busca | obrigatório; deve ser um produto cadastrado | |
| preco_unitario | Número (moeda) | somente leitura; obtido do cadastro do produto | |
| quantidade | Número | obrigatório; maior que 0 | 1 |
| subtotal_item | Número (moeda) | somente leitura; calculado (preço × quantidade) | 0,00 |

| **Comandos** | **Destino** | **Tipo** |
| --- | --- | --- |
| adicionar item | Registro da Venda (próximo produto) | |
| remover item | Registro da Venda | |
| concluir itens | Cálculo e Conferência do Valor | default |
| cancelar venda | Fim do Processo 1 | cancel |

**Atividade 3 — Cálculo e Conferência do Valor (Informar o total ao cliente)**

| **Campo** | **Tipo** | **Restrições** | **Valor default** |
| --- | --- | --- | --- |
| itens_venda | Tabela | somente leitura; lista os itens registrados | |
| subtotal_itens | Número (moeda) | somente leitura; calculado pelo sistema | 0,00 |
| valor_total | Número (moeda) | somente leitura; calculado pelo sistema | 0,00 |

| **Comandos** | **Destino** | **Tipo** |
| --- | --- | --- |
| ir para pagamento | Recebimento do Pagamento | default |
| voltar | Registro da Venda | cancel |

**Atividade 4 — Recebimento do Pagamento**

| **Campo** | **Tipo** | **Restrições** | **Valor default** |
| --- | --- | --- | --- |
| forma_pagamento | Seleção única | obrigatório; opções: dinheiro, cartão de débito, cartão de crédito, Pix | |
| valor_total | Número (moeda) | somente leitura; vindo da atividade anterior | |
| valor_recebido | Número (moeda) | obrigatório; maior ou igual ao valor total para concluir | |
| troco | Número (moeda) | somente leitura; calculado (valor recebido − valor total) | 0,00 |

| **Comandos** | **Destino** | **Tipo** |
| --- | --- | --- |
| confirmar pagamento | Finalização da Venda | default |
| completar pagamento | Recebimento do Pagamento (valor insuficiente) | |
| voltar | Cálculo e Conferência do Valor | cancel |

**Atividade 5 — Finalização da Venda**

| **Campo** | **Tipo** | **Restrições** | **Valor default** |
| --- | --- | --- | --- |
| numero_venda | Número | gerado automaticamente; único | |
| data_hora_venda | Data e Hora | preenchido automaticamente pelo sistema | data e hora atuais |
| valor_total | Número (moeda) | somente leitura | |
| forma_pagamento | Texto | somente leitura | |

| **Comandos** | **Destino** | **Tipo** |
| --- | --- | --- |
| emitir comprovante | Finalização da Venda (comprovante) | |
| nova venda | Registro da Venda | default |
| fechar caixa | Fechamento do Caixa | |

**Atividade 6 — Fechamento do Caixa**

| **Campo** | **Tipo** | **Restrições** | **Valor default** |
| --- | --- | --- | --- |
| movimentacoes | Tabela | somente leitura; lista as vendas e movimentações do expediente | |
| saldo_esperado | Número (moeda) | somente leitura; calculado (valor inicial + entradas registradas) | |
| saldo_conferido | Número (moeda) | obrigatório; maior ou igual a 0 | |
| divergencia | Número (moeda) | somente leitura; calculado (saldo conferido − saldo esperado) | 0,00 |
| observacao | Área de texto | obrigatório quando houver divergência | |
| data_hora_fechamento | Data e Hora | preenchido automaticamente pelo sistema | data e hora atuais |

| **Comandos** | **Destino** | **Tipo** |
| --- | --- | --- |
| conferir movimentações | Fechamento do Caixa (lista de movimentações) | |
| finalizar fechamento | Fim do Processo 1 | default |
| cancelar | Finalização da Venda | cancel |

### Processo 2 — Gestão de Produtos

>
> 
> ![Diagrama TO-BE do Processo 2](images/processo-2-to-be.png)

**Descrição e Oportunidades de Melhoria:**
O Processo 2 representa a Gestão de Produtos da Panificadora Trindade após a implantação da solução proposta. Ele abrange desde a consulta dos produtos cadastrados até o cadastro, a edição e a exclusão de produtos, permitindo manter as informações atualizadas e organizadas no sistema. O processo envolve dois participantes: o Funcionário ou Administrador, responsável por gerenciar os produtos, e o Sistema, que realiza o armazenamento, a validação e a atualização das informações.

Processo utilizado para cadastrar, consultar, editar e excluir produtos de forma automatizada, no qual os responsáveis podem registrar informações, atualizar preços, consultar produtos cadastrados e manter o catálogo organizado em um sistema integrado, facilitando o registro das vendas e reduzindo erros relacionados a informações desatualizadas ou incorretas.

Em relação ao modelo atual, as principais oportunidades de melhoria são:

. Cadastro centralizado: as informações dos produtos ficam armazenadas em um único sistema, facilitando a consulta e a organização;
. Atualização de preços: o sistema permite alterar os preços dos produtos de maneira rápida e segura;
. Redução de erros: a validação dos campos obrigatórios diminui a possibilidade de cadastros incompletos ou incorretos;
. Agilidade na consulta: os funcionários conseguem localizar produtos com mais facilidade durante o atendimento;
. Integração com as vendas: os produtos cadastrados ficam disponíveis para seleção no processo de Gestão de Caixa;
. Organização do catálogo: a manutenção dos produtos facilita o controle das informações utilizadas pela panificadora.

**Atividade 1 - Consultar produtos**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| nome_produto | Caixa de texto  |  opcional; utilizado para pesquisa      |                   |
| categoria  |  Seleção única      |  opcional; filtra os produtos por categoria    |    Todas      |
| lista_produtos           | Tabela  | somente leitura; apresenta os produtos cadastrados |                |
| status          | Seleção única   |opcional; filtra produtos ativos ou inativos |  Todos         |


| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---               |
| pesquisar | Consultar Produtos (resultado da busca) | default |
| cadastrar produto      |   Cadastro de Produto                             |                   |
| editar              | Edição de Produto            |          |
| excluir            | Confirmação de Exclusão  |                   |
| voltar           | Fim do Processo 2  |   cancel                |



**Atividade 2 - Cadastro de Produto**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| nome | Caixa de texto |     obrigatório; não pode estar vazio           |                   |
|  descrição               |    Área de texto        |    opcional        |                   |
|  categoria               |    Seleção única              |  obrigatório              |                   |
|   preço              |    Número (moeda)       |    obrigatório; maior que 0      |                   |
|   código       |    Caixa de texto         |   obrigatório; único        |                   |
|   status      |   Seleção única    |    obrigatório; opções: ativo ou inativo   |   Ativo               |

| **Comandos**         |  **Destino**                   | **Tipo**          |
| ---                  | ---                            | ---               |
| salvar produto |Validação do Cadastro| default |
|   limpar campos           |    Cadastro de Produto                            |                   |
|     cancelar                 |      Consultar Produtos               |      cancel             |


**Atividade 3 - Validação do cadastro **

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| nome | Texto  |    obrigatório; deve estar preenchido            |                   |
| código  |     Texto             |    obrigatório; não pode estar duplicado      |                   |
| preço           | Número(moeda)   |obrigatório; maior que 0 |                |
| categoria         |  Texto   |obrigatório; deve estar selecionada|           |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---               |
| confirmar cadastro | Armazenamento do Produto  | default |
| corrigir informações |    Cadastro de Produto                            |                   |
|cancelar              | Consultar Produtos            | cancel         |



**Atividade 4 - Armazenamento do Produto**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| id_produto | Número  |  gerado automaticamente; único              |                   |
| nome |    Texto              |    obtido do cadastro            |                   |
|  código         | Texto   | obtido do cadastro |                |
| categoria           |  Texto   | obtido do cadastro|           |
| preço          | Número (moeda)   | obtido do cadastro|           |
| status           |  Texto   | obtido do cadastro|           |


| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---               |
| confirmar armazenamento | Consultar Produtos | default|
| retornar ao cadastro      |       Cadastro de Produto                         |       cancel            |



**Atividade 5- Edição de Produto**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| id_produto |Número  |    somente leitura; identifica o produto            |                   |
| nome |  Caixa de texto                |    obrigatório            |      nome cadastrado             |
| descrição      | Área de texto |opcional|      descrição cadastrada          |
|categoria          | Seleção única |obrigatório|categoria cadastrada|
| preço    | Número (moeda)|  obrigatório; maior que 0         |  preço cadastrado    |
|  código       | Caixa de texto |obrigatório; único|código cadastrado|
|  status    | Seleção única|obrigatório; opções: ativo ou inativo|status cadastrado|

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---               |
| salvar alterações | Validação da Edição  |default|
|cancelar       |    Consultar Produtos                            |     cancel              |


**Atividade 6 - Validação da Edição**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
|nome | Texto|     obrigatório; deve estar preenchido           |                   |
| código |   Texto         |   obrigatório; não pode estar duplicado em outro produto        |        |
|preço   |Número (moeda) | obrigatório; maior que 0|                |
| categoria  | Texto  |obrigatório; deve estar selecionada|           |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---               |
| confirmar alterações | Atualização do Produto  | default|
| corrigir informações      |  Edição de Produto                         |                   |
| cancelar               |Consultar Produtos           |cancel          |



** Atividade 7 — Atualização do Produto **

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
|id_produto | Número |    somente leitura; identifica o produto            |                   |
| informações_atualizadas |   Registro  |   atualizado automaticamente pelo sistema    |                   |


| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---               |
| confirmar atualização | Consultar Produtos  | default|
| voltar |   Edição de Produto         |     cancel              |



**Atividade 8- Confirmação de Exclusão**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
|id_produto | Número  |    somente leitura; identifica o produto selecionado      |                   |
| nome_produto |   Texto               |     somente leitura           |                   |
|confirmação      |Seleção única  |obrigatório; opções: confirmar ou cancelar |                |


| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---               |
| confirmar exclusão | Inativação do Produto  | default |
|cancelar  |     Consultar Produtos      |     cancel              |


**Atividade 9 - Inativação do Produto **

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
|id_produto |Número |  somente leitura; identifica o produto              |                   |
| status  |     Texto     |     atualizado automaticamente para inativo    |   Inativo                |


| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---               |
|confirmar inativação| Consultar Produtos| default |
| cancelar  |    Consultar Produtos               |     cancel              |




### Exemplos anteriores

[PROCESSO 1 - Nome do Processo](./processos/processo-1-nome-do-processo.md "Detalhamento do Processo 1.")

[PROCESSO 2 - Nome do Processo](./processos/processo-2-nome-do-processo.md "Detalhamento do Processo 2.")
