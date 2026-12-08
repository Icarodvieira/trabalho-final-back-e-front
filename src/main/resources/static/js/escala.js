import { config } from "./config.js";
import { baixarEscala, chamarApi } from "./api.js";
import { executar, mostrarCarregando, mostrarMensagem, mostrarVazio } from "./interface.js";
import { Colaborador, DiaEscala, resumirEscala } from "./modelos.js";

const abas = document.querySelector("#abasLojas");
const botaoExportar = document.querySelector("#exportar");
const conteudo = document.querySelector("#conteudoEscala");
const indicadores = document.querySelector("#indicadores");
const situacaoCapacidade = document.querySelector("#situacaoCapacidade");
const seloSituacao = document.querySelector("#seloSituacao");
const quadro = document.querySelector("#quadro");
const listaAlertas = document.querySelector("#listaAlertas");

// Dados da tela, recarregados da API após cada operação
const dadosDaTela = {
    lojas: [],
    lojaId: null,
    escala: null,
    folgas: [],
    colaboradores: []
};

// ---------- Carga ----------

async function carregarLojas() {
    mostrarCarregando(abas);
    dadosDaTela.lojas = await chamarApi(config.endpoints.lojas);

    if (dadosDaTela.lojas.length === 0) {
        mostrarVazio(abas, "Nenhuma loja cadastrada. Comece pela página Lojas.");
        botaoExportar.hidden = true;
        return;
    }

    // escala.html?loja=2 abre com a loja 2; sem parâmetro, abre a primeira loja
    const lojaDaUrl = new URLSearchParams(location.search).get("loja");
    const existe = dadosDaTela.lojas.some(loja => String(loja.id) === lojaDaUrl);
    dadosDaTela.lojaId = existe ? lojaDaUrl : String(dadosDaTela.lojas[0].id);

    renderizarAbas();
    await carregarEscala();
}

async function carregarEscala() {
    const lojaId = dadosDaTela.lojaId;
    conteudo.hidden = false;
    mostrarCarregando(quadro);
    mostrarCarregando(listaAlertas);

    const [escala, folgas, colaboradores] = await Promise.all([
        chamarApi(`${config.endpoints.lojas}/${lojaId}/escala`),
        chamarApi(`${config.endpoints.folgas}/loja/${lojaId}`),
        chamarApi(`${config.endpoints.colaboradores}?lojaId=${lojaId}`)
    ]);
    dadosDaTela.escala = escala;
    dadosDaTela.folgas = folgas;
    dadosDaTela.colaboradores = colaboradores;

    renderizarIndicadores();
    renderizarQuadro();
    renderizarAlertas();
}

// ---------- Abas das lojas ----------

function renderizarAbas() {
    const botoes = dadosDaTela.lojas.map(loja => {
        const aba = document.createElement("button");
        aba.type = "button";
        aba.className = "aba";
        aba.textContent = loja.nome;
        aba.setAttribute("aria-pressed", String(String(loja.id) === dadosDaTela.lojaId));
        aba.addEventListener("click", () => selecionarLoja(String(loja.id)));
        return aba;
    });
    abas.replaceChildren(...botoes);
}

function selecionarLoja(lojaId) {
    dadosDaTela.lojaId = lojaId;
    // Mantém ?loja= na URL para que recarregar a página não perca a loja escolhida
    history.replaceState(null, "", `?loja=${lojaId}`);
    renderizarAbas();
    executar(carregarEscala, quadro);
}

// ---------- Indicadores ----------

function renderizarIndicadores() {
    const { escala } = dadosDaTela;
    const resumo = resumirEscala(escala);

    const progresso = document.createElement("progress");
    progresso.max = Math.max(resumo.necessarias, 1);
    progresso.value = resumo.lancadas;

    indicadores.replaceChildren(
        criarIndicador("Colaboradores", escala.totalColaboradores),
        criarIndicador("Mínimo por dia", escala.minimoPorDia),
        criarIndicador("Folgas lançadas", `${resumo.lancadas} de ${resumo.necessarias}`, progresso),
        criarIndicador("Folgas que cabem", resumo.vagas, criarTextoPequeno("sem deixar dia abaixo do mínimo"))
    );

    seloSituacao.className = `selo ${resumo.situacao.classe}`;
    seloSituacao.textContent = resumo.situacao.texto;

    // Só aparece quando a conta não fecha: a equipe não comporta a 5x2 com este mínimo
    const naoCabe = escala.totalColaboradores > 0 && resumo.necessarias > resumo.vagas;
    situacaoCapacidade.hidden = !naoCabe;
    situacaoCapacidade.textContent = `Com mínimo de ${escala.minimoPorDia} por dia, esta equipe não comporta`
        + ` a escala 5x2: são necessárias ${resumo.necessarias} folgas e só cabem ${resumo.vagas}.`;
}

function criarIndicador(titulo, valor, complemento = null) {
    const item = document.createElement("div");
    const termo = document.createElement("dt");
    const definicao = document.createElement("dd");
    termo.textContent = titulo;
    definicao.textContent = valor;
    if (complemento) {
        definicao.append(complemento);
    }
    item.append(termo, definicao);
    return item;
}

function criarTextoPequeno(texto) {
    const pequeno = document.createElement("small");
    pequeno.textContent = texto;
    return pequeno;
}

// ---------- Quadro de folgas ----------

function renderizarQuadro() {
    const { escala, colaboradores } = dadosDaTela;
    const dias = escala.dias.map(dia => new DiaEscala(dia, escala.minimoPorDia));

    const tabela = document.createElement("table");
    tabela.className = "quadro";

    // Cabeçalho: Colaborador | Seg ... Dom | Folgas
    const cabecalho = tabela.createTHead().insertRow();
    cabecalho.append(
        criarTitulo("Colaborador"),
        ...dias.map(dia => dia.criarTitulo()),
        criarTitulo("Folgas")
    );

    // Uma linha por colaborador, com um botão por dia
    const corpo = tabela.createTBody();
    for (const dados of colaboradores) {
        const colaborador = new Colaborador(dados);
        const linha = corpo.insertRow();
        const celulaSelo = document.createElement("td");
        celulaSelo.append(colaborador.criarSelo());
        linha.append(
            criarCelulaNome(colaborador),
            ...dias.map(dia => criarCelulaDia(colaborador, dia)),
            celulaSelo
        );
    }
    if (colaboradores.length === 0) {
        const celula = corpo.insertRow().insertCell();
        celula.colSpan = dias.length + 2;
        celula.className = "vazio";
        celula.textContent = "Nenhum colaborador nesta loja. Cadastre a equipe na página Colaboradores.";
    }

    // Rodapé: quantas pessoas trabalham em cada dia (vermelho se abaixo do mínimo)
    const rodape = tabela.createTFoot().insertRow();
    rodape.append(
        criarTitulo("Trabalhando", "row"),
        ...dias.map(dia => dia.criarContagem()),
        document.createElement("td")
    );

    quadro.replaceChildren(tabela);
}

function criarTitulo(texto, escopo = "col") {
    const titulo = document.createElement("th");
    titulo.scope = escopo;
    titulo.textContent = texto;
    return titulo;
}

function criarCelulaNome(colaborador) {
    const celula = document.createElement("th");
    celula.scope = "row";
    const nome = document.createElement("strong");
    nome.textContent = colaborador.nome;
    const cargo = document.createElement("span");
    cargo.className = "detalhe";
    cargo.textContent = colaborador.cargo;
    celula.append(nome, cargo);
    return celula;
}

// Cada célula é um botão: com folga, o clique remove; sem folga, o clique lança
function criarCelulaDia(colaborador, dia) {
    const celula = document.createElement("td");
    const botao = document.createElement("button");
    botao.type = "button";
    const nomeDia = dia.nome.toLowerCase();
    const folga = dadosDaTela.folgas.find(item =>
        item.colaboradorId === colaborador.id && item.diaSemana === dia.diaSemana);

    let acao;
    if (folga) {
        botao.className = "celula folga";
        botao.textContent = "Folga";
        botao.title = "Clique para remover a folga";
        botao.setAttribute("aria-label", `Remover folga de ${colaborador.nome} (${nomeDia})`);
        acao = () => removerFolga(colaborador, folga, dia);
    } else {
        const motivo = motivoDoBloqueio(colaborador, dia);
        botao.className = motivo ? "celula bloqueada" : "celula livre";
        botao.textContent = "+ folga";
        botao.title = motivo || `Lançar folga (ficam ${dia.quantidadeTrabalhando - 1} trabalhando)`;
        botao.setAttribute("aria-label", `Lançar folga para ${colaborador.nome} (${nomeDia})`);
        acao = () => lancarFolga(colaborador, dia);
    }

    botao.addEventListener("click", () => {
        botao.disabled = true; // evita clique duplo enquanto a API responde
        executar(acao).finally(() => {
            botao.disabled = false;
        });
    });
    celula.append(botao);
    return celula;
}

// Avisa antes do clique por que a folga não é permitida (mesmas regras do backend).
// O clique continua possível: nesse caso o backend recusa e a mensagem dele aparece na tela.
function motivoDoBloqueio(colaborador, dia) {
    if (!colaborador.temFolgasPendentes()) {
        return `${colaborador.nome} já tem ${config.folgasPorSemana} folgas na semana`;
    }
    if (!dia.podeTerMaisUmaFolga()) {
        return `${dia.nome} ficaria com ${dia.quantidadeTrabalhando - 1} trabalhando (mínimo ${dia.minimo})`;
    }
    return "";
}

async function lancarFolga(colaborador, dia) {
    await chamarApi(config.endpoints.folgas, "POST", {
        colaboradorId: colaborador.id,
        diaSemana: dia.diaSemana
    });
    await carregarEscala();
    mostrarMensagem(`Folga lançada: ${colaborador.nome}, ${dia.nome.toLowerCase()}.`);
}

async function removerFolga(colaborador, folga, dia) {
    await chamarApi(`${config.endpoints.folgas}/${folga.id}`, "DELETE");
    await carregarEscala();
    mostrarMensagem(`Folga removida: ${colaborador.nome}, ${dia.nome.toLowerCase()}.`);
}

// ---------- Alertas ----------

function renderizarAlertas() {
    const { alertas } = dadosDaTela.escala;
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

// ---------- Eventos ----------

botaoExportar.addEventListener("click", () => executar(async () => {
    await baixarEscala(dadosDaTela.lojaId);
    mostrarMensagem("Escala exportada em JSON.");
}));

executar(carregarLojas, abas);
