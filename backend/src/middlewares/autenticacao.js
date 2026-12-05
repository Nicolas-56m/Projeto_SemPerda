const jwt = require("jsonwebtoken");

// Verifica se o usuário está autenticado.
const autenticar = (req, res, next) => {
  const segredo = process.env.JWT_SECRET;

  // Verifica se a chave secreta foi configurada.
  if (!segredo) {
    return res.status(500).json({
      mensagem: "Configuração de autenticação indisponível."
    });
  }

  // Obtém o token enviado na requisição.
  const cabecalho = req.headers.authorization;

  if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
    return res.status(401).json({
      mensagem: "Token de autenticação não informado."
    });
  }

  const token = cabecalho.split(" ")[1];

  try {
    // Verifica se o token é válido.
    const dados = jwt.verify(token, segredo);

    // Disponibiliza os dados do usuário para as rotas.
    req.usuario = dados;

    return next();
  } catch (erro) {
    return res.status(401).json({
      mensagem: "Token inválido ou expirado."
    });
  }
};

// Exporta o middleware.
module.exports = autenticar;