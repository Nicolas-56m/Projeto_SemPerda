// Importa as funções do Model de categorias.
const categoriaModel = require("../models/categoriaModel");

// Valida se um ID é um número inteiro positivo.
const validarId = (id) => {
  return (
    id !== null &&
    id !== undefined &&
    String(id).trim() !== "" &&
    Number.isSafeInteger(Number(id)) &&
    Number(id) > 0
  );
};

// Lista todas as categorias.
const listarCategorias = async (req, res) => {
  try {
    const categorias = await categoriaModel.listarCategorias();

    return res.status(200).json(categorias);

  } catch (erro) {
    console.error("Erro ao listar categorias:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao listar as categorias."
    });
  }
};

// Busca uma categoria pelo ID.
const buscarCategoriaPorId = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        mensagem: "O ID da categoria é inválido."
      });
    }

    const id = Number(req.params.id);

    const categoria = await categoriaModel.buscarCategoriaPorId(id);

    if (!categoria) {
      return res.status(404).json({
        mensagem: "A categoria desejada não foi encontrada."
      });
    }

    return res.status(200).json(categoria);

  } catch (erro) {
    console.error("Erro ao buscar categoria:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao buscar categoria."
    });
  }
};

// Cadastra uma nova categoria.
const cadastrarCategoria = async (req, res) => {
  try {
    const { nome, descricao } = req.body || {};

    // Valida o nome.
    if (typeof nome !== "string" || !nome.trim()) {
      return res.status(400).json({
        mensagem: "O nome da categoria é obrigatório."
      });
    }

    if (nome.trim().length > 100) {
      return res.status(400).json({
        mensagem: "O nome deve possuir no máximo 100 caracteres."
      });
    }

    // Valida a descrição.
    if (
      descricao !== undefined &&
      descricao !== null &&
      typeof descricao !== "string"
    ) {
      return res.status(400).json({
        mensagem: "A descrição deve ser um texto válido."
      });
    }

    const categoria = await categoriaModel.cadastrarCategoria(
      nome.trim(),
      descricao?.trim() || null
    );

    return res.status(201).json({
      mensagem: "Categoria cadastrada com sucesso!",
      categoria
    });

  } catch (erro) {
    console.error("Erro ao cadastrar categoria:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao cadastrar categoria."
    });
  }
};

// Atualiza uma categoria existente.
const atualizarCategoria = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        mensagem: "O ID da categoria é inválido."
      });
    }

    const id = Number(req.params.id);
    const { nome, descricao } = req.body || {};

    // Valida o nome.
    if (typeof nome !== "string" || !nome.trim()) {
      return res.status(400).json({
        mensagem: "O nome da categoria é obrigatório."
      });
    }

    if (nome.trim().length > 100) {
      return res.status(400).json({
        mensagem: "O nome deve possuir no máximo 100 caracteres."
      });
    }

    // Valida a descrição.
    if (
      descricao !== undefined &&
      descricao !== null &&
      typeof descricao !== "string"
    ) {
      return res.status(400).json({
        mensagem: "A descrição deve ser um texto válido."
      });
    }

    // Atualiza a categoria no banco.
    const resultado = await categoriaModel.atualizarCategoria(
      id,
      nome.trim(),
      descricao?.trim() || null
    );

    // Verifica se a categoria existe.
    if (!resultado.existe) {
      return res.status(404).json({
        mensagem: "Categoria não encontrada."
      });
    }

    return res.status(200).json({
      mensagem: "Categoria atualizada com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao atualizar categoria:", erro.message);

    return res.status(500).json({
      mensagem: "Erro interno ao atualizar categoria."
    });
  }
};

// Exclui uma categoria existente.
const excluirCategoria = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        mensagem: "O ID da categoria é inválido."
      });
    }

    const id = Number(req.params.id);

    const resultado = await categoriaModel.excluirCategoria(id);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Categoria não encontrada."
      });
    }

    return res.status(200).json({
      mensagem: "Categoria excluída com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao excluir categoria:", erro.message);

    // Trata erros de relacionamento com produtos.
    if (
      erro.code === "ER_ROW_IS_REFERENCED_2" ||
      erro.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensagem: "Não é possível excluir esta categoria porque existem produtos vinculados a ela."
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao excluir categoria."
    });
  }
};

// Exporta as funções do Controller.
module.exports = {
  listarCategorias,
  buscarCategoriaPorId,
  cadastrarCategoria,
  atualizarCategoria,
  excluirCategoria
};