package com.ifsul.backend.escala.dto;

public record LojaResponse(
    Long id,
    String nome,
    String cidade,
    Integer minimoPorDia,
    Long totalColaboradores
) {
}
