# 7. Métricas por Indicadores do Negócio

As métricas do sistema Padaria Trindade foram definidas para acompanhar o desempenho das operações da panificadora, permitindo avaliar os resultados das vendas, o controle de estoque e as movimentações financeiras.

Os indicadores utilizam informações armazenadas no banco de dados, possibilitando consultas e análises sobre as atividades realizadas.

## 7.1. Indicadores de Vendas

| Indicador | Objetivo | Descrição | Fonte de dados | Fórmula de cálculo |
|---|---|---|---|---|
| Faturamento diário | Acompanhar o desempenho financeiro | Soma dos valores das vendas finalizadas no dia | VENDA, ITEM_VENDA e PAGAMENTO | Soma dos valores das vendas finalizadas |
| Quantidade de vendas | Acompanhar o volume de operações | Quantidade de vendas finalizadas no período | VENDA | Contagem de vendas finalizadas |
| Ticket médio | Avaliar o valor médio das compras | Valor médio de cada venda realizada | VENDA e ITEM_VENDA | Faturamento total / quantidade de vendas |

## 7.2. Indicadores de Estoque

| Indicador | Objetivo | Descrição | Fonte de dados | Fórmula de cálculo |
|---|---|---|---|---|
| Produtos com estoque baixo | Identificar a necessidade de reposição | Quantidade de produtos abaixo ou no limite mínimo | PRODUTO e ESTOQUE | Contagem dos produtos com quantidade atual menor ou igual ao mínimo |
| Produtos sem estoque | Identificar produtos indisponíveis | Quantidade de produtos com saldo igual a zero | ESTOQUE | Contagem de produtos com quantidade atual igual a zero |
| Movimentações de estoque | Acompanhar entradas e saídas | Quantidade de movimentações realizadas em determinado período | MOVIMENTACAO_ESTOQUE | Contagem das movimentações registradas |

## 7.3. Indicadores Financeiros

| Indicador | Objetivo | Descrição | Fonte de dados | Fórmula de cálculo |
|---|---|---|---|---|
| Valor esperado no caixa | Acompanhar o saldo financeiro | Valor que deveria estar disponível no caixa no fechamento | TURNO, PAGAMENTO, MOVIMENTACAO e FECHAMENTO_CAIXA | Fundo de troco + recebimentos em dinheiro + suprimentos - sangrias |
| Divergência de caixa | Identificar diferenças financeiras | Diferença entre o valor contado e o esperado | FECHAMENTO_CAIXA | Valor contado - valor esperado |
| Taxa de divergência | Acompanhar a frequência de diferenças | Percentual de fechamentos com divergência | FECHAMENTO_CAIXA | (Fechamentos com divergência / total de fechamentos) × 100 |

## 7.4. Considerações sobre os Indicadores

Os indicadores permitem acompanhar informações importantes para a administração da panificadora.

O faturamento e a quantidade de vendas ajudam a avaliar o desempenho comercial. Os indicadores de estoque auxiliam na identificação de produtos que precisam de reposição. Já os indicadores financeiros permitem acompanhar as movimentações do caixa e identificar diferenças durante o fechamento.

Dessa forma, as métricas contribuem para uma gestão mais organizada e baseada em informações registradas pelo sistema.
