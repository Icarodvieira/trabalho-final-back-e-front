package com.ifsul.backend.escala.dto;

import java.util.List;

public record ColaboradorResponse(
    Long id,
    String nome,
    String cargo,
    Long lojaId,
    String lojaNome,
    Integer quantidadeFolgas,
    List<String> diasFolga
) {
}
