// Importa a conexão com o banco de dados.
const { con } = require("../config/database");

// Lista todas as categorias cadastradas.
const listarCategorias = async () => {
  const [resultado] = await con.query(
    "SELECT * FROM categoria ORDER BY id_categoria DESC"
  );

  return resultado;
};

// Busca uma categoria pelo seu ID.
const buscarCategoriaPorId = async (id) => {
  const [resultado] = await con.query(
    "SELECT * FROM categoria WHERE id_categoria = ?",
    [id]
  );

  return resultado[0] || null;
};

// Cadastra uma nova categoria.
const cadastrarCategoria = async (nome, descricao) => {
  const [resultado] = await con.query(
    "INSERT INTO categoria (nome, descricao) VALUES (?, ?)",
    [nome, descricao]
  );

  return {
    id_categoria: resultado.insertId,
    nome,
    descricao
  };
};

// Atualiza uma categoria existente.
const atualizarCategoria = async (id, nome, descricao) => {
  const [resultado] = await con.query(
    "UPDATE categoria SET nome = ?, descricao = ? WHERE id_categoria = ?",
    [nome, descricao, id]
  );

  // Se nenhuma linha foi alterada, verifica se a categoria existe.
  if (resultado.affectedRows === 0) {
    const categoria = await buscarCategoriaPorId(id);

    return {
      resultado,
      existe: !!categoria
    };
  }

  // Se houve alteração, a categoria certamente existe.
  return {
    resultado,
    existe: true
  };
};

// Exclui uma categoria.
const excluirCategoria = async (id) => {
  const [resultado] = await con.query(
    "DELETE FROM categoria WHERE id_categoria = ?",
    [id]
  );

  return resultado;
};

// Exporta as funções do Model.
module.exports = {
  listarCategorias,
  buscarCategoriaPorId,
  cadastrarCategoria,
  atualizarCategoria,
  excluirCategoria
};