// Importa as funções do Model de ONGs.
const ongModel = require("../models/ongModel");

// Valida o ID recebido pela requisição.
const validarId = (id) => {
  const numero = Number(id);

  return Number.isSafeInteger(numero) && numero > 0;
};

// Valida os dados enviados para cadastro ou atualização.
const validarDadosOng = (dados) => {
  const { nome, endereco, telefone, email } = dados || {};

  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    typeof endereco !== "string" ||
    !endereco.trim() ||
    typeof telefone !== "string" ||
    !telefone.trim() ||
    typeof email !== "string" ||
    !email.trim()
  ) {
    return false;
  }

  if (
    nome.trim().length > 100 ||
    endereco.trim().length > 200 ||
    telefone.trim().length > 20 ||
    email.trim().length > 100
  ) {
    return false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return false;
  }

  return true;
};

// Lista todas as ONGs.
const listarOngs = async (req, res) => {
  try {
    const ongs = await ongModel.listarOngs();

    return res.status(200).json(ongs);
  } catch (erro) {
    console.error("Erro ao listar ONGs:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao listar ONGs."
    });
  }
};

// Busca uma ONG pelo ID.
const buscarOngPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const ong = await ongModel.buscarOngPorId(Number(id));

    if (!ong) {
      return res.status(404).json({
        mensagem: "ONG não encontrada."
      });
    }

    return res.status(200).json(ong);
  } catch (erro) {
    console.error("Erro ao buscar ONG:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao buscar ONG."
    });
  }
};

// Cadastra uma nova ONG.
const cadastrarOng = async (req, res) => {
  try {
    if (!validarDadosOng(req.body)) {
      return res.status(400).json({
        mensagem: "Informe nome, endereço, telefone e e-mail válidos."
      });
    }

    const { nome, endereco, telefone, email } = req.body;

    const ong = await ongModel.cadastrarOng(
      nome.trim(),
      endereco.trim(),
      telefone.trim(),
      email.trim()
    );

    return res.status(201).json({
      mensagem: "ONG cadastrada com sucesso.",
      ong
    });
  } catch (erro) {
    console.error("Erro ao cadastrar ONG:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar ONG."
    });
  }
};

// Atualiza os dados de uma ONG.
const atualizarOng = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    if (!validarDadosOng(req.body)) {
      return res.status(400).json({
        mensagem: "Informe nome, endereço, telefone e e-mail válidos."
      });
    }

    const { nome, endereco, telefone, email } = req.body;

    const resultado = await ongModel.atualizarOng(
      Number(id),
      nome.trim(),
      endereco.trim(),
      telefone.trim(),
      email.trim()
    );

    if (!resultado.existe) {
      return res.status(404).json({
        mensagem: "ONG não encontrada."
      });
    }

    return res.status(200).json({
      mensagem: "ONG atualizada com sucesso."
    });
  } catch (erro) {
    console.error("Erro ao atualizar ONG:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar ONG."
    });
  }
};

// Exclui uma ONG.
const excluirOng = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const resultado = await ongModel.excluirOng(Number(id));

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "ONG não encontrada."
      });
    }

    return res.status(200).json({
      mensagem: "ONG excluída com sucesso."
    });
  } catch (erro) {
    console.error("Erro ao excluir ONG:", erro.message);

    if (
      erro.code === "ER_ROW_IS_REFERENCED_2" ||
      erro.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensagem: "Não é possível excluir esta ONG porque existem doações vinculadas a ela."
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao excluir ONG."
    });
  }
};

// Exporta as funções do Controller.
module.exports = {
  listarOngs,
  buscarOngPorId,
  cadastrarOng,
  atualizarOng,
  excluirOng
};