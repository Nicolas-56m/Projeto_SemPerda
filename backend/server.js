// Carrega as configurações do .env.
require("dotenv").config();

// Importa a aplicação Express.
const app = require("./src/app");

// Importa a função de teste do banco de dados.
const { testarConexao, con } = require("./src/config/database");

// Define a porta do servidor.
const PORT = process.env.PORT || 3000;

// Cria a função para iniciar o servidor.
const iniciarServidor = async () => {
  try {
    // Testa a conexão com o MySQL.
    await testarConexao();

    // Inicia o servidor somente após a conexão.
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });

  } catch (erro) {
    // Exibe o erro caso a conexão falhe.
    console.error("Não foi possível iniciar o servidor.");
    console.error("Motivo:", erro.message);

    try {
      // Tenta encerrar o pool de conexões.
      await con.end();

      console.log("Pool de conexões encerrado.");
    } catch (erroConexao) {
      // Exibe um erro caso o encerramento do pool falhe.
      console.error("Erro ao encerrar o pool:", erroConexao.message);
    }

    // Encerra a aplicação mesmo se o pool falhar ao fechar.
    process.exit(1);
  }
};

// Executa a função para iniciar o servidor.
iniciarServidor();