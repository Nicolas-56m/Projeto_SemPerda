// Importa as funções do Model de ofertas.
const ofertaModel = require("../models/ofertaModel");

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

// Valida os dados da oferta.
const validarOferta = async (oferta) => {
  // Verifica se os dados recebidos são válidos.
  if (!oferta || typeof oferta !== "object" || Array.isArray(oferta)) {
    return "Envie os dados da oferta em um formato válido.";
  }

  // Verifica se os campos obrigatórios foram preenchidos.
  if (
    oferta.id_produto == null ||
    oferta.preco_promocional == null ||
    !oferta.data_inicio ||
    !oferta.data_fim
  ) {
    return "Preencha todos os campos obrigatórios.";
  }

  // Valida o ID do produto.
  if (!validarId(oferta.id_produto)) {
    return "O ID do produto deve ser um número inteiro positivo.";
  }

  // Valida o preço promocional.
  if (
    !/^\d+(\.\d{1,2})?$/.test(String(oferta.preco_promocional)) ||
    !Number.isFinite(Number(oferta.preco_promocional)) ||
    Number(oferta.preco_promocional) <= 0 ||
    Number(oferta.preco_promocional) > 99999999.99
  ) {
    return "O preço promocional deve ser positivo e ter até duas casas decimais.";
  }

  // Valida o percentual de desconto.
  if (
    oferta.percentual_desconto != null &&
    (
      !/^\d+(\.\d{1,2})?$/.test(String(oferta.percentual_desconto)) ||
      !Number.isFinite(Number(oferta.percentual_desconto)) ||
      Number(oferta.percentual_desconto) < 0 ||
      Number(oferta.percentual_desconto) > 100
    )
  ) {
    return "O desconto deve estar entre 0 e 100 e ter até duas casas decimais.";
  }

  // Verifica o formato das datas.
  if (
    typeof oferta.data_inicio !== "string" ||
    typeof oferta.data_fim !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(oferta.data_inicio) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(oferta.data_fim)
  ) {
    return "Informe datas válidas no formato AAAA-MM-DD.";
  }

  // Verifica se as datas realmente existem.
  const dataInicio = new Date(`${oferta.data_inicio}T00:00:00Z`);
  const dataFim = new Date(`${oferta.data_fim}T00:00:00Z`);

  if (
    Number.isNaN(dataInicio.getTime()) ||
    Number.isNaN(dataFim.getTime()) ||
    dataInicio.toISOString().slice(0, 10) !== oferta.data_inicio ||
    dataFim.toISOString().slice(0, 10) !== oferta.data_fim
  ) {
    return "Informe datas válidas no formato AAAA-MM-DD.";
  }

  // Verifica se a data final não é anterior à inicial.
  if (dataFim < dataInicio) {
    return "A data final não pode ser anterior à data inicial.";
  }

  // Define os status permitidos.
  const statusPermitidos = ["Ativa", "Encerrada", "Cancelada"];

  // Valida o status informado.
  if (
    oferta.status != null &&
    !statusPermitidos.includes(oferta.status)
  ) {
    return "O status deve ser Ativa, Encerrada ou Cancelada.";
  }

  // Busca o produto relacionado à oferta.
  const produto = await ofertaModel.buscarProdutoPorId(
    Number(oferta.id_produto)
  );

  // Verifica se o produto existe.
  if (!produto) {
    return "O produto informado não existe.";
  }

  // Converte os preços para números.
  const precoOriginal = Number(produto.preco_original);
  const precoPromocional = Number(oferta.preco_promocional);

  // Verifica se o preço promocional é menor que o original.
  if (precoPromocional >= precoOriginal) {
    return "O preço promocional deve ser menor que o preço original.";
  }

  // Verifica se o percentual corresponde ao desconto calculado.
  if (oferta.percentual_desconto != null) {
    const descontoCalculado = Math.round(
      ((precoOriginal - precoPromocional) / precoOriginal) * 10000
    ) / 100;

    if (Number(oferta.percentual_desconto) !== descontoCalculado) {
      return "O percentual de desconto não corresponde aos preços informados.";
    }
  }

  // Retorna null quando todos os dados são válidos.
  return null;
};

// Lista todas as ofertas.
const listarOfertas = async (req, res) => {
  try {
    const ofertas = await ofertaModel.listarOfertas();

    return res.status(200).json(ofertas);

  } catch (erro) {
    console.error("Erro ao listar ofertas:", erro);

    return res.status(500).json({
      mensagem: "Erro ao buscar ofertas."
    });
  }
};

// Cadastra uma nova oferta.
const cadastrarOferta = async (req, res) => {
  try {
    const oferta = req.body;

    // Valida os dados recebidos.
    const erroValidacao = await validarOferta(oferta);

    if (erroValidacao) {
      return res.status(400).json({
        mensagem: erroValidacao
      });
    }

    // Cadastra a oferta no banco.
    const resultado = await ofertaModel.cadastrarOferta(oferta);

    return res.status(201).json({
      mensagem: "Oferta cadastrada com sucesso!",
      id_oferta: resultado.insertId
    });

  } catch (erro) {
    console.error("Erro ao cadastrar oferta:", erro);

    // Trata erros de chave estrangeira.
    if (erro.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensagem: "O produto informado não existe."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao cadastrar oferta."
    });
  }
};

// Atualiza uma oferta.
const atualizarOferta = async (req, res) => {
  try {
    // Recebe e valida o ID pela URL.
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        mensagem: "Informe um ID de oferta válido."
      });
    }

    const id = Number(req.params.id);
    const oferta = req.body;

    // Valida os dados da oferta.
    const erroValidacao = await validarOferta(oferta);

    if (erroValidacao) {
      return res.status(400).json({
        mensagem: erroValidacao
      });
    }

    // Atualiza a oferta no banco.
    const resultado = await ofertaModel.atualizarOferta(id, oferta);

    // Verifica se a oferta existe.
    if (!resultado.existe) {
      return res.status(404).json({
        mensagem: "Oferta não encontrada."
      });
    }

    return res.status(200).json({
      mensagem: "Oferta atualizada com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao atualizar oferta:", erro);

    // Trata erros de chave estrangeira.
    if (erro.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        mensagem: "O produto informado não existe."
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao atualizar oferta."
    });
  }
};

// Exclui uma oferta.
const excluirOferta = async (req, res) => {
  try {
    // Recebe e valida o ID pela URL.
    if (!validarId(req.params.id)) {
      return res.status(400).json({
        mensagem: "Informe um ID de oferta válido."
      });
    }

    const id = Number(req.params.id);

    // Exclui a oferta do banco.
    const resultado = await ofertaModel.excluirOferta(id);

    // Verifica se alguma oferta foi excluída.
    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Oferta não encontrada."
      });
    }

    return res.status(200).json({
      mensagem: "Oferta excluída com sucesso!"
    });

  } catch (erro) {
    console.error("Erro ao excluir oferta:", erro);

    return res.status(500).json({
      mensagem: "Erro ao excluir oferta."
    });
  }
};

// Exporta as funções para as rotas utilizarem.
module.exports = {
  listarOfertas,
  cadastrarOferta,
  atualizarOferta,
  excluirOferta
};