package com.ifsul.backend.escala.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LojaRequest(
    @NotBlank(message = "Nome é obrigatório")
    @Size(max = 100, message = "Nome deve ter no máximo 100 caracteres")
    String nome,

    @NotBlank(message = "Cidade é obrigatória")
    @Size(max = 80, message = "Cidade deve ter no máximo 80 caracteres")
    String cidade,

    @NotNull(message = "Mínimo por dia é obrigatório")
    @Min(value = 1, message = "Mínimo por dia deve ser pelo menos 1")
    Integer minimoPorDia
) {
}
