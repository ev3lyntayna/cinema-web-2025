const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const path = require("path");

const app = express();

// Permite receber dados de formulários
app.use(express.urlencoded({ extended: true }));

// Servir seus arquivos HTML
app.use(express.static(__dirname));

// Conectar ao MongoDB
mongoose.connect("mongodb://localhost:27017/cinestar", {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("MongoDB conectado!"))
.catch(err => console.log(err));

// Modelo de usuário
const UserSchema = new mongoose.Schema({
    nome: String,
    email: String,
    senha: String
});

const User = mongoose.model("User", UserSchema);

// ROTA DE CADASTRO
app.post("/register", async (req, res) => {
    const { nome, email, senha } = req.body;

    const usuarioExistente = await User.findOne({ email });

    if (usuarioExistente) {
        return res.send("Esse email já está cadastrado!");
    }

    const senhaCriptografada = await bcrypt.hash(senha, 10);

    await User.create({
        nome,
        email,
        senha: senhaCriptografada
    });

    res.send("Cadastro realizado com sucesso!");
});

// ROTA DE LOGIN
app.post("/login", async (req, res) => {
    const { email, senha } = req.body;

    const usuario = await User.findOne({ email });
    if (!usuario) return res.send("Usuário não encontrado.");

    const senhaOk = await bcrypt.compare(senha, usuario.senha);
    if (!senhaOk) return res.send("Senha incorreta.");

    res.send("Login realizado com sucesso!");
});

// Iniciar servidor (sempre por último)
app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});
