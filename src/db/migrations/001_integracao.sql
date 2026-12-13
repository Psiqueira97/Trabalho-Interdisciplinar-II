
ALTER TABLE PRODUTO
  ADD COLUMN descricao VARCHAR(255) NULL,
  ADD COLUMN codigo_barras VARCHAR(50) NULL UNIQUE,
  ADD COLUMN custo DECIMAL(10,2) NULL;
ALTER TABLE VENDA ADD COLUMN desconto DECIMAL(10,2) NOT NULL DEFAULT 0;
ALTER TABLE PAGAMENTO
  ADD COLUMN valor_recebido DECIMAL(10,2) NULL,
  ADD COLUMN troco DECIMAL(10,2) NOT NULL DEFAULT 0;

CREATE TABLE ESTOQUE (
  id_produto INT NOT NULL,
  quantidade_atual DECIMAL(10,3) NOT NULL DEFAULT 0,
  estoque_minimo DECIMAL(10,3) NOT NULL DEFAULT 0,
  PRIMARY KEY (id_produto),
  CONSTRAINT ck_estoque_atual CHECK (quantidade_atual >= 0),
  CONSTRAINT ck_estoque_minimo CHECK (estoque_minimo >= 0),
  CONSTRAINT fk_estoque_produto FOREIGN KEY (id_produto) REFERENCES PRODUTO(id_produto)
);
CREATE TABLE MOVIMENTACAO_ESTOQUE (
  id_movimentacao_estoque INT AUTO_INCREMENT PRIMARY KEY,
  tipo VARCHAR(10) NOT NULL,
  quantidade DECIMAL(10,3) NOT NULL,
  motivo VARCHAR(150) NOT NULL,
  data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_produto INT NOT NULL,
  id_usuario INT NOT NULL,
  CONSTRAINT ck_mov_estoque_tipo CHECK (tipo IN ('Entrada','Saida','Ajuste')),
  CONSTRAINT ck_mov_estoque_quantidade CHECK (quantidade > 0),
  CONSTRAINT fk_mov_estoque_produto FOREIGN KEY (id_produto) REFERENCES PRODUTO(id_produto),
  CONSTRAINT fk_mov_estoque_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIO(id_usuario)
);
CREATE TABLE CONFIGURACAO (
  chave_configuracao VARCHAR(60) PRIMARY KEY,
  valor VARCHAR(255) NOT NULL,
  descricao VARCHAR(150) NULL
);

INSERT IGNORE INTO PERFIL (nome_perfil,descricao) VALUES
  ('Administrador','Acesso completo'), ('Gerente','Gestão e autorizações'), ('Caixa','Operação de vendas'), ('Estoque','Consulta e movimentação de estoque');
INSERT IGNORE INTO FORMA_PAGAMENTO (nome_forma) VALUES ('Dinheiro'),('Pix'),('Crédito'),('Débito'),('Fiado');
INSERT IGNORE INTO CAIXA (descricao) VALUES ('Caixa principal');
INSERT IGNORE INTO CONFIGURACAO (chave_configuracao,valor,descricao) VALUES
  ('nome_padaria','Panificadora Trindade','Nome apresentado no sistema'),
  ('alerta_estoque','true','Exibir produtos abaixo do mínimo');

-- Crie o administrador por meio do endpoint/script de seed com senha em hash bcrypt;
-- nunca cadastre senha em texto puro neste arquivo.
