-- CREATE --
INSERT INTO produto (id_estabelecimento, id_fornecedor, id_categoria, nome, quantidade, marca, preco_original, data_validade) 
VALUES (1, 1, 1, 'Leite Integral 1L', 50, 'Laticínios Vale', 6.50, '2026-12-05');

-- SELECT --
SELECT * FROM produto WHERE id_produto = 1;

-- UPDATE --
UPDATE produto 
SET quantidade = 45, preco_original = 6.20 
WHERE id_produto = 1;

-- DELETE --
DELETE FROM produto WHERE id_produto = 1;
