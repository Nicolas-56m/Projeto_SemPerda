// Importa as funções do Model de usuários.
const usuarioModel = require("../models/usuarioModel");

// Recursos do Node.js para proteger as senhas.
const { randomBytes, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");

const scryptAsync = promisify(scrypt);

// Valida o ID recebido pela requisição.
const validarId = (id) => {
  const numero = Number(id);

  return Number.isSafeInteger(numero) && numero > 0;
};

// Valida os dados do usuário.
const validarDadosUsuario = (dados, exigirSenha = true) => {
  const { nome, email, telefone, senha } = dados || {};

  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof telefone !== "string" ||
    !telefone.trim()
  ) {
    return false;
  }

  // Verifica os limites definidos na tabela do banco.
  if (
    nome.trim().length > 100 ||
    email.trim().length > 100 ||
    telefone.trim().length > 20
  ) {
    return false;
  }

  // Verifica o formato do e-mail.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return false;
  }

  // Exige senha no cadastro.
  if (exigirSenha && typeof senha !== "string") {
    return false;
  }

  // Valida a senha quando ela for obrigatória ou informada.
  if (
    (exigirSenha || senha !== undefined) &&
    (typeof senha !== "string" || senha.length < 8)
  ) {
    return false;
  }

  return true;
};

// Gera um hash seguro para a senha.
const gerarHashSenha = async (senha) => {
  const salt = randomBytes(16).toString("hex");

  const hash = await scryptAsync(senha, salt, 64);

  return `scrypt$${salt}$${hash.toString("hex")}`;
};

// Confere se a senha informada corresponde ao hash armazenado.
const verificarSenha = async (senha, senhaArmazenada) => {
  // Verifica se o hash armazenado é um texto.
  if (typeof senhaArmazenada !== "string") {
    return false;
  }

  const partes = senhaArmazenada.split("$");

  // Verifica a estrutura do hash.
  if (
    partes.length !== 3 ||
    partes[0] !== "scrypt" ||
    !/^[a-f0-9]{32}$/i.test(partes[1]) ||
    !/^[a-f0-9]{128}$/i.test(partes[2])
  ) {
    return false;
  }

  const salt = partes[1];
  const hashArmazenado = Buffer.from(partes[2], "hex");

  const hashInformado = await scryptAsync(
    senha,
    salt,
    64
  );

  return timingSafeEqual(
    hashArmazenado,
    hashInformado
  );
};

// Lista todos os usuários.
const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await usuarioModel.listarUsuarios();

    return res.status(200).json(usuarios);
  } catch (erro) {
    console.error("Erro ao listar usuários:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao listar usuários."
    });
  }
};

// Busca um usuário pelo ID.
const buscarUsuarioPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const usuario = await usuarioModel.buscarUsuarioPorId(Number(id));

    if (!usuario) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    return res.status(200).json(usuario);
  } catch (erro) {
    console.error("Erro ao buscar usuário:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao buscar usuário."
    });
  }
};

// Cadastra um novo usuário.
const cadastrarUsuario = async (req, res) => {
  try {
    if (!validarDadosUsuario(req.body)) {
      return res.status(400).json({
        mensagem: "Informe nome, e-mail, telefone e uma senha com pelo menos 8 caracteres."
      });
    }

    const { nome, email, senha, telefone } = req.body;

    const emailFormatado = email.trim().toLowerCase();

    const usuarioExistente = await usuarioModel.buscarUsuarioPorEmail(
      emailFormatado
    );

    if (usuarioExistente) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    const senhaHash = await gerarHashSenha(senha);

    const id = await usuarioModel.cadastrarUsuario(
      nome.trim(),
      emailFormatado,
      senhaHash,
      telefone.trim()
    );

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso.",
      id_usuario: id
    });
  } catch (erro) {
    console.error("Erro ao cadastrar usuário:", erro.message);

    if (erro.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar usuário."
    });
  }
};

// Realiza o login do usuário.
const loginUsuario = async (req, res) => {
  try {
    const { email, senha } = req.body || {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof senha !== "string" ||
      !senha
    ) {
      return res.status(400).json({
        mensagem: "Informe o e-mail e a senha."
      });
    }

    const usuario = await usuarioModel.buscarUsuarioPorEmail(
      email.trim().toLowerCase()
    );

    if (!usuario) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    const senhaCorreta = await verificarSenha(
      senha,
      usuario.senha
    );

    if (!senhaCorreta) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    return res.status(200).json({
      mensagem: "Login realizado com sucesso.",
      usuario: {
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        email: usuario.email,
        telefone: usuario.telefone
      }
    });
  } catch (erro) {
    console.error("Erro ao realizar login:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao realizar login."
    });
  }
};

// Atualiza os dados de um usuário.
const atualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    if (!validarDadosUsuario(req.body, false)) {
      return res.status(400).json({
        mensagem: "Informe nome, e-mail e telefone válidos. Se informar uma nova senha, ela deve ter pelo menos 8 caracteres."
      });
    }

    const { nome, email, telefone, senha } = req.body;

    const emailFormatado = email.trim().toLowerCase();
    const usuarioId = Number(id);

    // Verifica se o usuário existe.
    const usuarioAtual = await usuarioModel.buscarUsuarioPorId(usuarioId);

    if (!usuarioAtual) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    // Verifica se o e-mail já pertence a outro usuário.
    const usuarioComEmail = await usuarioModel.buscarUsuarioPorEmail(
      emailFormatado
    );

    if (
      usuarioComEmail &&
      usuarioComEmail.id_usuario !== usuarioId
    ) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    // Gera um novo hash somente se uma senha foi enviada.
    const senhaHash = senha
      ? await gerarHashSenha(senha)
      : null;

    const resultado = await usuarioModel.atualizarUsuario(
      usuarioId,
      nome.trim(),
      emailFormatado,
      telefone.trim(),
      senhaHash
    );

    if (!resultado.existe) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Usuário atualizado com sucesso."
    });
  } catch (erro) {
    console.error("Erro ao atualizar usuário:", erro.message);

    if (erro.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar usuário."
    });
  }
};

// Exclui um usuário.
const excluirUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const resultado = await usuarioModel.excluirUsuario(Number(id));

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Usuário excluído com sucesso."
    });
  } catch (erro) {
    console.error("Erro ao excluir usuário:", erro.message);

    if (
      erro.code === "ER_ROW_IS_REFERENCED_2" ||
      erro.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensagem: "Não é possível excluir este usuário porque existem doações vinculadas a ele."
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao excluir usuário."
    });
  }
};

// Exporta as funções do Controller.
module.exports = {
  listarUsuarios,
  buscarUsuarioPorId,
  cadastrarUsuario,
  loginUsuario,
  atualizarUsuario,
  excluirUsuario
};