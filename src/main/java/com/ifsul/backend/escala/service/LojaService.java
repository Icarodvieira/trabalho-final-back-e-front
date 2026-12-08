package com.ifsul.backend.escala.service;

import com.ifsul.backend.escala.dto.LojaRequest;
import com.ifsul.backend.escala.dto.LojaResponse;
import com.ifsul.backend.escala.entity.Loja;
import com.ifsul.backend.escala.exception.RecursoNaoEncontradoException;
import com.ifsul.backend.escala.exception.RegraDeNegocioException;
import com.ifsul.backend.escala.repository.ColaboradorRepository;
import com.ifsul.backend.escala.repository.LojaRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class LojaService {

    private final LojaRepository lojaRepository;
    private final ColaboradorRepository colaboradorRepository;
    private final EscalaService escalaService;

    public LojaService(LojaRepository lojaRepository, ColaboradorRepository colaboradorRepository,
                       EscalaService escalaService) {
        this.lojaRepository = lojaRepository;
        this.colaboradorRepository = colaboradorRepository;
        this.escalaService = escalaService;
    }

    @Transactional(readOnly = true)
    public List<LojaResponse> listar() {
        return lojaRepository.findAll()
            .stream()
            .map(this::converter)
            .toList();
    }

    @Transactional(readOnly = true)
    public LojaResponse buscar(Long id) {
        return converter(localizar(id));
    }

    public LojaResponse cadastrar(LojaRequest dados) {
        Loja loja = new Loja(dados.nome(), dados.cidade(), dados.minimoPorDia());
        return converter(lojaRepository.save(loja));
    }

    public LojaResponse atualizar(Long id, LojaRequest dados) {
        Loja loja = localizar(id);

        // R6: o novo mínimo não pode deixar nenhum dia com folga abaixo dele
        long totalColaboradores = colaboradorRepository.countByLojaId(id);
        escalaService.validarCobertura(loja, totalColaboradores, dados.minimoPorDia(), null);

        loja.setNome(dados.nome());
        loja.setCidade(dados.cidade());
        loja.setMinimoPorDia(dados.minimoPorDia());

        return converter(lojaRepository.save(loja));
    }

    public void excluir(Long id) {
        Loja loja = localizar(id);

        // R4
        if (colaboradorRepository.existsByLojaId(id)) {
            throw new RegraDeNegocioException("Remova os colaboradores da loja antes de excluí-la");
        }

        lojaRepository.delete(loja);
    }

    public Loja localizar(Long id) {
        return lojaRepository.findById(id)
            .orElseThrow(() -> new RecursoNaoEncontradoException(id));
    }

    private LojaResponse converter(Loja loja) {
        long totalColaboradores = colaboradorRepository.countByLojaId(loja.getId());

        return new LojaResponse(
            loja.getId(),
            loja.getNome(),
            loja.getCidade(),
            loja.getMinimoPorDia(),
            totalColaboradores
        );
    }
}
