

// ==========================================
// CAIXA SEMPRE ABERTO
// ==========================================

localStorage.setItem("caixaAberto", "true");

function abrirCaixa(){
    localStorage.setItem("caixaAberto", "true");
    return true;
}

function fecharCaixa(){
    localStorage.setItem("caixaAberto", "true");
    return true;
}

function verificarCaixa(){
    return true;
}

console.log("Sistema configurado com caixa sempre aberto.");



function obterUsuarios() {
    const usuarios = localStorage.getItem("usuariosPDV");

    if (!usuarios) {
        const padrao = [
            {
                usuario: "admin",
                senha: "123456",
                gmail: "admin@pdv.com",
                comercio: "PDV Demo",
                plano: "Pago",
                nivel: "admin"
            }
        ];

        localStorage.setItem("usuariosPDV", JSON.stringify(padrao));
        return padrao;
    }

    return JSON.parse(usuarios);
}

function salvarUsuarios(lista) {
    localStorage.setItem("usuariosPDV", JSON.stringify(lista));
}

function verificarLogin() {
    const usuario = localStorage.getItem("usuarioLogado");

    if (!usuario &&
        !window.location.pathname.includes("login.html") &&
        !window.location.pathname.includes("cadastro.html")) {

        window.location.href = "login.html";
    }
}

function login(usuario, senha) {
    const usuarios = obterUsuarios();

    const encontrado = usuarios.find(
        u => u.usuario === usuario && u.senha === senha
    );

    if (encontrado) {
        localStorage.setItem("usuarioLogado", JSON.stringify(encontrado));
        window.location.href = "index.html";
    } else {
        alert("Usuário ou senha inválidos!");
    }
}

function cadastrar(dados) {
    const usuarios = obterUsuarios();

    const existe = usuarios.find(u => u.usuario === dados.usuario);

    if (existe) {
        alert("Usuário já existe!");
        return;
    }

    usuarios.push(dados);

    salvarUsuarios(usuarios);

    localStorage.setItem("usuarioLogado", JSON.stringify(dados));

    alert("Cadastro realizado com sucesso!");
    window.location.href = "index.html";
}

function obterUsuarioAtual() {
    return JSON.parse(localStorage.getItem("usuarioLogado"));
}

function logout() {
    localStorage.removeItem("usuarioLogado");
    window.location.href = "login.html";
}
