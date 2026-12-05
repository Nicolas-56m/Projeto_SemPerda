const express = require("express");

// Cria o sistema de rotas.
const router = express.Router();

// Importa as funções do Controller de usuários.
const usuarioController = require("../controllers/usuarioController");

// Importa o middleware de autenticação.
const autenticar = require("../middlewares/autenticacao");

// Realiza o login (não exige autenticação).
router.post("/login", usuarioController.loginUsuario);

// Cadastra um novo usuário (não exige autenticação).
router.post("/", usuarioController.cadastrarUsuario);

// Lista todos os usuários (exige autenticação).
router.get("/", autenticar, usuarioController.listarUsuarios);

// Busca um usuário pelo ID (exige autenticação).
router.get("/:id", autenticar, usuarioController.buscarUsuarioPorId);

// Atualiza os dados de um usuário (exige autenticação).
router.put("/:id", autenticar, usuarioController.atualizarUsuario);

// Exclui um usuário (exige autenticação).
router.delete("/:id", autenticar, usuarioController.excluirUsuario);

// Exporta as rotas.
module.exports = router;