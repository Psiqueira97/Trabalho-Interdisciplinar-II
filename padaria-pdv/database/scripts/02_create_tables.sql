USE padaria_pdv;
CREATE TABLE PERFIL (
    id_perfil INT NOT NULL AUTO_INCREMENT,
    nome_perfil VARCHAR(30) NOT NULL,
    descricao VARCHAR(150),

    CONSTRAINT pk_perfil PRIMARY KEY (id_perfil),
    CONSTRAINT uq_perfil_nome UNIQUE (nome_perfil)
);

CREATE TABLE USUARIO (
    id_usuario INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    login VARCHAR(30) NOT NULL,
    senha VARCHAR(255) NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'Ativo',
    data_cadastro DATE NOT NULL,
    id_perfil INT NOT NULL,

    CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
    CONSTRAINT uq_usuario_login UNIQUE (login),
    CONSTRAINT ck_usuario_status CHECK (status IN ('Ativo', 'Inativo')),

    CONSTRAINT fk_usuario_perfil FOREIGN KEY (id_perfil)
        REFERENCES PERFIL (id_perfil)
);


CREATE TABLE CAIXA (
    id_caixa INT NOT NULL AUTO_INCREMENT,
    descricao VARCHAR(50) NOT NULL,
    limite_sangria DECIMAL(10,2) NOT NULL DEFAULT 200.00,
    status VARCHAR(10) NOT NULL DEFAULT 'Ativo',

    CONSTRAINT pk_caixa PRIMARY KEY (id_caixa),
    CONSTRAINT uq_caixa_descricao UNIQUE (descricao),
    CONSTRAINT ck_caixa_limite CHECK (limite_sangria >= 0),
    CONSTRAINT ck_caixa_status CHECK (status IN ('Ativo', 'Inativo'))
);

CREATE TABLE TURNO (
    id_turno INT NOT NULL AUTO_INCREMENT,
    data_hora_abertura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_hora_fechamento DATETIME,
    valor_fundo_troco DECIMAL(10,2) NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'Aberto',
    id_caixa INT NOT NULL,
    id_usuario INT NOT NULL,

    caixa_aberto INT AS (
        CASE WHEN status = 'Aberto' THEN id_caixa END
    ) STORED,

    CONSTRAINT pk_turno PRIMARY KEY (id_turno),
    CONSTRAINT uq_turno_caixa_aberto UNIQUE (caixa_aberto),
    CONSTRAINT ck_turno_fundo CHECK (valor_fundo_troco >= 0),
    CONSTRAINT ck_turno_status CHECK (status IN ('Aberto', 'Fechado')),
    CONSTRAINT ck_turno_fechado CHECK (
        status <> 'Fechado' OR data_hora_fechamento IS NOT NULL
    ),
    CONSTRAINT ck_turno_datas CHECK (
        data_hora_fechamento IS NULL
        OR data_hora_fechamento >= data_hora_abertura
    ),

    CONSTRAINT fk_turno_caixa FOREIGN KEY (id_caixa)
        REFERENCES CAIXA (id_caixa),

    CONSTRAINT fk_turno_usuario FOREIGN KEY (id_usuario)
        REFERENCES USUARIO (id_usuario)
);


CREATE TABLE MOVIMENTACAO (
    id_movimentacao INT NOT NULL AUTO_INCREMENT,
    tipo VARCHAR(10) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    motivo VARCHAR(150) NOT NULL,
    data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_turno INT NOT NULL,
    id_usuario_autorizador INT,

    CONSTRAINT pk_movimentacao PRIMARY KEY (id_movimentacao),
    CONSTRAINT ck_mov_tipo CHECK (tipo IN ('Sangria', 'Suprimento')),
    CONSTRAINT ck_mov_valor CHECK (valor > 0),

    CONSTRAINT fk_mov_turno FOREIGN KEY (id_turno)
        REFERENCES TURNO (id_turno),

    CONSTRAINT fk_mov_autorizador FOREIGN KEY (id_usuario_autorizador)
        REFERENCES USUARIO (id_usuario)
);


CREATE TABLE CATEGORIA_PRODUTO (
    id_categoria INT NOT NULL AUTO_INCREMENT,
    nome_categoria VARCHAR(50) NOT NULL,

    CONSTRAINT pk_categoria_produto PRIMARY KEY (id_categoria),
    CONSTRAINT uq_categoria_nome UNIQUE (nome_categoria)
);

CREATE TABLE PRODUTO (
    id_produto INT NOT NULL AUTO_INCREMENT,
    nome_produto VARCHAR(100) NOT NULL,
    unidade_venda CHAR(2) NOT NULL,
    preco_venda DECIMAL(10,2) NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'Ativo',
    id_categoria INT NOT NULL,

    CONSTRAINT pk_produto PRIMARY KEY (id_produto),
    CONSTRAINT uq_produto_nome UNIQUE (nome_produto),
    CONSTRAINT ck_produto_unidade CHECK (unidade_venda IN ('UN', 'KG')),
    CONSTRAINT ck_produto_preco CHECK (preco_venda >= 0),
    CONSTRAINT ck_produto_status CHECK (status IN ('Ativo', 'Inativo')),

    CONSTRAINT fk_produto_categoria FOREIGN KEY (id_categoria)
        REFERENCES CATEGORIA_PRODUTO (id_categoria)
);

CREATE TABLE FORMA_PAGAMENTO (
    id_forma INT NOT NULL AUTO_INCREMENT,
    nome_forma VARCHAR(30) NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'Ativo',

    CONSTRAINT pk_forma_pagamento PRIMARY KEY (id_forma),
    CONSTRAINT uq_forma_nome UNIQUE (nome_forma),
    CONSTRAINT ck_forma_status CHECK (status IN ('Ativo', 'Inativo'))
);

CREATE TABLE CLIENTE (
    id_cliente INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    cpf CHAR(11),
    telefone VARCHAR(20) NOT NULL,
    limite_credito DECIMAL(10,2) NOT NULL DEFAULT 0,
    status VARCHAR(10) NOT NULL DEFAULT 'Ativo',

    CONSTRAINT pk_cliente PRIMARY KEY (id_cliente),
    CONSTRAINT uq_cliente_cpf UNIQUE (cpf),
    CONSTRAINT ck_cliente_limite CHECK (limite_credito >= 0),
    CONSTRAINT ck_cliente_status CHECK (status IN ('Ativo', 'Inativo'))
);

CREATE TABLE VENDA (
    id_venda INT NOT NULL AUTO_INCREMENT,
    data_venda DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(15) NOT NULL DEFAULT 'Aberta',
    motivo_cancelamento VARCHAR(255),
    desconto DECIMAL(10,2) NOT NULL DEFAULT 0,
    id_turno INT NOT NULL,
    id_cliente INT,
    id_usuario_autorizador INT,

    CONSTRAINT pk_venda PRIMARY KEY (id_venda),

    CONSTRAINT ck_venda_status
        CHECK (status IN ('Aberta', 'Finalizada', 'Cancelada')),

    CONSTRAINT ck_venda_desconto
        CHECK (desconto >= 0),

    CONSTRAINT ck_venda_cancelamento
        CHECK (
            status <> 'Cancelada'
            OR (
                motivo_cancelamento IS NOT NULL
                AND id_usuario_autorizador IS NOT NULL
            )
        ),

    CONSTRAINT fk_venda_turno
        FOREIGN KEY (id_turno)
        REFERENCES TURNO (id_turno),

    CONSTRAINT fk_venda_cliente
        FOREIGN KEY (id_cliente)
        REFERENCES CLIENTE (id_cliente),

    CONSTRAINT fk_venda_autorizador
        FOREIGN KEY (id_usuario_autorizador)
        REFERENCES USUARIO (id_usuario)
);

CREATE TABLE ITEM_VENDA (
    id_item INT NOT NULL AUTO_INCREMENT,
    quantidade DECIMAL(10,3) NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'Ativo',
    id_venda INT NOT NULL,
    id_produto INT NOT NULL,
    id_usuario_autorizador INT,

    CONSTRAINT pk_item_venda PRIMARY KEY (id_item),

    CONSTRAINT ck_item_quantidade
        CHECK (quantidade > 0),

    CONSTRAINT ck_item_preco
        CHECK (preco_unitario >= 0),

    CONSTRAINT ck_item_status
        CHECK (status IN ('Ativo', 'Cancelado')),

    CONSTRAINT ck_item_cancelamento
        CHECK (
            status <> 'Cancelado'
            OR id_usuario_autorizador IS NOT NULL
        ),

    CONSTRAINT fk_item_venda_venda
        FOREIGN KEY (id_venda)
        REFERENCES VENDA (id_venda),

    CONSTRAINT fk_item_venda_produto
        FOREIGN KEY (id_produto)
        REFERENCES PRODUTO (id_produto),

    CONSTRAINT fk_item_venda_autorizador
        FOREIGN KEY (id_usuario_autorizador)
        REFERENCES USUARIO (id_usuario)
);

CREATE TABLE PAGAMENTO (
    id_pagamento INT NOT NULL AUTO_INCREMENT,
    valor DECIMAL(10,2) NOT NULL,
    valor_recebido DECIMAL(10,2),
    troco DECIMAL(10,2) NOT NULL DEFAULT 0,
    id_venda INT NOT NULL,
    id_forma INT NOT NULL,

    CONSTRAINT pk_pagamento PRIMARY KEY (id_pagamento),

    CONSTRAINT ck_pagamento_valor
        CHECK (valor > 0),

    CONSTRAINT ck_pagamento_troco
        CHECK (troco >= 0),

    CONSTRAINT fk_pagamento_venda
        FOREIGN KEY (id_venda)
        REFERENCES VENDA (id_venda),

    CONSTRAINT fk_pagamento_forma
        FOREIGN KEY (id_forma)
        REFERENCES FORMA_PAGAMENTO (id_forma)
);

CREATE TABLE RECEBIMENTO_FIADO (
    id_recebimento INT NOT NULL AUTO_INCREMENT,
    data_recebimento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valor DECIMAL(10,2) NOT NULL,
    id_cliente INT NOT NULL,
    id_turno INT NOT NULL,
    id_forma INT NOT NULL,

    CONSTRAINT pk_recebimento_fiado
        PRIMARY KEY (id_recebimento),

    CONSTRAINT ck_recebimento_valor
        CHECK (valor > 0),

    CONSTRAINT fk_recebimento_cliente
        FOREIGN KEY (id_cliente)
        REFERENCES CLIENTE (id_cliente),

    CONSTRAINT fk_recebimento_turno
        FOREIGN KEY (id_turno)
        REFERENCES TURNO (id_turno),

    CONSTRAINT fk_recebimento_forma
        FOREIGN KEY (id_forma)
        REFERENCES FORMA_PAGAMENTO (id_forma)
);

CREATE TABLE FECHAMENTO (
    id_fechamento INT NOT NULL AUTO_INCREMENT,
    data_fechamento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valor_esperado DECIMAL(10,2) NOT NULL,
    valor_contado DECIMAL(10,2) NOT NULL,
    diferenca DECIMAL(10,2)
        GENERATED ALWAYS AS (valor_contado - valor_esperado) STORED,
    justificativa VARCHAR(255),
    id_turno INT NOT NULL,
    id_usuario_gerente INT,

    CONSTRAINT pk_fechamento PRIMARY KEY (id_fechamento),

    CONSTRAINT uq_fechamento_turno UNIQUE (id_turno),

    CONSTRAINT ck_fechamento_esperado
        CHECK (valor_esperado >= 0),

    CONSTRAINT ck_fechamento_contado
        CHECK (valor_contado >= 0),

    CONSTRAINT ck_fechamento_diferenca
        CHECK (
            diferenca = 0
            OR (
                justificativa IS NOT NULL
                AND id_usuario_gerente IS NOT NULL
            )
        ),

    CONSTRAINT fk_fechamento_turno
        FOREIGN KEY (id_turno)
        REFERENCES TURNO (id_turno),

    CONSTRAINT fk_fechamento_gerente
        FOREIGN KEY (id_usuario_gerente)
        REFERENCES USUARIO (id_usuario)
);

CREATE TABLE ESTOQUE (
    id_produto INT NOT NULL,
    quantidade_atual DECIMAL(10,3) NOT NULL DEFAULT 0,
    quantidade_minima DECIMAL(10,3) NOT NULL DEFAULT 0,

    CONSTRAINT pk_estoque PRIMARY KEY (id_produto),

    CONSTRAINT ck_estoque_atual
        CHECK (quantidade_atual >= 0),

    CONSTRAINT ck_estoque_minimo
        CHECK (quantidade_minima >= 0),

    CONSTRAINT fk_estoque_produto
        FOREIGN KEY (id_produto)
        REFERENCES PRODUTO (id_produto)
);

CREATE TABLE MOVIMENTACAO_ESTOQUE (
    id_movimentacao INT NOT NULL AUTO_INCREMENT,
    tipo VARCHAR(10) NOT NULL,
    quantidade DECIMAL(10,3) NOT NULL,
    motivo VARCHAR(255) NOT NULL,
    data_movimentacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_produto INT NOT NULL,
    id_usuario INT NOT NULL,

    CONSTRAINT pk_movimentacao_estoque
        PRIMARY KEY (id_movimentacao),

    CONSTRAINT ck_movimentacao_tipo
        CHECK (tipo IN ('Entrada', 'Saida', 'Ajuste')),

    CONSTRAINT ck_movimentacao_quantidade
        CHECK (quantidade > 0),

    CONSTRAINT fk_movimentacao_estoque_produto
        FOREIGN KEY (id_produto)
        REFERENCES PRODUTO (id_produto),

    CONSTRAINT fk_movimentacao_estoque_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES USUARIO (id_usuario)
);

CREATE TABLE CONFIGURACAO (
    chave VARCHAR(50) NOT NULL,
    valor VARCHAR(255) NOT NULL,
    descricao VARCHAR(255),

    CONSTRAINT pk_configuracao PRIMARY KEY (chave)
);

SHOW TABLES;