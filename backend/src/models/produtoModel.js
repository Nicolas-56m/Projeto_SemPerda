// Importa a conexão com o MySQL.
const { con } = require("../config/database");

// Lista todos os produtos.
const listarProdutos = async () => {
  const [produtos] = await con.query(
    "SELECT * FROM produto ORDER BY id_produto DESC"
  );

  return produtos;
};

// Cadastra um novo produto.
const cadastrarProduto = async (produto) => {
  const {
    id_estabelecimento,
    id_fornecedor,
    id_categoria,
    nome,
    quantidade,
    marca,
    preco_original,
    data_validade
  } = produto;

  // O data_cadastro é preenchido automaticamente pelo MySQL.
  const [resultado] = await con.query(
    `INSERT INTO produto
    (id_estabelecimento, id_fornecedor, id_categoria, nome, quantidade, marca, preco_original, data_validade)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id_estabelecimento,
      id_fornecedor ?? null,
      id_categoria,
      nome,
      quantidade ?? 0,
      marca ?? null,
      preco_original,
      data_validade
    ]
  );

  return resultado;
};

// Atualiza os dados de um produto.
const atualizarProduto = async (id, produto) => {
  const {
    id_estabelecimento,
    id_fornecedor,
    id_categoria,
    nome,
    quantidade,
    marca,
    preco_original,
    data_validade
  } = produto;

  const [resultado] = await con.query(
    `UPDATE produto SET
    id_estabelecimento = ?,
    id_fornecedor = ?,
    id_categoria = ?,
    nome = ?,
    quantidade = ?,
    marca = ?,
    preco_original = ?,
    data_validade = ?
    WHERE id_produto = ?`,
    [
      id_estabelecimento,
      id_fornecedor ?? null,
      id_categoria,
      nome,
      quantidade ?? 0,
      marca ?? null,
      preco_original,
      data_validade,
      id
    ]
  );

  // Se nenhuma linha foi alterada, verifica se o produto existe.
  if (resultado.affectedRows === 0) {
    const [produtos] = await con.query(
      "SELECT id_produto FROM produto WHERE id_produto = ?",
      [id]
    );

    return {
      resultado,
      existe: produtos.length > 0
    };
  }

  // Se houve alteração, o produto certamente existe.
  return {
    resultado,
    existe: true
  };
};

// Exclui um produto.
const excluirProduto = async (id) => {
  const [resultado] = await con.query(
    "DELETE FROM produto WHERE id_produto = ?",
    [id]
  );

  return resultado;
};

// Exporta as funções para o Controller utilizar.
module.exports = {
  listarProdutos,
  cadastrarProduto,
  atualizarProduto,
  excluirProduto
};