package com.ifsul.backend.escala.service;

import com.ifsul.backend.escala.dto.FolgaRequest;
import com.ifsul.backend.escala.dto.FolgaResponse;
import com.ifsul.backend.escala.entity.Colaborador;
import com.ifsul.backend.escala.entity.Folga;
import com.ifsul.backend.escala.entity.Loja;
import com.ifsul.backend.escala.exception.RecursoNaoEncontradoException;
import com.ifsul.backend.escala.exception.RegraDeNegocioException;
import com.ifsul.backend.escala.repository.ColaboradorRepository;
import com.ifsul.backend.escala.repository.FolgaRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class FolgaService {

    private final FolgaRepository folgaRepository;
    private final ColaboradorRepository colaboradorRepository;
    private final ColaboradorService colaboradorService;
    private final LojaService lojaService;
    private final EscalaService escalaService;

    public FolgaService(FolgaRepository folgaRepository, ColaboradorRepository colaboradorRepository,
                        ColaboradorService colaboradorService, LojaService lojaService,
                        EscalaService escalaService) {
        this.folgaRepository = folgaRepository;
        this.colaboradorRepository = colaboradorRepository;
        this.colaboradorService = colaboradorService;
        this.lojaService = lojaService;
        this.escalaService = escalaService;
    }

    @Transactional(readOnly = true)
    public List<FolgaResponse> listarPorLoja(Long lojaId) {
        lojaService.localizar(lojaId);

        return folgaRepository.findByColaboradorLojaId(lojaId)
            .stream()
            // Ordena de segunda a domingo e, no mesmo dia, pelo nome
            .sorted(Comparator.comparing(Folga::getDiaSemana)
                .thenComparing(folga -> folga.getColaborador().getNome()))
            .map(this::converter)
            .toList();
    }

    public FolgaResponse cadastrar(FolgaRequest dados) {
        Colaborador colaborador = colaboradorService.localizar(dados.colaboradorId());
        Loja loja = colaborador.getLoja();

        // R1
        if (folgaRepository.countByColaboradorId(colaborador.getId()) >= EscalaService.FOLGAS_POR_SEMANA) {
            throw new RegraDeNegocioException("Colaborador já possui 2 folgas na semana (escala 5x2)");
        }
        // R2
        if (folgaRepository.existsByColaboradorIdAndDiaSemana(colaborador.getId(), dados.diaSemana())) {
            throw new RegraDeNegocioException("Colaborador já folga neste dia");
        }
        // R3: a nova folga não pode deixar o dia abaixo do mínimo
        long totalColaboradores = colaboradorRepository.countByLojaId(loja.getId());
        escalaService.validarCobertura(loja, totalColaboradores, loja.getMinimoPorDia(), dados.diaSemana());

        Folga folga = new Folga(colaborador, dados.diaSemana());
        return converter(folgaRepository.save(folga));
    }

    public void remover(Long id) {
        Folga folga = folgaRepository.findById(id)
            .orElseThrow(() -> new RecursoNaoEncontradoException(id));

        folgaRepository.delete(folga);
    }

    private FolgaResponse converter(Folga folga) {
        return new FolgaResponse(
            folga.getId(),
            folga.getColaborador().getId(),
            folga.getColaborador().getNome(),
            folga.getDiaSemana(),
            escalaService.nomeDoDia(folga.getDiaSemana())
        );
    }
}
