// Importa o framework.
const express = require("express");

// Importa o CORS.
const cors = require("cors");

// Cria a aplicação.
const app = express();

// Permite a comunicação entre o frontend e o backend.
app.use(cors());

// Permite receber dados(informações) no formato JSON.
app.use(express.json());

// Importa as rotas de produtos.
const produtoRota = require("./routes/produtoRota");

// (GET: /produtos) utiliza as rotas de produtos.
app.use("/produtos", produtoRota);

// Importa as rotas de ofertas.
const ofertaRota = require("./routes/ofertaRota");

// (GET: /ofertas) utiliza as rotas de ofertas.
app.use("/ofertas", ofertaRota);

// Disponibiliza a aplicação para o server.js.
module.exports = app;