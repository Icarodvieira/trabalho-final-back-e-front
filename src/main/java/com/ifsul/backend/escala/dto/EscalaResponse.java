package com.ifsul.backend.escala.dto;

import java.util.List;

// Visão da semana de uma loja; também é o conteúdo do arquivo JSON exportado
public record EscalaResponse(
    Long lojaId,
    String lojaNome,
    Integer minimoPorDia,
    Long totalColaboradores,
    List<DiaEscalaResponse> dias,
    List<String> alertas
) {
}
