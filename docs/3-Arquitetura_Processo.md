# 3. Contexto do Negócio e Arquitetura de Processos

Nesta etapa do trabalho, o objetivo é entender **o mundo real** antes de pensar em código ou telas de software. Aqui documentamos quem sofre com o problema atual, quais são as entradas e saídas do sistema de trabalho e como esse processo se encaixa na engrenagem da Panificadora Trindade.

---

## 3.1. Investigação e Fontes Ouvidas

**Método:** a investigação foi conduzida por meio de entrevistas semiestruturadas com os envolvidos na operação, observação direta do funcionamento do estabelecimento em diferentes horários de movimento e análise dos registros manuais utilizados atualmente (caderno de anotações e comandas de papel).

**Quem foi ouvido:** proprietário do estabelecimento, atendente de balcão, responsável pela produção, responsável pelo caixa e clientes que fazem encomendas.

**A grande dor descoberta:** o processo de caixa apresenta grande dependência de registros e conferências manuais. Durante o atendimento, os produtos e suas respectivas quantidades precisam ser identificados, os valores são calculados e o pagamento é realizado pelo cliente. Quando essas informações não são registradas de maneira padronizada, podem ocorrer erros na soma dos produtos, divergências nos valores recebidos, dificuldades para consultar vendas anteriores e problemas no fechamento do caixa. Além disso, a ausência de um registro centralizado dificulta o acompanhamento das vendas pelo proprietário e aumenta o tempo necessário para conferir as movimentações realizadas durante o dia.

---

## 3.2. Visão Geral do Processo (Entrada, Processo e Saída)

* **Entrada:** produtos selecionados pelo cliente, quantidades, preços cadastrados, informações da venda e forma de pagamento escolhida pelo cliente.
* **Processo:** Operação de Caixa.
* **Saída:** venda registrada, valor total calculado, pagamento confirmado, comprovante ou registro da venda e movimentação financeira armazenada para consulta e fechamento do caixa.

<img width="661" height="123" alt="EX-3 2" src="https://github.com/user-attachments/assets/af51675e-6d07-418e-8d3f-76893c211ace" />



---

## 3.3. Arquitetura de Processos (Do Macro à Tarefa)

1. **Macroprocesso:** Gestão Operacional da Panificadora Trindade.
2. **Processos:** Gestão de Caixa / Gestão de Estoque / Gestão de Vendas no Balcão (o grupo atua sobre a Gestão de Caixa).
3. **Subprocessos:** Abertura do Caixa / Registro da Venda / Cálculo e Conferência do Valor / Recebimento do Pagamento / Finalização da Venda / Fechamento do Caixa.
4. **Atividades:** preparar o caixa para o início do atendimento, identificar os produtos adquiridos pelo cliente, registrar os itens e suas quantidades, calcular o valor total da compra, informar o valor ao cliente, receber o pagamento, conferir o valor recebido, registrar a forma de pagamento, finalizar a venda e realizar a conferência do caixa ao final do período.
5. **Tarefas:** verificar o valor inicial disponível no caixa, identificar o produto vendido, consultar o preço do produto, registrar o produto no sistema, informar a quantidade, calcular o subtotal dos itens, calcular o valor total da compra, informar o total ao cliente, selecionar a forma de pagamento, registrar o valor recebido, calcular o troco quando necessário, confirmar o pagamento, emitir ou registrar o comprovante da venda, atualizar a movimentação do caixa, armazenar o registro da venda e conferir o saldo do caixa no encerramento do expediente.
Hierarquia do Processo

<img width="665" height="244" alt="EX-3 3" src="https://github.com/user-attachments/assets/942534d3-21bd-44bf-83c6-ae8f9b6532a9" />

---

## 3.4. Personas de Negócio e do Sistema

* **Persona 1: A Atendente**
  * **Nome e Perfil:** Camila, 26 anos — Atendente de Balcão.
  * **Papel na Organização:** Responsável pelo atendimento dos clientes, registro dos pedidos e recebimento das solicitações de encomendas.
  * **Dores no Processo Atual (AS-IS):** A atendente realiza parte dos registros manualmente e pode ter dificuldade para consultar rapidamente informações sobre produtos, preços e encomendas. A necessidade de conferir informações em registros diferentes pode aumentar o tempo de atendimento e gerar erros ou retrabalho.
  * **Expectativas no Sistema (TO-BE):** Espera ter acesso rápido às informações dos produtos e conseguir registrar pedidos e encomendas de maneira organizada. O sistema deverá facilitar o atendimento, reduzir erros de registro e permitir que as informações sejam consultadas de forma centralizada.

* **Persona 2: Caixa**
  * **Nome e Perfil:** Mariana Souza, 25 anos — Operadora de Caixa da Panificadora Trindade.
  * **Papel na Organização:** Responsável por registrar as compras dos clientes, receber os pagamentos e finalizar as vendas realizadas no estabelecimento.
  * **Dores no Processo Atual (AS-IS):** O registro manual das vendas pode tornar o atendimento mais demorado e aumentar a possibilidade de erros nos valores ou nos produtos registrados. A falta de informações centralizadas também pode dificultar a conferência das vendas realizadas durante o expediente.
  * **Expectativas no Sistema (TO-BE):** Espera utilizar um sistema que permita registrar os produtos vendidos, calcular o valor da compra e registrar o pagamento de maneira mais rápida e organizada. Também espera que as informações das vendas sejam armazenadas para facilitar futuras consultas e conferências.

* **Persona 3: O Proprietário**
  * **Nome e Perfil:** Roberto, 54 anos — Proprietário da Panificadora Trindade.
  * **Papel na Organização:** Responsável pela administração geral da panificadora, pelo acompanhamento das vendas, controle dos produtos, estoque, encomendas e organização das atividades realizadas pelos funcionários.
  * **Dores no Processo Atual (AS-IS):** O proprietário possui dificuldade para acompanhar todas as informações da panificadora devido à utilização de registros manuais. A consulta de dados sobre produtos, encomendas, estoque e vendas pode ser demorada, além de existir possibilidade de perda de informações, erros de registro e necessidade de realizar conferências manualmente.
  * **Expectativas no Sistema (TO-BE):** Espera utilizar uma solução que centralize as informações da panificadora e facilite o acompanhamento dos produtos, encomendas, estoque e vendas. O sistema deverá permitir uma visão mais organizada das operações, facilitando a tomada de decisões e reduzindo a dependência de registros em papel.

* **Persona 4: A Cliente**
  * **Nome e Perfil:** Dona Márcia, 61 anos — cliente da panificadora, moradora do bairro há décadas.
  * **Papel na Organização:** Consumidora dos produtos oferecidos pela panificadora e responsável pela realização de compras e, quando necessário, encomendas.
  * **Dores no Processo Atual (AS-IS):** Pode enfrentar demora durante o atendimento quando é necessário consultar informações manualmente. Em situações de encomenda, pode existir dificuldade para confirmar os produtos solicitados, valores e datas, principalmente quando as informações são registradas manualmente.
  * **Expectativas no Sistema (TO-BE):** Espera receber um atendimento mais rápido e organizado, com informações corretas sobre produtos, preços e encomendas. Também espera que seus pedidos sejam registrados corretamente e que as informações relacionadas à encomenda sejam facilmente consultadas pelos funcionários.
