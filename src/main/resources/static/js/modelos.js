import { config } from "./config.js";
import { criarBotao, criarCelula } from "./interface.js";

// Representa um colaborador vindo da API e sabe criar a própria linha da tabela
export class Colaborador {
    constructor(dados) {
        this.id = dados.id;
        this.nome = dados.nome;
        this.cargo = dados.cargo;
        this.lojaNome = dados.lojaNome;
        this.quantidadeFolgas = dados.quantidadeFolgas;
        this.diasFolga = dados.diasFolga;
    }

    temFolgasPendentes() {
        return this.quantidadeFolgas < config.folgasPorSemana;
    }

    descricaoFolgas() {
        if (this.quantidadeFolgas === 0) {
            return "Nenhuma folga lançada";
        }
        return this.diasFolga.join(", ");
    }

    // acoes: objeto com as funções aoEditar(id) e aoExcluir(id)
    criarLinha(acoes) {
        const linha = document.createElement("tr");

        const folgas = criarCelula(this.descricaoFolgas(), "Folgas");
        if (this.temFolgasPendentes()) {
            const selo = document.createElement("span");
            selo.className = "selo";
            selo.textContent = `Folgas pendentes (${this.quantidadeFolgas}/${config.folgasPorSemana})`;
            folgas.append(selo);
        }

        const celulaAcoes = document.createElement("td");
        celulaAcoes.className = "acoes-tabela";
        celulaAcoes.append(
            criarBotao("Editar", "botao-secundario", () => acoes.aoEditar(this.id)),
            criarBotao("Excluir", "botao-perigo", () => acoes.aoExcluir(this.id))
        );

        linha.append(
            criarCelula(this.nome, "Nome"),
            criarCelula(this.cargo, "Cargo"),
            criarCelula(this.lojaNome, "Loja"),
            folgas,
            celulaAcoes
        );
        return linha;
    }
}

// Representa um dia da escala e sabe criar a própria coluna da grade semanal
export class DiaEscala {
    constructor(dados, minimo) {
        this.diaSemana = dados.diaSemana;
        this.trabalhando = dados.trabalhando;
        this.folgando = dados.folgando;
        this.quantidadeTrabalhando = dados.quantidadeTrabalhando;
        this.minimo = minimo;
    }

    atendeMinimo() {
        return this.quantidadeTrabalhando >= this.minimo;
    }

    criarColuna() {
        const coluna = document.createElement("article");
        coluna.className = this.atendeMinimo() ? "dia" : "dia abaixo-minimo";

        const titulo = document.createElement("h3");
        titulo.textContent = config.diasSemana[this.diaSemana];

        const resumo = document.createElement("p");
        resumo.className = "resumo-dia";
        resumo.textContent = `${this.quantidadeTrabalhando} trabalhando`;

        coluna.append(
            titulo,
            resumo,
            criarGrupo("Trabalham", this.trabalhando),
            criarGrupo("Folgam", this.folgando)
        );

        if (!this.atendeMinimo()) {
            const aviso = document.createElement("p");
            aviso.className = "aviso";
            aviso.textContent = "Abaixo do mínimo";
            coluna.append(aviso);
        }
        return coluna;
    }
}

// Subtítulo + lista de nomes (ou "Ninguém") dentro de uma coluna do dia
function criarGrupo(titulo, nomes) {
    const grupo = document.createElement("div");
    const subtitulo = document.createElement("h4");
    subtitulo.textContent = titulo;
    grupo.append(subtitulo);

    if (nomes.length === 0) {
        const nenhum = document.createElement("p");
        nenhum.className = "vazio";
        nenhum.textContent = "Ninguém";
        grupo.append(nenhum);
        return grupo;
    }

    const lista = document.createElement("ul");
    for (const nome of nomes) {
        const item = document.createElement("li");
        item.textContent = nome;
        lista.append(item);
    }
    grupo.append(lista);
    return grupo;
}
