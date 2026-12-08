import { config } from "./config.js";
import { chamarApi } from "./api.js";
import {
    criarBotao, criarCelula, criarTabela, executar, mostrarCarregando, mostrarMensagem, mostrarVazio
} from "./interface.js";

const formulario = document.querySelector("#formLoja");
const lista = document.querySelector("#listaLojas");
const tituloFormulario = document.querySelector("#tituloFormulario");
const botaoSalvar = document.querySelector("#salvarLoja");
const botaoCancelar = document.querySelector("#cancelarEdicao");
let lojaEmEdicao = null;

function cancelarEdicao() {
    lojaEmEdicao = null;
    formulario.reset();
    tituloFormulario.textContent = "Cadastrar loja";
    botaoSalvar.textContent = "Cadastrar loja";
    botaoCancelar.hidden = true;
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
    mostrarMensagem("Loja excluída com sucesso.");
}

function criarLinha(loja) {
    const linha = document.createElement("tr");

    const linkEscala = document.createElement("a");
    linkEscala.className = "botao-link botao-pequeno";
    linkEscala.href = `escala.html?loja=${loja.id}`;
    linkEscala.textContent = "Escala";

    const celulaAcoes = document.createElement("td");
    celulaAcoes.className = "acoes-tabela";
    celulaAcoes.append(
        criarBotao("Editar", "botao-secundario", () => executar(() => editarLoja(loja.id))),
        criarBotao("Excluir", "botao-perigo", () => executar(() => excluirLoja(loja.id))),
        linkEscala
    );

    linha.append(
        criarCelula(loja.nome, "Nome"),
        criarCelula(loja.cidade, "Cidade"),
        criarCelula(loja.minimoPorDia, "Mínimo por dia"),
        criarCelula(loja.totalColaboradores, "Colaboradores"),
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

    const tabela = criarTabela(["Nome", "Cidade", "Mínimo por dia", "Colaboradores", "Ações"]);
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
        mostrarMensagem(editando ? "Loja atualizada com sucesso." : "Loja cadastrada com sucesso.");
    });
});

botaoCancelar.addEventListener("click", cancelarEdicao);
document.querySelector("#atualizar").addEventListener("click", () => executar(async () => {
    await carregarLojas();
    mostrarMensagem("Dados atualizados.");
}, lista));

executar(carregarLojas, lista);
