package com.ifsul.backend.escala.dto;

import java.time.DayOfWeek;
import java.util.List;

// Uma coluna da grade semanal: quem trabalha e quem folga naquele dia
public record DiaEscalaResponse(
    DayOfWeek diaSemana,
    String diaNome,
    List<String> trabalhando,
    List<String> folgando,
    int quantidadeTrabalhando,
    boolean atendeMinimo
) {
}
