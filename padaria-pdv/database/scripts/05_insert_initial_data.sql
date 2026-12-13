USE padaria_pdv;

INSERT IGNORE INTO PERFIL (nome_perfil, descricao) VALUES
('Administrador', 'Acesso completo ao sistema'),
('Gerente', 'Gerenciamento da padaria e autorizacoes'),
('Caixa', 'Operacoes de caixa e vendas'),
('Estoque', 'Gerenciamento de produtos e estoque');

INSERT IGNORE INTO FORMA_PAGAMENTO (nome_forma) VALUES
('Dinheiro'),
('Pix'),
('Credito'),
('Debito'),
('Fiado');

INSERT IGNORE INTO CAIXA (descricao, limite_sangria) VALUES
('Caixa principal', 200.00);

INSERT IGNORE INTO CONFIGURACAO (chave, valor, descricao) VALUES
('nome_padaria', 'Panificadora Trindade', 'Nome do estabelecimento'),
('alerta_estoque', '1', 'Ativa alertas de estoque baixo');

