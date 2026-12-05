// Importa o Express.
const express = require("express");

// Cria o sistema de rotas.
const router = express.Router();

// Importa as funções do Controller de fornecedores.
const fornecedorController = require("../controllers/fornecedorController");

// Lista todos os fornecedores.
router.get("/", fornecedorController.listarFornecedores);

// Busca um fornecedor pelo ID.
router.get("/:id", fornecedorController.buscarFornecedorPorId);

// Cadastra um novo fornecedor.
router.post("/", fornecedorController.cadastrarFornecedor);

// Atualiza um fornecedor existente.
router.put("/:id", fornecedorController.atualizarFornecedor);

// Exclui um fornecedor.
router.delete("/:id", fornecedorController.excluirFornecedor);

// Exporta as rotas.
module.exports = router;