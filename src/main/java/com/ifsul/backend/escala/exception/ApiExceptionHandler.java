package com.ifsul.backend.escala.exception;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// Centraliza os erros da API: toda resposta de erro tem o formato {"erro": "mensagem"}
@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<Map<String, String>> naoEncontrado(RecursoNaoEncontradoException erro) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of("erro", erro.getMessage()));
    }

    @ExceptionHandler(RegraDeNegocioException.class)
    public ResponseEntity<Map<String, String>> conflito(RegraDeNegocioException erro) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
            .body(Map.of("erro", erro.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> dadosInvalidos(MethodArgumentNotValidException erro) {
        String mensagem = erro.getBindingResult()
            .getFieldErrors()
            .stream()
            .findFirst()
            .map(campo -> campo.getDefaultMessage())
            .orElse("Dados inválidos");

        return ResponseEntity.badRequest()
            .body(Map.of("erro", mensagem));
    }

    // JSON malformado ou valor que não pode ser convertido (ex.: dia da semana inexistente)
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> requisicaoInvalida(HttpMessageNotReadableException erro) {
        return ResponseEntity.badRequest()
            .body(Map.of("erro", "Requisição inválida"));
    }
}
