package com.ifsul.backend.escala.dto;

import java.time.DayOfWeek;

public record FolgaResponse(
    Long id,
    Long colaboradorId,
    String colaboradorNome,
    DayOfWeek diaSemana,
    String diaNome
) {
}
