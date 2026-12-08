import { config } from "./config.js";
import { chamarApi } from "./api.js";
import { escaparHtml, executar, mostrarCarregando, mostrarVazio } from "./interface.js";

const cartoes = document.querySelector("#cartoesLojas");

// Cartão montado com template string: escaparHtml impede que um nome com "<" vire HTML
function criarCartao(loja) {
    const quadroInsuficiente = loja.totalColaboradores < loja.minimoPorDia;
    const cartao = document.createElement("article");
    cartao.className = "cartao";
    cartao.innerHTML = `
        <h3>${escaparHtml(loja.nome)}</h3>
        <p>${escaparHtml(loja.cidade)}</p>
        <p><strong>Mínimo por dia:</strong> ${loja.minimoPorDia}</p>
        <p><strong>Colaboradores:</strong> ${loja.totalColaboradores}</p>
        ${quadroInsuficiente ? '<p class="aviso">Equipe menor que o mínimo por dia</p>' : ""}
        <a class="botao-link" href="escala.html?loja=${loja.id}">Ver escala</a>
    `;
    return cartao;
}

async function carregarLojas() {
    mostrarCarregando(cartoes);
    const lojas = await chamarApi(config.endpoints.lojas);

    if (lojas.length === 0) {
        mostrarVazio(cartoes, "Nenhuma loja cadastrada. Comece pela página Lojas.");
        return;
    }
    cartoes.replaceChildren(...lojas.map(criarCartao));
}

executar(carregarLojas, cartoes);
