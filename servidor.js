require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();

app.use(express.json({ limit: "10kb" }));

// Disponibiliza os arquivos do site.
app.use(express.static(path.join(__dirname, "public")));

// Usa as configurações que já funcionaram no seu teste.
const banco = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 5
});

// Recebe e salva uma solicitação.
app.post("/api/solicitacoes", async (req, res) => {
  const campos = ["nome", "telefone", "produto", "observacoes"];
  const dados = {};

  // Confere os dados recebidos pelo servidor.
  for (const campo of campos) {
    const valor = req.body?.[campo] ?? "";

    if (typeof valor !== "string") {
      return res.status(400).json({
        mensagem: "Os campos devem conter texto."
      });
    }

    dados[campo] = valor.trim();
  }

  if (!dados.nome || !dados.telefone || !dados.produto) {
    return res.status(400).json({
      mensagem: "Preencha nome, telefone e produto."
    });
  }

  if (
    dados.nome.length > 100 ||
    dados.telefone.length > 25 ||
    dados.produto.length > 100 ||
    dados.observacoes.length > 2000
  ) {
    return res.status(400).json({
      mensagem: "Um dos campos ultrapassou o tamanho permitido."
    });
  }

  const produtosPermitidos = [
    "Bolo personalizado",
    "Torta",
    "Doces para festa",
    "Cupcakes"
  ];

  if (!produtosPermitidos.includes(dados.produto)) {
    return res.status(400).json({
      mensagem: "Selecione um produto da lista."
    });
  }

  try {
    const [resultado] = await banco.execute(
      `INSERT INTO solicitacoes
        (nome, telefone, produto, observacoes)
       VALUES (?, ?, ?, ?)`,
      [
        dados.nome,
        dados.telefone,
        dados.produto,
        dados.observacoes
      ]
    );

    res.status(201).json({
      id: resultado.insertId,
      mensagem: "Solicitação recebida! Aguarde o contato de Rafael."
    });
  } catch (erro) {
    console.error("Erro ao salvar:", erro.code);

    res.status(500).json({
      mensagem: "Não foi possível salvar. Tente novamente."
    });
  }
});

// Inicia o servidor somente se o banco estiver acessível.
async function iniciar() {
  try {
    await banco.query("SELECT 1");

    app.listen(3000, "127.0.0.1", () => {
      console.log("Banco conectado!");
      console.log("Site disponível em http://localhost:3000");
    });
  } catch (erro) {
    console.error("Erro ao conectar ao banco:", erro.code);
    await banco.end();
    process.exitCode = 1;
  }
}

iniciar();