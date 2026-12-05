// Importa o framework.
const express = require("express");

// Importa o CORS.
const cors = require("cors");

// Cria a aplicação.
const app = express();

// Permite a comunicação entre o frontend e o backend.
app.use(cors());

// Permite receber dados no formato JSON.
app.use(express.json());


// IMPORTAÇÃO DAS ROTAS.

// Importa as rotas de produtos.
const produtoRota = require("./routes/produtoRota");

// Importa as rotas de ofertas.
const ofertaRota = require("./routes/ofertaRota");

// Importa as rotas de categorias.
const categoriaRota = require("./routes/categoriaRota");

// Importa as rotas de estabelecimentos.
const estabelecimentoRota = require("./routes/estabelecimentoRota");

// Importa as rotas de fornecedores.
const fornecedorRota = require("./routes/fornecedorRota");

// Importa as rotas de ONGs.
const ongRota = require("./routes/ongRota");

// Importa as rotas de usuários.
const usuarioRota = require("./routes/usuarioRota");

// Importa as rotas de doações.
const doacaoRota = require("./routes/doacaoRota");


// REGISTRO DAS ROTAS.

// Utiliza as rotas de produtos.
app.use("/produtos", produtoRota);

// Utiliza as rotas de ofertas.
app.use("/ofertas", ofertaRota);

// Utiliza as rotas de categorias.
app.use("/categorias", categoriaRota);

// Utiliza as rotas de estabelecimentos.
app.use("/estabelecimentos", estabelecimentoRota);

// Utiliza as rotas de fornecedores.
app.use("/fornecedores", fornecedorRota);

// Utiliza as rotas de ONGs.
app.use("/ongs", ongRota);

// Utiliza as rotas de usuários.
app.use("/usuarios", usuarioRota);

// Utiliza as rotas de doações.
app.use("/doacoes", doacaoRota);


// Disponibiliza a aplicação para o server.js.
module.exports = app;