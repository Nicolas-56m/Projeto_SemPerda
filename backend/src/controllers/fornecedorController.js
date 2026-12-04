// Importa as funções do Model de fornecedores.
const fornecedorModel = require("../models/fornecedorModel");

// Lista todos os fornecedores.
const listarFornecedores = async (req, res) => {
    try {
        const fornecedores = await fornecedorModel.listarFornecedores();

        return res.status(200).json(fornecedores);
    } catch (erro) {
        console.error("Erro ao listar fornecedores:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao listar fornecedores."
        });
    }
};

// Busca um fornecedor pelo ID.
const buscarFornecedorPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do fornecedor inválido."
            });
        }

        const fornecedor = await fornecedorModel.buscarFornecedorPorId(id);

        if (!fornecedor) {
            return res.status(404).json({
                mensagem: "Fornecedor não encontrado."
            });
        }

        return res.status(200).json(fornecedor);
    } catch (erro) {
        console.error("Erro ao buscar fornecedor:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao buscar fornecedor."
        });
    }
};

// Cadastra um novo fornecedor.
const cadastrarFornecedor = async (req, res) => {
    try {
        const { nome, telefone, endereco_local } = req.body;

        if (typeof nome !== "string" || !nome.trim()) {
            return res.status(400).json({
                mensagem: "O nome do fornecedor é obrigatório."
            });
        }

        if (nome.trim().length > 100) {
            return res.status(400).json({
                mensagem: "O nome deve possuir no máximo 100 caracteres."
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

        if (
            telefone !== undefined &&
            telefone !== null &&
            telefone.trim().length > 20
        ) {
            return res.status(400).json({
                mensagem: "O telefone deve possuir no máximo 20 caracteres."
            });
        }

        if (
            endereco_local !== undefined &&
            endereco_local !== null &&
            typeof endereco_local !== "string"
        ) {
            return res.status(400).json({
                mensagem: "O endereço deve ser um texto válido."
            });
        }

        if (
            endereco_local !== undefined &&
            endereco_local !== null &&
            endereco_local.trim().length > 200
        ) {
            return res.status(400).json({
                mensagem: "O endereço deve possuir no máximo 200 caracteres."
            });
        }

        const fornecedor = await fornecedorModel.cadastrarFornecedor(
            nome.trim(),
            telefone?.trim() || null,
            endereco_local?.trim() || null
        );

        return res.status(201).json({
            mensagem: "Fornecedor cadastrado com sucesso!",
            fornecedor
        });
    } catch (erro) {
        console.error("Erro ao cadastrar fornecedor:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao cadastrar fornecedor."
        });
    }
};

// Atualiza um fornecedor existente.
const atualizarFornecedor = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, telefone, endereco_local } = req.body;

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do fornecedor inválido."
            });
        }

        // Verifica se o fornecedor existe.
        const fornecedorExistente = await fornecedorModel.buscarFornecedorPorId(id);

        if (!fornecedorExistente) {
            return res.status(404).json({
                mensagem: "Fornecedor não encontrado."
            });
        }

        if (typeof nome !== "string" || !nome.trim()) {
            return res.status(400).json({
                mensagem: "O nome do fornecedor é obrigatório."
            });
        }

        if (nome.trim().length > 100) {
            return res.status(400).json({
                mensagem: "O nome deve possuir no máximo 100 caracteres."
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

        if (
            telefone !== undefined &&
            telefone !== null &&
            telefone.trim().length > 20
        ) {
            return res.status(400).json({
                mensagem: "O telefone deve possuir no máximo 20 caracteres."
            });
        }

        if (
            endereco_local !== undefined &&
            endereco_local !== null &&
            typeof endereco_local !== "string"
        ) {
            return res.status(400).json({
                mensagem: "O endereço deve ser um texto válido."
            });
        }

        if (
            endereco_local !== undefined &&
            endereco_local !== null &&
            endereco_local.trim().length > 200
        ) {
            return res.status(400).json({
                mensagem: "O endereço deve possuir no máximo 200 caracteres."
            });
        }

        await fornecedorModel.atualizarFornecedor(
            id,
            nome.trim(),
            telefone?.trim() || null,
            endereco_local?.trim() || null
        );

        return res.status(200).json({
            mensagem: "Fornecedor atualizado com sucesso!"
        });
    } catch (erro) {
        console.error("Erro ao atualizar fornecedor:", erro.message);

        return res.status(500).json({
            mensagem: "Erro interno ao atualizar fornecedor."
        });
    }
};

// Exclui um fornecedor.
const excluirFornecedor = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID do fornecedor inválido."
            });
        }

        const resultado = await fornecedorModel.excluirFornecedor(id);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Fornecedor não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Fornecedor excluído com sucesso!"
        });
    } catch (erro) {
        console.error("Erro ao excluir fornecedor:", erro.message);

        if (erro.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                mensagem: "Não é possível excluir este fornecedor porque existem produtos vinculados a ele."
            });
        }

        return res.status(500).json({
            mensagem: "Erro interno ao excluir fornecedor."
        });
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