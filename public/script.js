
// Seleciona os elementos do menu.
const botaoMenu = document.querySelector(".botao-menu");
const menu = document.querySelector("#menu");

// Fecha o menu e atualiza a acessibilidade.
function fecharMenu() {
    menu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
}

// Controla a abertura e o fechamento do menu.
botaoMenu.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    botaoMenu.setAttribute("aria-expanded", String(aberto));
});

// Fecha o menu ao clicar em um link.
menu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", fecharMenu);
});

// Fecha o menu ao pressionar Escape.
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        fecharMenu();
    }
});

// Atualiza o ano automaticamente.
document.querySelector("#ano").textContent = new Date().getFullYear();

// Seleciona os elementos do formulário.
const botaoEncomenda = document.querySelector("#botao-encomenda");
const formulario = document.querySelector("#form-encomenda");
const aviso = document.querySelector("#aviso");
const botaoEnviar = document.querySelector("#btn-enviar");

// Abre e fecha o formulário.
botaoEncomenda.addEventListener("click", () => {
    formulario.hidden = !formulario.hidden;
    aviso.hidden = true;
});

// Envia os dados para o servidor.
formulario.addEventListener("submit", async event => {
    event.preventDefault();

    const dados = {
        nome: document.querySelector("#nome").value.trim(),
        telefone: document.querySelector("#telefone").value.trim(),
        produto: document.querySelector("#produto").value,
        observacoes: document.querySelector("#observacoes").value.trim()
    };

    botaoEnviar.disabled = true;
    botaoEnviar.textContent = "Enviando...";

    try {
        const resposta = await fetch("/api/solicitacoes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        });

        const resultado = await resposta.json();

        aviso.textContent = resultado.mensagem;
        aviso.hidden = false;

        if (resposta.ok) {
            formulario.reset();
            formulario.hidden = true;
        }

    } catch (erro) {
        aviso.textContent = "Erro ao enviar. Tente novamente.";
        aviso.hidden = false;

    } finally {
        botaoEnviar.disabled = false;
        botaoEnviar.textContent = "Enviar pedido ↗";
    }
});
