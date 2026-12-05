// Importa as funções do Model de estabelecimentos.
const estabelecimentoModel = require("../models/estabelecimentoModel");

// Lista todos os estabelecimentos.
const listarEstabelecimentos = async (req, res) => {
  try {
    const estabelecimentos = await estabelecimentoModel.listarEstabelecimentos();

    return res.status(200).json(estabelecimentos);
  } catch (erro) {
    console.error("Erro ao listar estabelecimentos:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao listar estabelecimentos."
    });
  }
};

// Busca um estabelecimento pelo ID.
const buscarEstabelecimentoPorId = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        mensagem: "ID do estabelecimento inválido."
      });
    }

    const estabelecimento =
      await estabelecimentoModel.buscarEstabelecimentoPorId(id);

    if (!estabelecimento) {
      return res.status(404).json({
        mensagem: "Estabelecimento não encontrado."
      });
    }

    return res.status(200).json(estabelecimento);
  } catch (erro) {
    console.error("Erro ao buscar estabelecimento:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao buscar estabelecimento."
    });
  }
};

// Cadastra um novo estabelecimento.
const cadastrarEstabelecimento = async (req, res) => {
  try {
    const { nome, endereco, telefone } = req.body || {};

    if (typeof nome !== "string" || !nome.trim()) {
      return res.status(400).json({
        mensagem: "O nome do estabelecimento é obrigatório."
      });
    }

    if (nome.trim().length > 100) {
      return res.status(400).json({
        mensagem: "O nome deve possuir no máximo 100 caracteres."
      });
    }

    if (
      endereco !== undefined &&
      endereco !== null &&
      typeof endereco !== "string"
    ) {
      return res.status(400).json({
        mensagem: "O endereço deve ser um texto válido."
      });
    }

    if (endereco && endereco.trim().length > 200) {
      return res.status(400).json({
        mensagem: "O endereço deve possuir no máximo 200 caracteres."
      });
    }

    if (
      telefone !== undefined &&
      telefone !== null &&
      typeof telefone !== "string"
    ) {
      return res.status(400).json({
        mensagem: "O telefone deve ser um texto válido."
      });
    }

    if (telefone && telefone.trim().length > 20) {
      return res.status(400).json({
        mensagem: "O telefone deve possuir no máximo 20 caracteres."
      });
    }

    const estabelecimento =
      await estabelecimentoModel.cadastrarEstabelecimento(
        nome.trim(),
        endereco?.trim() || null,
        telefone?.trim() || null
      );

    return res.status(201).json({
      mensagem: "Estabelecimento cadastrado com sucesso!",
      estabelecimento
    });
  } catch (erro) {
    console.error("Erro ao cadastrar estabelecimento:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar estabelecimento."
    });
  }
};

// Atualiza um estabelecimento existente.
const atualizarEstabelecimento = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nome, endereco, telefone } = req.body || {};

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        mensagem: "ID do estabelecimento inválido."
      });
    }

    if (typeof nome !== "string" || !nome.trim()) {
      return res.status(400).json({
        mensagem: "O nome do estabelecimento é obrigatório."
      });
    }

    if (nome.trim().length > 100) {
      return res.status(400).json({
        mensagem: "O nome deve possuir no máximo 100 caracteres."
      });
    }

    if (
      endereco !== undefined &&
      endereco !== null &&
      typeof endereco !== "string"
    ) {
      return res.status(400).json({
        mensagem: "O endereço deve ser um texto válido."
      });
    }

    if (endereco && endereco.trim().length > 200) {
      return res.status(400).json({
        mensagem: "O endereço deve possuir no máximo 200 caracteres."
      });
    }

    if (
      telefone !== undefined &&
      telefone !== null &&
      typeof telefone !== "string"
    ) {
      return res.status(400).json({
        mensagem: "O telefone deve ser um texto válido."
      });
    }

    if (telefone && telefone.trim().length > 20) {
      return res.status(400).json({
        mensagem: "O telefone deve possuir no máximo 20 caracteres."
      });
    }

    const resultado =
      await estabelecimentoModel.atualizarEstabelecimento(
        id,
        nome.trim(),
        endereco?.trim() || null,
        telefone?.trim() || null
      );

    if (!resultado.existe) {
      return res.status(404).json({
        mensagem: "Estabelecimento não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Estabelecimento atualizado com sucesso!"
    });
  } catch (erro) {
    console.error("Erro ao atualizar estabelecimento:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar estabelecimento."
    });
  }
};

// Exclui um estabelecimento.
const excluirEstabelecimento = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        mensagem: "ID do estabelecimento inválido."
      });
    }

    const resultado =
      await estabelecimentoModel.excluirEstabelecimento(id);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Estabelecimento não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Estabelecimento excluído com sucesso!"
    });
  } catch (erro) {
    console.error("Erro ao excluir estabelecimento:", erro.message);

    if (
      erro.code === "ER_ROW_IS_REFERENCED_2" ||
      erro.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensagem: "Não é possível excluir este estabelecimento porque existem produtos vinculados a ele."
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao excluir estabelecimento."
    });
  }
};

// Exporta as funções do Controller.
module.exports = {
  listarEstabelecimentos,
  buscarEstabelecimentoPorId,
  cadastrarEstabelecimento,
  atualizarEstabelecimento,
  excluirEstabelecimento
};