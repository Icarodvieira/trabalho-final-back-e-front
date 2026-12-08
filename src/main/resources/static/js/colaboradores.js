import { config } from "./config.js";
import { chamarApi } from "./api.js";
import {
    criarTabela, executar, mostrarCarregando, mostrarMensagem, mostrarVazio, preencherSelecao
} from "./interface.js";
import { Colaborador } from "./modelos.js";

const formulario = document.querySelector("#formColaborador");
const selecaoLoja = document.querySelector("#lojaColaborador");
const tituloFormulario = document.querySelector("#tituloFormulario");
const botaoSalvar = document.querySelector("#salvarColaborador");
const botaoCancelar = document.querySelector("#cancelarEdicao");
const campoBusca = document.querySelector("#busca");
const filtroLoja = document.querySelector("#filtroLoja");
const contador = document.querySelector("#contador");
const lista = document.querySelector("#listaColaboradores");

// Objeto literal 2: estado da página (dados vindos da API, filtros e edição)
const estado = {
    colaboradores: [],
    lojas: [],
    busca: "",
    lojaFiltro: "",
    editandoId: null
};

// Busca e filtro acontecem no front, sobre a lista já carregada
function colaboradoresFiltrados() {
    const busca = estado.busca.trim().toLowerCase();
    return estado.colaboradores.filter(colaborador => {
        const nomeConfere = colaborador.nome.toLowerCase().includes(busca);
        const lojaConfere = estado.lojaFiltro === "" || String(colaborador.lojaId) === estado.lojaFiltro;
        return nomeConfere && lojaConfere;
    });
}

function renderizarTabela() {
    const filtrados = colaboradoresFiltrados();
    contador.textContent = `Mostrando ${filtrados.length} de ${estado.colaboradores.length} colaborador(es)`;

    if (estado.colaboradores.length === 0) {
        mostrarVazio(lista, "Nenhum colaborador cadastrado.");
        return;
    }
    if (filtrados.length === 0) {
        mostrarVazio(lista, "Nenhum colaborador encontrado.");
        return;
    }

    const tabela = criarTabela(["Nome", "Cargo", "Loja", "Folgas", "Ações"]);
    const acoes = {
        aoEditar: id => executar(() => editarColaborador(id)),
        aoExcluir: id => executar(() => excluirColaborador(id))
    };
    for (const dados of filtrados) {
        // Cada linha é criada pelo método criarLinha da classe Colaborador
        tabela.tBodies[0].append(new Colaborador(dados).criarLinha(acoes));
    }
    lista.replaceChildren(tabela);
}

async function carregarDados() {
    mostrarCarregando(lista);
    const [colaboradores, lojas] = await Promise.all([
        chamarApi(config.endpoints.colaboradores),
        chamarApi(config.endpoints.lojas)
    ]);

    estado.colaboradores = colaboradores;
    estado.lojas = lojas;
    preencherSelecao(selecaoLoja, estado.lojas, loja => loja.nome);
    preencherSelecao(filtroLoja, estado.lojas, loja => loja.nome, "Todas as lojas");
    estado.lojaFiltro = filtroLoja.value;
    renderizarTabela();
}

function cancelarEdicao() {
    estado.editandoId = null;
    formulario.reset();
    tituloFormulario.textContent = "Cadastrar colaborador";
    botaoSalvar.textContent = "Cadastrar colaborador";
    botaoCancelar.hidden = true;
}

async function editarColaborador(id) {
    const colaborador = await chamarApi(`${config.endpoints.colaboradores}/${id}`);
    estado.editandoId = colaborador.id;
    formulario.elements.nome.value = colaborador.nome;
    formulario.elements.cargo.value = colaborador.cargo;
    selecaoLoja.value = String(colaborador.lojaId);
    tituloFormulario.textContent = "Editar colaborador";
    botaoSalvar.textContent = "Salvar alterações";
    botaoCancelar.hidden = false;
    formulario.elements.nome.focus();
}

async function excluirColaborador(id) {
    if (!confirm("Confirma a exclusão deste colaborador?")) {
        return;
    }
    await chamarApi(`${config.endpoints.colaboradores}/${id}`, "DELETE");
    if (estado.editandoId === id) {
        cancelarEdicao();
    }
    await carregarDados();
    mostrarMensagem("Colaborador excluído com sucesso.");
}

formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    executar(async () => {
        const dados = new FormData(formulario);
        const editando = estado.editandoId !== null;
        const caminho = editando
            ? `${config.endpoints.colaboradores}/${estado.editandoId}`
            : config.endpoints.colaboradores;

        await chamarApi(caminho, editando ? "PUT" : "POST", {
            nome: dados.get("nome"),
            cargo: dados.get("cargo"),
            lojaId: Number(dados.get("lojaId"))
        });

        cancelarEdicao();
        await carregarDados();
        mostrarMensagem(editando ? "Colaborador atualizado com sucesso." : "Colaborador cadastrado com sucesso.");
    });
});

// Evento input: filtra a cada letra digitada
campoBusca.addEventListener("input", () => {
    estado.busca = campoBusca.value;
    renderizarTabela();
});

// Evento change: filtra quando outra loja é escolhida
filtroLoja.addEventListener("change", () => {
    estado.lojaFiltro = filtroLoja.value;
    renderizarTabela();
});

botaoCancelar.addEventListener("click", cancelarEdicao);
document.querySelector("#atualizar").addEventListener("click", () => executar(async () => {
    await carregarDados();
    mostrarMensagem("Dados atualizados.");
}, lista));

executar(carregarDados, lista);
