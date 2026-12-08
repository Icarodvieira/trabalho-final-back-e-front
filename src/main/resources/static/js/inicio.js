import { config } from "./config.js";
import { chamarApi } from "./api.js";
import { abreviarDia, escaparHtml, executar, mostrarCarregando, mostrarVazio } from "./interface.js";
import { resumirEscala } from "./modelos.js";

const cartoes = document.querySelector("#cartoesLojas");

// Cartão montado com template string; escaparHtml impede que um nome com "<" vire HTML
function criarCartao(loja, escala) {
    const resumo = resumirEscala(escala);

    // Sete quadradinhos com quantas pessoas trabalham em cada dia (vermelho se abaixo do mínimo)
    const dias = escala.dias.map(dia => `
        <li class="${dia.atendeMinimo ? "" : "abaixo"}" title="${escaparHtml(dia.diaNome)}: ${dia.quantidadeTrabalhando} trabalhando">
            <span>${abreviarDia(config.diasSemana[dia.diaSemana])}</span>
            <strong>${dia.quantidadeTrabalhando}</strong>
        </li>`).join("");

    const cartao = document.createElement("a");
    cartao.className = "cartao-loja";
    cartao.href = `escala.html?loja=${loja.id}`;
    cartao.innerHTML = `
        <div class="cartao-topo">
            <h3>${escaparHtml(loja.nome)}</h3>
            <span class="selo ${resumo.situacao.classe}">${escaparHtml(resumo.situacao.texto)}</span>
        </div>
        <p>${escaparHtml(loja.cidade)} · ${loja.totalColaboradores} pessoa(s) · mínimo ${loja.minimoPorDia} por dia</p>
        <ul class="mini-semana" aria-label="Pessoas trabalhando em cada dia">${dias}</ul>
        <progress max="${Math.max(resumo.necessarias, 1)}" value="${resumo.lancadas}"></progress>
        <p>${resumo.lancadas} de ${resumo.necessarias} folgas lançadas</p>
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

    // Busca a escala de todas as lojas ao mesmo tempo
    const escalas = await Promise.all(
        lojas.map(loja => chamarApi(`${config.endpoints.lojas}/${loja.id}/escala`))
    );
    cartoes.replaceChildren(...lojas.map((loja, indice) => criarCartao(loja, escalas[indice])));
}

executar(carregarLojas, cartoes);
