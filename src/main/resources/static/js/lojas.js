import { config } from "./config.js";
import { chamarApi } from "./api.js";
import {
    criarBotao, criarCelula, criarCelulaComDetalhe, criarTabela,
    executar, mostrarCarregando, mostrarMensagem, mostrarVazio
} from "./interface.js";

const formulario = document.querySelector("#formLoja");
const painelFormulario = document.querySelector("#painelFormulario");
const lista = document.querySelector("#listaLojas");
const tituloFormulario = document.querySelector("#tituloFormulario");
const botaoSalvar = document.querySelector("#salvarLoja");
const botaoCancelar = document.querySelector("#cancelarEdicao");
let lojaEmEdicao = null;

function cancelarEdicao() {
    lojaEmEdicao = null;
    formulario.reset();
    tituloFormulario.textContent = "Nova loja";
    botaoSalvar.textContent = "Cadastrar";
    botaoCancelar.hidden = true;
    painelFormulario.classList.remove("editando");
}

async function editarLoja(id) {
    const loja = await chamarApi(`${config.endpoints.lojas}/${id}`);
    lojaEmEdicao = loja.id;
    formulario.elements.nome.value = loja.nome;
    formulario.elements.cidade.value = loja.cidade;
    formulario.elements.minimoPorDia.value = loja.minimoPorDia;
    tituloFormulario.textContent = "Editar loja";
    botaoSalvar.textContent = "Salvar alterações";
    botaoCancelar.hidden = false;
    painelFormulario.classList.add("editando");
    painelFormulario.scrollIntoView({ behavior: "smooth", block: "nearest" });
    formulario.elements.nome.focus();
}

async function excluirLoja(id) {
    if (!confirm("Confirma a exclusão desta loja?")) {
        return;
    }
    await chamarApi(`${config.endpoints.lojas}/${id}`, "DELETE");
    if (lojaEmEdicao === id) {
        cancelarEdicao();
    }
    await carregarLojas();
    mostrarMensagem("Loja excluída.");
}

function criarLinha(loja) {
    const linha = document.createElement("tr");

    const equipe = criarCelula(`${loja.totalColaboradores} pessoa(s) `, "Equipe");
    if (loja.totalColaboradores < loja.minimoPorDia) {
        const selo = document.createElement("span");
        selo.className = "selo selo-erro";
        selo.textContent = "menor que o mínimo";
        equipe.append(selo);
    }

    const linkEscala = document.createElement("a");
    linkEscala.className = "botao-link botao-pequeno";
    linkEscala.href = `escala.html?loja=${loja.id}`;
    linkEscala.textContent = "Escala";

    const celulaAcoes = document.createElement("td");
    celulaAcoes.className = "acoes-tabela";
    celulaAcoes.append(
        linkEscala,
        criarBotao("Editar", "botao-secundario", () => executar(() => editarLoja(loja.id))),
        criarBotao("Excluir", "botao-perigo", () => executar(() => excluirLoja(loja.id)))
    );

    linha.append(
        criarCelulaComDetalhe(loja.nome, loja.cidade, "Loja"),
        criarCelula(`${loja.minimoPorDia} por dia`, "Mínimo"),
        equipe,
        celulaAcoes
    );
    return linha;
}

async function carregarLojas() {
    mostrarCarregando(lista);
    const lojas = await chamarApi(config.endpoints.lojas);

    if (lojas.length === 0) {
        mostrarVazio(lista, "Nenhuma loja cadastrada.");
        return;
    }

    const tabela = criarTabela(["Loja", "Mínimo", "Equipe", ""]);
    tabela.tBodies[0].append(...lojas.map(criarLinha));
    lista.replaceChildren(tabela);
}

formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    executar(async () => {
        const dados = new FormData(formulario);
        const editando = lojaEmEdicao !== null;
        const caminho = editando ? `${config.endpoints.lojas}/${lojaEmEdicao}` : config.endpoints.lojas;

        await chamarApi(caminho, editando ? "PUT" : "POST", {
            nome: dados.get("nome"),
            cidade: dados.get("cidade"),
            minimoPorDia: Number(dados.get("minimoPorDia"))
        });

        cancelarEdicao();
        await carregarLojas();
        mostrarMensagem(editando ? "Loja atualizada." : "Loja cadastrada.");
    });
});

botaoCancelar.addEventListener("click", cancelarEdicao);

executar(carregarLojas, lista);
