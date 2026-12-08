package com.ifsul.backend.escala.service;

import org.springframework.stereotype.Service;
import tools.jackson.databind.json.JsonMapper;

@Service
public class ExportacaoService {

    private final EscalaService escalaService;
    private final JsonMapper jsonMapper;

    public ExportacaoService(EscalaService escalaService, JsonMapper jsonMapper) {
        this.escalaService = escalaService;
        this.jsonMapper = jsonMapper;
    }

    // O arquivo exportado é a própria escala da loja, formatada com recuo para leitura
    public String exportarEscalaJson(Long lojaId) {
        return jsonMapper
            .writerWithDefaultPrettyPrinter()
            .writeValueAsString(escalaService.montarEscala(lojaId));
    }
}
