package com.ifsul.backend.escala.controller;

import com.ifsul.backend.escala.dto.FolgaRequest;
import com.ifsul.backend.escala.dto.FolgaResponse;
import com.ifsul.backend.escala.service.FolgaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/folgas")
public class FolgaController {

    private final FolgaService service;

    public FolgaController(FolgaService service) {
        this.service = service;
    }

    @GetMapping("/loja/{lojaId}")
    public List<FolgaResponse> listarPorLoja(@PathVariable Long lojaId) {
        return service.listarPorLoja(lojaId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FolgaResponse cadastrar(@Valid @RequestBody FolgaRequest dados) {
        return service.cadastrar(dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Long id) {
        service.remover(id);
    }
}
