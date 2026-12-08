package com.ifsul.backend.escala.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ColaboradorRequest(
    @NotBlank(message = "Nome é obrigatório")
    @Size(max = 100, message = "Nome deve ter no máximo 100 caracteres")
    String nome,

    @NotBlank(message = "Cargo é obrigatório")
    @Size(max = 60, message = "Cargo deve ter no máximo 60 caracteres")
    String cargo,

    @NotNull(message = "Selecione uma loja")
    Long lojaId
) {
}
