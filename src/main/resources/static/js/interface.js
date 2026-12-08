// Funções de interface compartilhadas por todas as páginas

export function mostrarMensagem(texto, erro = false) {
    const mensagem = document.querySelector("#mensagem");
    mensagem.textContent = texto;
    mensagem.className = erro ? "mensagem visivel erro" : "mensagem visivel";
}

// Converte caracteres especiais (<, >, &...) para que um texto nunca vire HTML
export function escaparHtml(valor) {
    const elemento = document.createElement("span");
    elemento.textContent = String(valor ?? "");
    return elemento.innerHTML;
}

// Recria as opções de um <select> mantendo a opção escolhida, se ela ainda existir
export function preencherSelecao(selecao, itens, descricao, textoInicial = "Selecione") {
    const valorAnterior = selecao.value;
    selecao.replaceChildren(new Option(textoInicial, ""));
    for (const item of itens) {
        selecao.add(new Option(descricao(item), item.id));
    }
    selecao.value = itens.some(item => String(item.id) === valorAnterior) ? valorAnterior : "";
}

function criarAviso(texto, classe) {
    const aviso = document.createElement("p");
    aviso.className = classe;
    aviso.textContent = texto;
    return aviso;
}

export function mostrarCarregando(container) {
    container.replaceChildren(criarAviso("Carregando...", "carregando"));
}

export function mostrarVazio(container, texto) {
    container.replaceChildren(criarAviso(texto, "vazio"));
}

export function criarBotao(texto, classe, aoClicar) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = `botao-pequeno ${classe}`;
    botao.textContent = texto;
    botao.addEventListener("click", aoClicar);
    return botao;
}

// O rótulo aparece antes do valor quando a tabela vira lista no celular (ver style.css)
export function criarCelula(texto, rotulo) {
    const celula = document.createElement("td");
    celula.textContent = texto;
    celula.dataset.rotulo = rotulo;
    return celula;
}

export function criarTabela(titulos) {
    const tabela = document.createElement("table");
    const linhaTitulos = tabela.createTHead().insertRow();
    for (const titulo of titulos) {
        const celula = document.createElement("th");
        celula.scope = "col";
        celula.textContent = titulo;
        linhaTitulos.append(celula);
    }
    tabela.createTBody();
    return tabela;
}

// Executa uma operação assíncrona e trata qualquer erro em um só lugar.
// container (opcional): área que estava "Carregando..." e deve mostrar a falha.
export async function executar(operacao, container = null) {
    try {
        await operacao();
    } catch (erro) {
        mostrarMensagem(erro.message, true);
        if (container) {
            container.replaceChildren(criarAviso("Não foi possível carregar os dados.", "erro-lista"));
        }
    }
}
