import { config } from "./config.js";
import { abreviarDia, criarBotao, criarCelula, criarCelulaComDetalhe } from "./interface.js";

// Representa um colaborador vindo da API e sabe se desenhar na tela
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
        return `${this.quantidadeFolgas} de ${config.folgasPorSemana} folgas`;
    }

    // Selo amarelo quando faltam folgas, verde quando está completo
    criarSelo() {
        const selo = document.createElement("span");
        selo.className = this.temFolgasPendentes() ? "selo selo-pendente" : "selo selo-ok";
        selo.textContent = this.descricaoFolgas();
        return selo;
    }

    // Linha da tabela de colaboradores. acoes: { aoEditar(id), aoExcluir(id) }
    criarLinha(acoes) {
        const linha = document.createElement("tr");

        const folgas = document.createElement("td");
        folgas.dataset.rotulo = "Folgas";
        for (const dia of this.diasFolga) {
            const etiqueta = document.createElement("span");
            etiqueta.className = "chip";
            etiqueta.textContent = abreviarDia(dia);
            etiqueta.title = dia;
            folgas.append(etiqueta);
        }
        folgas.append(this.criarSelo());

        const celulaAcoes = document.createElement("td");
        celulaAcoes.className = "acoes-tabela";
        celulaAcoes.append(
            criarBotao("Editar", "botao-secundario", () => acoes.aoEditar(this.id)),
            criarBotao("Excluir", "botao-perigo", () => acoes.aoExcluir(this.id))
        );

        linha.append(
            criarCelulaComDetalhe(this.nome, this.cargo, "Colaborador"),
            criarCelula(this.lojaNome, "Loja"),
            folgas,
            celulaAcoes
        );
        return linha;
    }
}

// Representa um dia da escala (uma coluna do quadro de folgas)
export class DiaEscala {
    constructor(dados, minimo) {
        this.diaSemana = dados.diaSemana;
        this.nome = config.diasSemana[dados.diaSemana];
        this.quantidadeTrabalhando = dados.quantidadeTrabalhando;
        this.minimo = minimo;
    }

    atendeMinimo() {
        return this.quantidadeTrabalhando >= this.minimo;
    }

    // Mesma regra do backend: mais uma folga tira uma pessoa do trabalho neste dia
    podeTerMaisUmaFolga() {
        return this.quantidadeTrabalhando - 1 >= this.minimo;
    }

    // Título da coluna: "Seg", com o nome completo para leitores de tela
    criarTitulo() {
        const titulo = document.createElement("th");
        titulo.scope = "col";
        if (!this.atendeMinimo()) {
            titulo.className = "abaixo";
        }
        const abreviacao = document.createElement("abbr");
        abreviacao.title = this.nome;
        abreviacao.textContent = abreviarDia(this.nome);
        titulo.append(abreviacao);
        return titulo;
    }

    // Rodapé da coluna: "3/3" em verde, ou em vermelho se estiver abaixo do mínimo
    criarContagem() {
        const celula = document.createElement("td");
        const contagem = document.createElement("span");
        contagem.className = this.atendeMinimo() ? "contagem" : "contagem abaixo";
        contagem.textContent = `${this.quantidadeTrabalhando}/${this.minimo}`;
        contagem.title = `${this.quantidadeTrabalhando} trabalhando, mínimo ${this.minimo}`;
        celula.append(contagem);
        return celula;
    }
}

// Números da semana usados no início e na escala
export function resumirEscala(escala) {
    const necessarias = escala.totalColaboradores * config.folgasPorSemana;
    // Soma quantas pessoas folgam em cada dia = total de folgas lançadas
    const lancadas = escala.dias.reduce((soma, dia) => soma + dia.folgando.length, 0);
    // Em cada dia cabem (total - mínimo) folgas sem deixar o dia abaixo do mínimo
    const vagas = Math.max(escala.totalColaboradores - escala.minimoPorDia, 0) * 7;

    let situacao = { texto: "Escala completa", classe: "selo-ok" };
    if (escala.dias.some(dia => !dia.atendeMinimo)) {
        situacao = { texto: "Abaixo do mínimo", classe: "selo-erro" };
    } else if (lancadas < necessarias) {
        situacao = { texto: `Faltam ${necessarias - lancadas} folga(s)`, classe: "selo-pendente" };
    }

    return { necessarias, lancadas, vagas, situacao };
}
