USE padaria_pdv;

DELIMITER $$

CREATE TRIGGER trg_valida_sangria
BEFORE INSERT ON MOVIMENTACAO
FOR EACH ROW
BEGIN
    DECLARE limite DECIMAL(10,2);
    DECLARE perfil_autorizador VARCHAR(30);
    DECLARE status_autorizador VARCHAR(10);

    SELECT C.limite_sangria
    INTO limite
    FROM TURNO T
    INNER JOIN CAIXA C
        ON T.id_caixa = C.id_caixa
    WHERE T.id_turno = NEW.id_turno;

    IF NEW.tipo = 'Sangria' AND NEW.valor > limite THEN

        IF NEW.id_usuario_autorizador IS NULL THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Sangria acima do limite exige autorizacao de gerente';
        END IF;

        SELECT P.nome_perfil, U.status
        INTO perfil_autorizador, status_autorizador
        FROM USUARIO U
        INNER JOIN PERFIL P
            ON U.id_perfil = P.id_perfil
        WHERE U.id_usuario = NEW.id_usuario_autorizador;

        IF perfil_autorizador <> 'Gerente'
           OR status_autorizador <> 'Ativo' THEN

            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Autorizador precisa ser um gerente ativo';
        END IF;

    END IF;
END$$

DELIMITER ;