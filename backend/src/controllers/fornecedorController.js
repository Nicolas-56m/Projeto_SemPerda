// Importa as funções do Model de fornecedores.
const estabelecimentoModel = require("../models/fornecedorModel");

// Lista todos os fornecedores.
const listarFornecedores = async (req, res) => {
    try {
        const fornecedores = await fornecedorModel.listarFornecedores();

        return res.status(200).json(fornecedores);
    } catch (erro) {
        console.error("Erro ao listar os fornecedores:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao listar fornecedores."
        });
    }
};

// Busca um fornecedor pelo ID.
const buscarFornecedorPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if(!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: " O ID do fornecedor inválido."
            });
        }

        const fornecedor = await fornecedorModel.buscarFornecedorPorId(id);

        if (!fornecedor) {
            return res.status(404).json({
                mensagem: " O Fornecedor desejado não encontrado."
            });
        }

        return res.status(200).json(fornecedor);
    } catch (erro) {
        console.error("Erro ao buscar o fornecedor desejado:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao buscar o fornecedor desejado."
        });
    }
};

// Cadastra um novo estabelecimento.
const cadastrarFornecedor = async (req, res) => {
    try {
        d
    } catch (erro) {
        d
    }
};

// Atualiza um estabelecimento existente.
const atualizarFornecedor = async (req, res) => {
    try {
        f
    } catch (erro) {
        f
    }
};

// Exclui um estabelecimento.
const excluirFornecedor = async (req, res) => {
    try {
        g
    } catch (erro) {

    }
};

// Exporta as funções do Controller.
module.exports = {
    listarFornecedores,
    buscarFornecedorPorId,
    cadastrarFornecedor,
    atualizarFornecedor,
    excluirFornecedor
};