package com.ifsul.backend.escala.service;

import com.ifsul.backend.escala.dto.ColaboradorRequest;
import com.ifsul.backend.escala.dto.ColaboradorResponse;
import com.ifsul.backend.escala.entity.Colaborador;
import com.ifsul.backend.escala.entity.Folga;
import com.ifsul.backend.escala.entity.Loja;
import com.ifsul.backend.escala.exception.RecursoNaoEncontradoException;
import com.ifsul.backend.escala.exception.RegraDeNegocioException;
import com.ifsul.backend.escala.repository.ColaboradorRepository;
import com.ifsul.backend.escala.repository.FolgaRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ColaboradorService {

    private final ColaboradorRepository colaboradorRepository;
    private final FolgaRepository folgaRepository;
    private final LojaService lojaService;
    private final EscalaService escalaService;

    public ColaboradorService(ColaboradorRepository colaboradorRepository, FolgaRepository folgaRepository,
                              LojaService lojaService, EscalaService escalaService) {
        this.colaboradorRepository = colaboradorRepository;
        this.folgaRepository = folgaRepository;
        this.lojaService = lojaService;
        this.escalaService = escalaService;
    }

    // lojaId é opcional: sem ele, lista todos os colaboradores
    @Transactional(readOnly = true)
    public List<ColaboradorResponse> listar(Long lojaId) {
        List<Colaborador> colaboradores = lojaId == null
            ? colaboradorRepository.findAllByOrderByNomeAsc()
            : colaboradorRepository.findByLojaIdOrderByNomeAsc(lojaId);

        return colaboradores.stream()
            .map(this::converter)
            .toList();
    }

    @Transactional(readOnly = true)
    public ColaboradorResponse buscar(Long id) {
        return converter(localizar(id));
    }

    public ColaboradorResponse cadastrar(ColaboradorRequest dados) {
        Loja loja = lojaService.localizar(dados.lojaId());
        Colaborador colaborador = new Colaborador(dados.nome(), dados.cargo(), loja);
        return converter(colaboradorRepository.save(colaborador));
    }

    public ColaboradorResponse atualizar(Long id, ColaboradorRequest dados) {
        Colaborador colaborador = localizar(id);
        Loja novaLoja = lojaService.localizar(dados.lojaId());
        boolean trocouDeLoja = !novaLoja.getId().equals(colaborador.getLoja().getId());

        if (trocouDeLoja) {
            // R7
            if (folgaRepository.existsByColaboradorId(id)) {
                throw new RegraDeNegocioException("Remova as folgas antes de transferir o colaborador");
            }
            // R8
            validarSaidaDaLoja(colaborador.getLoja());
        }

        colaborador.setNome(dados.nome());
        colaborador.setCargo(dados.cargo());
        colaborador.setLoja(novaLoja);

        return converter(colaboradorRepository.save(colaborador));
    }

    public void excluir(Long id) {
        Colaborador colaborador = localizar(id);

        // R5
        if (folgaRepository.existsByColaboradorId(id)) {
            throw new RegraDeNegocioException("Remova as folgas do colaborador antes de excluí-lo");
        }
        // R8
        validarSaidaDaLoja(colaborador.getLoja());

        colaboradorRepository.delete(colaborador);
    }

    public Colaborador localizar(Long id) {
        return colaboradorRepository.findById(id)
            .orElseThrow(() -> new RecursoNaoEncontradoException(id));
    }

    // R8: com um colaborador a menos, nenhum dia com folga pode ficar abaixo do mínimo da loja
    private void validarSaidaDaLoja(Loja loja) {
        long totalDepois = colaboradorRepository.countByLojaId(loja.getId()) - 1;
        escalaService.validarCobertura(loja, totalDepois, loja.getMinimoPorDia(), null);
    }

    private ColaboradorResponse converter(Colaborador colaborador) {
        // Dias de folga em português, na ordem segunda -> domingo
        List<String> diasFolga = folgaRepository.findByColaboradorId(colaborador.getId())
            .stream()
            .map(Folga::getDiaSemana)
            .sorted()
            .map(escalaService::nomeDoDia)
            .toList();

        return new ColaboradorResponse(
            colaborador.getId(),
            colaborador.getNome(),
            colaborador.getCargo(),
            colaborador.getLoja().getId(),
            colaborador.getLoja().getNome(),
            diasFolga.size(),
            diasFolga
        );
    }
}
