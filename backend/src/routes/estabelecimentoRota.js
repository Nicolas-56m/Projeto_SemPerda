// Importa o Express.
const express = require("express");

// Cria o sistema de rotas.
const router = express.Router();

// Importa as funções do Controller de estabelecimentos.
const estabelecimentoController = require("../controllers/estabelecimentoController");

// Lista todos os estabelecimentos.
router.get("/", estabelecimentoController.listarEstabelecimentos);

// Busca um estabelecimento pelo ID.
router.get("/:id", estabelecimentoController.buscarEstabelecimentoPorId);

// Cadastra um novo estabelecimento.
router.post("/", estabelecimentoController.cadastrarEstabelecimento);

// Atualiza um estabelecimento existente.
router.put("/:id", estabelecimentoController.atualizarEstabelecimento);

// Exclui um estabelecimento.
router.delete("/:id", estabelecimentoController.excluirEstabelecimento);

// Exporta as rotas.
module.exports = router;