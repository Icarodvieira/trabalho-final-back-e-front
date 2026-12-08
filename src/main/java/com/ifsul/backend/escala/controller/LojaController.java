package com.ifsul.backend.escala.controller;

import com.ifsul.backend.escala.dto.EscalaResponse;
import com.ifsul.backend.escala.dto.LojaRequest;
import com.ifsul.backend.escala.dto.LojaResponse;
import com.ifsul.backend.escala.service.EscalaService;
import com.ifsul.backend.escala.service.ExportacaoService;
import com.ifsul.backend.escala.service.LojaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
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
    private final EscalaService escalaService;
    private final ExportacaoService exportacaoService;

    public LojaController(LojaService service, EscalaService escalaService,
                          ExportacaoService exportacaoService) {
        this.service = service;
        this.escalaService = escalaService;
        this.exportacaoService = exportacaoService;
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

    @GetMapping("/{id}/escala")
    public EscalaResponse escala(@PathVariable Long id) {
        return escalaService.montarEscala(id);
    }

    // Content-Disposition: attachment faz o navegador baixar o arquivo em vez de exibi-lo
    @GetMapping("/{id}/escala/exportar/json")
    public ResponseEntity<String> exportarEscalaJson(@PathVariable Long id) {
        String json = exportacaoService.exportarEscalaJson(id);
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_JSON)
            .header(
                HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=\"escala-loja-" + id + ".json\""
            )
            .body(json);
    }
}
