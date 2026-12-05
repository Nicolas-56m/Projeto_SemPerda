// Importa a conexão com o banco de dados.
const { con } = require("../config/database");

// Lista todos os estabelecimentos cadastrados.
const listarEstabelecimentos = async () => {
  const [resultado] = await con.query(
    "SELECT * FROM estabelecimento ORDER BY id_estabelecimento DESC"
  );

  return resultado;
};

// Busca um estabelecimento pelo ID.
const buscarEstabelecimentoPorId = async (id) => {
  const [resultado] = await con.query(
    "SELECT * FROM estabelecimento WHERE id_estabelecimento = ?",
    [id]
  );

  return resultado[0] || null;
};

// Cadastra um novo estabelecimento.
const cadastrarEstabelecimento = async (nome, endereco, telefone) => {
  const [resultado] = await con.query(
    "INSERT INTO estabelecimento (nome, endereco, telefone) VALUES (?, ?, ?)",
    [nome, endereco, telefone]
  );

  return {
    id_estabelecimento: resultado.insertId,
    nome,
    endereco,
    telefone
  };
};

// Atualiza um estabelecimento existente.
const atualizarEstabelecimento = async (id, nome, endereco, telefone) => {
  const [resultado] = await con.query(
    "UPDATE estabelecimento SET nome = ?, endereco = ?, telefone = ? WHERE id_estabelecimento = ?",
    [nome, endereco, telefone, id]
  );

  if (resultado.affectedRows === 0) {
    const estabelecimento = await buscarEstabelecimentoPorId(id);

    return {
      resultado,
      existe: !!estabelecimento
    };
  }

  return {
    resultado,
    existe: true
  };
};

// Exclui um estabelecimento.
const excluirEstabelecimento = async (id) => {
  const [resultado] = await con.query(
    "DELETE FROM estabelecimento WHERE id_estabelecimento = ?",
    [id]
  );

  return resultado;
};

// Exporta as funções do Model.
module.exports = {
  listarEstabelecimentos,
  buscarEstabelecimentoPorId,
  cadastrarEstabelecimento,
  atualizarEstabelecimento,
  excluirEstabelecimento
};