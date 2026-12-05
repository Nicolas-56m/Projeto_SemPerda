// Importa as funções do Model de produtos.
const produtoModel = require("../models/produtoModel");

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

// Valida os dados do produto.
const validarProduto = (produto) => {
  // Verifica se os dados recebidos são um objeto válido.
  if (!produto || typeof produto !== "object" || Array.isArray(produto)) {
    return "Envie os dados do produto em um formato válido.";
  }

  // Verifica se os campos obrigatórios foram preenchidos.
  if (
    produto.id_estabelecimento == null ||
    produto.id_categoria == null ||
    typeof produto.nome !== "string" ||
    !produto.nome.trim() ||
    produto.preco_original == null ||
    !produto.data_validade
  ) {
    return "Preencha todos os campos obrigatórios.";
  }

  // Valida os IDs de estabelecimento e categoria.
  if (
    !validarId(produto.id_estabelecimento) ||
    !validarId(produto.id_categoria)
  ) {
    return "Os IDs de estabelecimento e categoria devem ser números inteiros positivos.";
  }

  // Valida o ID do fornecedor, caso seja informado.
  if (
    produto.id_fornecedor != null &&
    !validarId(produto.id_fornecedor)
  ) {
    return "O ID do fornecedor deve ser um número inteiro positivo.";
  }

  // Verifica se o preço é válido.
  if (
    !/^\d+(\.\d{1,2})?$/.test(String(produto.preco_original)) ||
    !Number.isFinite(Number(produto.preco_original)) ||
    Number(produto.preco_original) <= 0 ||
    Number(produto.preco_original) > 99999999.99
  ) {
    return "O preço deve ser positivo, ter até duas casas decimais e não ultrapassar 99999999.99.";
  }

  // Verifica se a quantidade é válida.
  if (
    produto.quantidade != null &&
    (
      !/^\d+$/.test(String(produto.quantidade)) ||
      !Number.isSafeInteger(Number(produto.quantidade)) ||
      Number(produto.quantidade) < 0
    )
  ) {
    return "A quantidade deve ser um número inteiro igual ou maior que zero.";
  }

  // Verifica se a data possui o formato AAAA-MM-DD.
  if (
    typeof produto.data_validade !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(produto.data_validade)
  ) {
    return "Informe uma data de validade válida no formato AAAA-MM-DD.";
  }

  // Verifica se a data realmente existe.
  const dataValidade = new Date(`${produto.data_validade}T00:00:00Z`);

  if (
    Number.isNaN(dataValidade.getTime()) ||
    dataValidade.toISOString().slice(0, 10) !== produto.data_validade
  ) {
    return "Informe uma data de validade válida no formato AAAA-MM-DD.";
  }

  // Verifica se o nome possui até 100 caracteres.
  if (produto.nome.trim().length > 100) {
    return "O nome do produto deve ter até 100 caracteres.";
  }

  // Verifica se a marca é um texto com até 100 caracteres.
  if (
    produto.marca != null &&
    (
      typeof produto.marca !== "string" ||
      produto.marca.length > 100
    )
  ) {
    return "A marca deve ser um texto com até 100 caracteres.";
  }

  // Retorna null quando todos os dados são válidos.
  return null;
};

// Lista todos os produtos.
const listarProdutos = async (req, res) => {
  try {
    const produtos = await produtoModel.listarProdutos();

    return res.status(200).json(produtos);

  } catch (erro) {
    console.error("Erro ao listar produtos:", erro);

    return res.status(500).json({
      mensagem: "Erro ao buscar produtos."
    });
  }
};

// Cadastra um novo produto.
const cadastrarProduto = async (req, res) => {
  try {
    const produto = req.body;

    // Valida os dados recebidos.
    const erroValidacao = validarProduto(produto);

    if (erroValidacao) {
      return res.status(400).json({
        mensagem: erroValidacao
      });
    }

    // Cadastra o produto no banco.
    const resultado = await produtoModel.cadastrarProduto(produto);

    return res.status(201).json({
      mensagem: "Produto cadastrado com sucesso!",
      id_produto: resultado.insertId
    });

  } catch (erro) {
    console.error("Erro ao cadastrar produto:", erro);

    // Trata erros de chave estrangeira.
    if (erro.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensagem: "O estabelecimento, fornecedor ou categoria informado não existe."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao cadastrar produto."
    });
  }
};

// Atualiza um produto.
const atualizarProduto = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Valida o ID recebido pela URL.
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        mensagem: "Informe um ID de produto válido."
      });
    }

    const produto = req.body;

    // Valida os dados do produto.
    const erroValidacao = validarProduto(produto);

    if (erroValidacao) {
      return res.status(400).json({
        mensagem: erroValidacao
      });
    }

    // Atualiza o produto no banco.
    const resultado = await produtoModel.atualizarProduto(id, produto);

    // Verifica se o produto existe.
    if (!resultado.existe) {
      return res.status(404).json({
        mensagem: "Produto não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Produto atualizado com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao atualizar produto:", erro);

    // Trata erros de chave estrangeira.
    if (erro.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensagem: "O estabelecimento, fornecedor ou categoria informado não existe."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao atualizar produto."
    });
  }
};

// Exclui um produto.
const excluirProduto = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Valida o ID recebido pela URL.
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        mensagem: "Informe um ID de produto válido."
      });
    }

    // Exclui o produto do banco.
    const resultado = await produtoModel.excluirProduto(id);

    // Verifica se algum produto foi excluído.
    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Produto não encontrado."
      });
    }

    return res.status(200).json({
      mensagem: "Produto excluído com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao excluir produto:", erro);

    // Trata erros de relacionamento com outros registros.
    if (
      erro.code === "ER_ROW_IS_REFERENCED_2" ||
      erro.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        mensagem: "Não é possível excluir este produto porque existem registros relacionados a ele."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao excluir produto."
    });
  }
};

// Exporta as funções para as rotas utilizarem.
module.exports = {
  listarProdutos,
  cadastrarProduto,
  atualizarProduto,
  excluirProduto
};