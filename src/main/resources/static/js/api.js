import { config } from "./config.js";

// Se a resposta for de erro, lança um Error com a mensagem do backend ({"erro": "..."})
async function verificarResposta(resposta) {
    if (resposta.ok) {
        return;
    }

    const tipo = resposta.headers.get("content-type") || "";
    if (tipo.includes("application/json")) {
        const erro = await resposta.json();
        throw new Error(erro.erro || `Erro HTTP ${resposta.status}`);
    }
    throw new Error(`Erro HTTP ${resposta.status}: não foi possível concluir a operação.`);
}

// fetch só falha sozinho quando não há conexão; troca a mensagem técnica por uma em português
async function enviar(caminho, configuracao = {}) {
    try {
        return await fetch(caminho, configuracao);
    } catch {
        throw new Error("Não foi possível conectar ao servidor. Verifique se a aplicação está em execução.");
    }
}

export async function chamarApi(caminho, metodo = "GET", dados = null) {
    const configuracao = { method: metodo };
    if (dados !== null) {
        configuracao.headers = { "Content-Type": "application/json" };
        configuracao.body = JSON.stringify(dados);
    }

    const resposta = await enviar(caminho, configuracao);
    await verificarResposta(resposta);
    return resposta.status === 204 ? null : resposta.json();
}

// Baixa o JSON da escala: recebe o arquivo como blob e clica num link temporário
export async function baixarEscala(lojaId) {
    const resposta = await enviar(`${config.endpoints.lojas}/${lojaId}/escala/exportar/json`);
    await verificarResposta(resposta);

    const arquivo = await resposta.blob();
    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");
    link.href = url;
    link.download = `escala-loja-${lojaId}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
