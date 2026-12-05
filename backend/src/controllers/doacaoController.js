const doacaoModel = require("../models/doacaoModel");

// Valida IDs.
const validarId = (id) => {
  if (
    id === null ||
    id === undefined ||
    String(id).trim() === ""
  ) {
    return false;
  }

  const numero = Number(id);

  return Number.isSafeInteger(numero) && numero > 0;
};

// Valida a data no formato AAAA-MM-DD.
const validarData = (data) => {
  if (
    typeof data !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data)
  ) {
    return false;
  }

  const [ano, mes, dia] = data.split("-").map(Number);

  const dataVerificada = new Date(
    Date.UTC(ano, mes - 1, dia)
  );

  return (
    dataVerificada.getUTCFullYear() === ano &&
    dataVerificada.getUTCMonth() === mes - 1 &&
    dataVerificada.getUTCDate() === dia
  );
};

// Valida os dados da doação.
const validarDadosDoacao = (dados) => {
  const {
    id_usuario,
    id_produto,
    id_ong,
    quantidade,
    data_doacao
  } = dados || {};

  return (
    validarId(id_usuario) &&
    validarId(id_produto) &&
    validarId(id_ong) &&
    Number.isSafeInteger(quantidade) &&
    quantidade > 0 &&
    validarData(data_doacao)
  );
};

// Trata erros de relacionamentos inexistentes no banco.
const tratarErro = (erro, res, operacao) => {
  console.error(`Erro ao ${operacao} doação:`, erro.message);

  if (
    erro.code === "ER_NO_REFERENCED_ROW_2" ||
    erro.code === "ER_NO_REFERENCED_ROW"
  ) {
    return res.status(400).json({
      mensagem: "Usuário, produto ou ONG informado não existe."
    });
  }

  return res.status(500).json({
    mensagem: `Erro interno ao ${operacao} doação.`
  });
};

// Lista todas as doações.
const listarDoacoes = async (req, res) => {
  try {
    const doacoes = await doacaoModel.listarDoacoes();

    return res.status(200).json(doacoes);
  } catch (erro) {
    return tratarErro(erro, res, "listar");
  }
};

// Busca uma doação pelo ID.
const buscarDoacaoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const doacao = await doacaoModel.buscarDoacaoPorId(Number(id));

    if (!doacao) {
      return res.status(404).json({
        mensagem: "Doação não encontrada."
      });
    }

    return res.status(200).json(doacao);
  } catch (erro) {
    return tratarErro(erro, res, "buscar");
  }
};

// Cadastra uma nova doação.
const cadastrarDoacao = async (req, res) => {
  try {
    if (!validarDadosDoacao(req.body)) {
      return res.status(400).json({
        mensagem: "Informe IDs válidos, quantidade positiva e data válida no formato AAAA-MM-DD."
      });
    }

    const {
      id_usuario,
      id_produto,
      id_ong,
      quantidade,
      data_doacao
    } = req.body;

    const id = await doacaoModel.cadastrarDoacao(
      id_usuario,
      id_produto,
      id_ong,
      quantidade,
      data_doacao
    );

    return res.status(201).json({
      mensagem: "Doação cadastrada com sucesso.",
      id_doacao: id
    });
  } catch (erro) {
    return tratarErro(erro, res, "cadastrar");
  }
};

// Atualiza os dados de uma doação.
const atualizarDoacao = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    if (!validarDadosDoacao(req.body)) {
      return res.status(400).json({
        mensagem: "Informe IDs válidos, quantidade positiva e data válida no formato AAAA-MM-DD."
      });
    }

    const {
      id_usuario,
      id_produto,
      id_ong,
      quantidade,
      data_doacao
    } = req.body;

    const resultado = await doacaoModel.atualizarDoacao(
      Number(id),
      id_usuario,
      id_produto,
      id_ong,
      quantidade,
      data_doacao
    );

    // Verifica se a doação realmente existe.
    if (!resultado.existe) {
      return res.status(404).json({
        mensagem: "Doação não encontrada."
      });
    }

    return res.status(200).json({
      mensagem: "Doação atualizada com sucesso."
    });
  } catch (erro) {
    return tratarErro(erro, res, "atualizar");
  }
};

// Exclui uma doação.
const excluirDoacao = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validarId(id)) {
      return res.status(400).json({
        mensagem: "ID inválido."
      });
    }

    const resultado = await doacaoModel.excluirDoacao(Number(id));

    if (resultado === 0) {
      return res.status(404).json({
        mensagem: "Doação não encontrada."
      });
    }

    return res.status(200).json({
      mensagem: "Doação excluída com sucesso."
    });
  } catch (erro) {
    return tratarErro(erro, res, "excluir");
  }
};

// Exporta as funções do Controller.
module.exports = {
  listarDoacoes,
  buscarDoacaoPorId,
  cadastrarDoacao,
  atualizarDoacao,
  excluirDoacao
};