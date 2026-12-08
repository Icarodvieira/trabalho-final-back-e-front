package com.ifsul.backend.escala.controller;

import com.ifsul.backend.escala.dto.LojaRequest;
import com.ifsul.backend.escala.dto.LojaResponse;
import com.ifsul.backend.escala.service.LojaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/lojas")
public class LojaController {

    private final LojaService service;

    public LojaController(LojaService service) {
        this.service = service;
    }

    @GetMapping
    public List<LojaResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public LojaResponse buscar(@PathVariable Long id) {
        return service.buscar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LojaResponse cadastrar(@Valid @RequestBody LojaRequest dados) {
        return service.cadastrar(dados);
    }

    @PutMapping("/{id}")
    public LojaResponse atualizar(@PathVariable Long id, @Valid @RequestBody LojaRequest dados) {
        return service.atualizar(id, dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}
