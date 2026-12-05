// Importa a conexão com o banco de dados.
const { con } = require("../config/database");

// Lista todos os usuários sem mostrar as senhas.
const listarUsuarios = async () => {
  const [usuarios] = await con.query(
    "SELECT id_usuario, nome, email, telefone FROM usuario"
  );

  return usuarios;
};

// Busca um usuário pelo ID, sem retornar a senha.
const buscarUsuarioPorId = async (id) => {
  const [usuarios] = await con.query(
    `SELECT id_usuario, nome, email, telefone
     FROM usuario
     WHERE id_usuario = ?`,
    [id]
  );

  return usuarios[0] || null;
};

// Busca um usuário pelo e-mail, incluindo o hash da senha.
// Essa função será utilizada no login e na verificação de e-mail.
const buscarUsuarioPorEmail = async (email) => {
  const [usuarios] = await con.query(
    "SELECT * FROM usuario WHERE email = ?",
    [email]
  );

  return usuarios[0] || null;
};

// Cadastra um novo usuário.
const cadastrarUsuario = async (nome, email, senha, telefone) => {
  const [resultado] = await con.query(
    `INSERT INTO usuario (nome, email, senha, telefone)
     VALUES (?, ?, ?, ?)`,
    [nome, email, senha, telefone]
  );

  return resultado.insertId;
};

// Atualiza os dados de um usuário.
const atualizarUsuario = async (id, nome, email, telefone, senha) => {
  let resultado;

  // Atualiza também a senha quando uma nova senha for informada.
  if (senha) {
    [resultado] = await con.query(
      `UPDATE usuario
       SET nome = ?, email = ?, telefone = ?, senha = ?
       WHERE id_usuario = ?`,
      [nome, email, telefone, senha, id]
    );
  } else {
    // Atualiza os dados sem modificar a senha.
    [resultado] = await con.query(
      `UPDATE usuario
       SET nome = ?, email = ?, telefone = ?
       WHERE id_usuario = ?`,
      [nome, email, telefone, id]
    );
  }

  // Verifica a existência somente se nenhuma linha foi alterada.
  if (resultado.affectedRows === 0) {
    const usuario = await buscarUsuarioPorId(id);

    return {
      resultado,
      existe: !!usuario
    };
  }

  return {
    resultado,
    existe: true
  };
};

// Exclui um usuário.
const excluirUsuario = async (id) => {
  const [resultado] = await con.query(
    "DELETE FROM usuario WHERE id_usuario = ?",
    [id]
  );

  return resultado;
};

// Exporta as funções do Model.
module.exports = {
  listarUsuarios,
  buscarUsuarioPorId,
  buscarUsuarioPorEmail,
  cadastrarUsuario,
  atualizarUsuario,
  excluirUsuario
};