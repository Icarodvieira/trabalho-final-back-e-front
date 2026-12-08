import { config } from "./config.js";
import { baixarEscala, chamarApi } from "./api.js";
import {
    criarBotao, executar, mostrarCarregando, mostrarMensagem, mostrarVazio, preencherSelecao
} from "./interface.js";
import { DiaEscala } from "./modelos.js";

const selecaoLoja = document.querySelector("#selecaoLoja");
const semLoja = document.querySelector("#semLoja");
const conteudo = document.querySelector("#conteudoEscala");
const formulario = document.querySelector("#formFolga");
const selecaoColaborador = document.querySelector("#selecaoColaborador");
const selecaoDia = document.querySelector("#selecaoDia");
const dicaFolga = document.querySelector("#dicaFolga");
const botaoLancar = document.querySelector("#lancarFolga");
const tituloSemana = document.querySelector("#tituloSemana");
const resumoLoja = document.querySelector("#resumoLoja");
const indicadores = document.querySelector("#indicadores");
const situacaoCapacidade = document.querySelector("#situacaoCapacidade");
const grade = document.querySelector("#grade");
const listaFolgas = document.querySelector("#listaFolgas");
const listaAlertas = document.querySelector("#listaAlertas");

// Dados da loja selecionada, recarregados após cada operação
const dadosDaLoja = {
    escala: null,
    folgas: [],
    colaboradores: []
};

async function carregarLojas() {
    const lojas = await chamarApi(config.endpoints.lojas);
    preencherSelecao(selecaoLoja, lojas, loja => `${loja.nome} (${loja.cidade})`);

    // escala.html?loja=1 abre a página com a loja já selecionada
    const lojaDaUrl = new URLSearchParams(location.search).get("loja");
    if (lojas.some(loja => String(loja.id) === lojaDaUrl)) {
        selecaoLoja.value = lojaDaUrl;
    }
    await carregarEscala();
}

async function carregarEscala() {
    const lojaId = selecaoLoja.value;
    conteudo.hidden = !lojaId;
    semLoja.hidden = Boolean(lojaId);
    if (!lojaId) {
        return;
    }

    mostrarCarregando(grade);
    mostrarCarregando(listaFolgas);
    mostrarCarregando(listaAlertas);

    const [escala, folgas, colaboradores] = await Promise.all([
        chamarApi(`${config.endpoints.lojas}/${lojaId}/escala`),
        chamarApi(`${config.endpoints.folgas}/loja/${lojaId}`),
        chamarApi(`${config.endpoints.colaboradores}?lojaId=${lojaId}`)
    ]);
    dadosDaLoja.escala = escala;
    dadosDaLoja.folgas = folgas;
    dadosDaLoja.colaboradores = colaboradores;

    renderizarCabecalho();
    renderizarCapacidade();
    renderizarGrade();
    renderizarFolgas();
    renderizarAlertas();
    preencherSelecao(selecaoColaborador, colaboradores,
        colaborador => `${colaborador.nome} (${colaborador.quantidadeFolgas} de ${config.folgasPorSemana} folgas)`);
    atualizarDiasDisponiveis();
}

function renderizarCabecalho() {
    const { escala } = dadosDaLoja;
    tituloSemana.textContent = `Semana — ${escala.lojaNome}`;
    resumoLoja.textContent = `${escala.totalColaboradores} colaborador(es) · mínimo de ${escala.minimoPorDia} por dia`;
}

// Capacidade: quantas folgas cabem na semana sem deixar nenhum dia abaixo do mínimo
function renderizarCapacidade() {
    const { escala, folgas } = dadosDaLoja;
    const total = escala.totalColaboradores;
    const necessarias = total * config.folgasPorSemana;
    const vagasPorDia = Math.max(total - escala.minimoPorDia, 0);
    const vagas = vagasPorDia * 7;
    const lancadas = folgas.length;

    indicadores.replaceChildren(
        criarIndicador("Folgas necessárias", necessarias, `${total} colaborador(es) × ${config.folgasPorSemana}`),
        criarIndicador("Vagas na semana", vagas, `${vagasPorDia} por dia × 7 dias`),
        criarIndicador("Folgas lançadas", lancadas, `faltam ${necessarias - lancadas}`)
    );

    situacaoCapacidade.className = "situacao";
    if (total === 0) {
        situacaoCapacidade.textContent = "A loja ainda não tem colaboradores.";
    } else if (necessarias > vagas) {
        situacaoCapacidade.className = "situacao aviso";
        situacaoCapacidade.textContent = `Com mínimo de ${escala.minimoPorDia} por dia, esta equipe não comporta`
            + ` a escala 5x2: são necessárias ${necessarias} folgas e só cabem ${vagas}.`;
    } else if (lancadas === necessarias) {
        situacaoCapacidade.textContent = "Todas as folgas da semana foram lançadas.";
    } else {
        situacaoCapacidade.textContent = `A escala comporta todas as folgas: faltam ${necessarias - lancadas} para completar a 5x2.`;
    }
}

function criarIndicador(titulo, valor, detalhe) {
    const item = document.createElement("div");
    const termo = document.createElement("dt");
    const definicao = document.createElement("dd");
    const explicacao = document.createElement("small");
    termo.textContent = titulo;
    definicao.textContent = valor;
    explicacao.textContent = detalhe;
    definicao.append(explicacao);
    item.append(termo, definicao);
    return item;
}

function renderizarGrade() {
    const { escala } = dadosDaLoja;
    // A classe DiaEscala cria cada uma das 7 colunas
    const colunas = escala.dias.map(dia => new DiaEscala(dia, escala.minimoPorDia).criarColuna());
    grade.replaceChildren(...colunas);
}

function renderizarFolgas() {
    const { folgas } = dadosDaLoja;
    if (folgas.length === 0) {
        mostrarVazio(listaFolgas, "Nenhuma folga lançada para esta loja.");
        return;
    }

    const lista = document.createElement("ul");
    lista.className = "lista-itens";
    for (const folga of folgas) {
        const item = document.createElement("li");
        const texto = document.createElement("span");
        texto.textContent = `${folga.colaboradorNome} — ${config.diasSemana[folga.diaSemana]}`;
        item.append(texto, criarBotao("Remover", "botao-perigo", () => executar(() => removerFolga(folga))));
        lista.append(item);
    }
    listaFolgas.replaceChildren(lista);
}

function renderizarAlertas() {
    const { alertas } = dadosDaLoja.escala;
    if (alertas.length === 0) {
        mostrarVazio(listaAlertas, "Nenhum alerta: todas as folgas lançadas e todos os dias com o mínimo.");
        return;
    }

    const lista = document.createElement("ul");
    lista.className = "lista-alertas";
    for (const alerta of alertas) {
        const item = document.createElement("li");
        item.textContent = alerta;
        lista.append(item);
    }
    listaAlertas.replaceChildren(lista);
}

// Mostra antes do envio quais dias são possíveis para o colaborador escolhido.
// É a mesma regra do backend (que continua validando): a folga não pode deixar o dia abaixo do mínimo.
function atualizarDiasDisponiveis() {
    const { escala, folgas, colaboradores } = dadosDaLoja;
    const colaborador = colaboradores.find(item => String(item.id) === selecaoColaborador.value);
    selecaoDia.replaceChildren(new Option("Selecione", ""));

    if (!colaborador) {
        bloquearDias("Escolha um colaborador para ver os dias disponíveis.");
        return;
    }
    if (colaborador.quantidadeFolgas >= config.folgasPorSemana) {
        bloquearDias(`${colaborador.nome} já tem ${config.folgasPorSemana} folgas na semana (escala 5x2).`);
        return;
    }

    const diasDoColaborador = folgas
        .filter(folga => folga.colaboradorId === colaborador.id)
        .map(folga => folga.diaSemana);
    let disponiveis = 0;

    for (const dia of escala.dias) {
        const nome = config.diasSemana[dia.diaSemana];
        const ficariam = dia.quantidadeTrabalhando - 1;
        const opcao = new Option(nome, dia.diaSemana);

        if (diasDoColaborador.includes(dia.diaSemana)) {
            opcao.text = `${nome} — já folga neste dia`;
            opcao.disabled = true;
        } else if (ficariam < escala.minimoPorDia) {
            opcao.text = `${nome} — ficaria com ${ficariam}, abaixo do mínimo`;
            opcao.disabled = true;
        } else {
            opcao.text = `${nome} — ficam ${ficariam} trabalhando`;
            disponiveis++;
        }
        selecaoDia.add(opcao);
    }

    if (disponiveis === 0) {
        bloquearDias("Nenhum dia disponível: qualquer folga deixaria a loja abaixo do mínimo.");
        return;
    }
    selecaoDia.disabled = false;
    botaoLancar.disabled = false;
    dicaFolga.textContent = `${disponiveis} dia(s) disponível(is). Os demais aparecem desabilitados com o motivo.`;
}

function bloquearDias(texto) {
    selecaoDia.disabled = true;
    botaoLancar.disabled = true;
    dicaFolga.textContent = texto;
}

async function removerFolga(folga) {
    if (!confirm(`Remover a folga de ${folga.colaboradorNome} (${config.diasSemana[folga.diaSemana]})?`)) {
        return;
    }
    await chamarApi(`${config.endpoints.folgas}/${folga.id}`, "DELETE");
    await carregarEscala();
    mostrarMensagem("Folga removida com sucesso.");
}

formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    executar(async () => {
        const dados = new FormData(formulario);
        await chamarApi(config.endpoints.folgas, "POST", {
            colaboradorId: Number(dados.get("colaboradorId")),
            diaSemana: dados.get("diaSemana")
        });
        await carregarEscala();
        mostrarMensagem("Folga lançada com sucesso.");
    });
});

selecaoColaborador.addEventListener("change", atualizarDiasDisponiveis);

selecaoLoja.addEventListener("change", () => {
    // Mantém ?loja= na URL para que recarregar a página não perca a loja escolhida
    const url = new URL(location.href);
    url.searchParams.set("loja", selecaoLoja.value);
    history.replaceState(null, "", url);
    executar(carregarEscala, grade);
});

document.querySelector("#exportar").addEventListener("click", () => executar(async () => {
    await baixarEscala(selecaoLoja.value);
    mostrarMensagem("Escala exportada com sucesso.");
}));

executar(carregarLojas, semLoja);
