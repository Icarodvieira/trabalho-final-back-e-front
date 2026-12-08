package com.ifsul.backend.escala.dto;

import jakarta.validation.constraints.NotNull;
import java.time.DayOfWeek;

public record FolgaRequest(
    @NotNull(message = "Selecione um colaborador")
    Long colaboradorId,

    // Recebe o nome do dia em inglês, como no enum DayOfWeek (ex.: "MONDAY")
    @NotNull(message = "Selecione o dia da semana")
    DayOfWeek diaSemana
) {
}
