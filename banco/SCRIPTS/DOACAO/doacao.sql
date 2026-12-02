-- CREATE --
INSERT INTO doacao (id_usuario, id_produto, id_ong, quantidade, data_doacao) 
VALUES (1, 1, 1, 15, '2026-11-18');

-- SELECT --
SELECT * FROM doacao WHERE id_doacao = 1;

-- UPDATE --
UPDATE doacao 
SET quantidade = 20 
WHERE id_doacao = 1;

-- DELETE --
DELETE FROM doacao WHERE id_doacao = 1;
