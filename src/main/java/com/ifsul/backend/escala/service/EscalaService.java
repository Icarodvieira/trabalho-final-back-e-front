package com.ifsul.backend.escala.service;

import com.ifsul.backend.escala.dto.DiaEscalaResponse;
import com.ifsul.backend.escala.dto.EscalaResponse;
import com.ifsul.backend.escala.entity.Colaborador;
import com.ifsul.backend.escala.entity.Folga;
import com.ifsul.backend.escala.entity.Loja;
import com.ifsul.backend.escala.exception.RecursoNaoEncontradoException;
import com.ifsul.backend.escala.exception.RegraDeNegocioException;
import com.ifsul.backend.escala.repository.ColaboradorRepository;
import com.ifsul.backend.escala.repository.FolgaRepository;
import com.ifsul.backend.escala.repository.LojaRepository;
import java.time.DayOfWeek;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class EscalaService {

    // Escala 5x2: 5 dias de trabalho e 2 folgas por semana
    public static final int FOLGAS_POR_SEMANA = 2;

    private static final Map<DayOfWeek, String> NOMES_DOS_DIAS = Map.of(
        DayOfWeek.MONDAY, "segunda-feira",
        DayOfWeek.TUESDAY, "terça-feira",
        DayOfWeek.WEDNESDAY, "quarta-feira",
        DayOfWeek.THURSDAY, "quinta-feira",
        DayOfWeek.FRIDAY, "sexta-feira",
        DayOfWeek.SATURDAY, "sábado",
        DayOfWeek.SUNDAY, "domingo"
    );

    // Depende apenas de repositórios: assim os outros services podem usá-lo sem dependência circular
    private final LojaRepository lojaRepository;
    private final ColaboradorRepository colaboradorRepository;
    private final FolgaRepository folgaRepository;

    public EscalaService(LojaRepository lojaRepository, ColaboradorRepository colaboradorRepository,
                         FolgaRepository folgaRepository) {
        this.lojaRepository = lojaRepository;
        this.colaboradorRepository = colaboradorRepository;
        this.folgaRepository = folgaRepository;
    }

    public String nomeDoDia(DayOfWeek dia) {
        return NOMES_DOS_DIAS.get(dia);
    }

    // Monta a visão da semana da loja: um item por dia (segunda -> domingo) e a lista de alertas
    @Transactional(readOnly = true)
    public EscalaResponse montarEscala(Long lojaId) {
        Loja loja = lojaRepository.findById(lojaId)
            .orElseThrow(() -> new RecursoNaoEncontradoException(lojaId));
        List<Colaborador> colaboradores = colaboradorRepository.findByLojaIdOrderByNomeAsc(lojaId);
        List<Folga> folgas = folgaRepository.findByColaboradorLojaId(lojaId);

        List<String> alertas = new ArrayList<>();

        // Alerta: colaborador com menos de 2 folgas lançadas (permitido, mas pendente)
        for (Colaborador colaborador : colaboradores) {
            long quantidade = contarFolgas(folgas, colaborador);
            if (quantidade < FOLGAS_POR_SEMANA) {
                alertas.add(colaborador.getNome() + " tem " + quantidade + " de "
                    + FOLGAS_POR_SEMANA + " folgas lançadas");
            }
        }

        List<DiaEscalaResponse> dias = new ArrayList<>();
        for (DayOfWeek dia : DayOfWeek.values()) {
            List<String> trabalhando = new ArrayList<>();
            List<String> folgando = new ArrayList<>();

            for (Colaborador colaborador : colaboradores) {
                if (folgaNoDia(folgas, colaborador, dia)) {
                    folgando.add(colaborador.getNome());
                } else {
                    trabalhando.add(colaborador.getNome());
                }
            }

            boolean atendeMinimo = trabalhando.size() >= loja.getMinimoPorDia();
            // Alerta: dia abaixo do mínimo (ex.: loja com quadro insuficiente)
            if (!atendeMinimo) {
                alertas.add(nomeDoDia(dia) + ": " + trabalhando.size() + " trabalhando, mínimo "
                    + loja.getMinimoPorDia());
            }

            dias.add(new DiaEscalaResponse(
                dia, nomeDoDia(dia), trabalhando, folgando, trabalhando.size(), atendeMinimo
            ));
        }

        return new EscalaResponse(
            loja.getId(),
            loja.getNome(),
            loja.getMinimoPorDia(),
            (long) colaboradores.size(),
            dias,
            alertas
        );
    }

    /*
     * Regra central do sistema: folgas nunca podem deixar um dia da loja abaixo do mínimo.
     * Quem chama informa como a loja FICARIA depois da operação:
     * - totalColaboradores: total depois da operação (ex.: total - 1 ao excluir alguém)
     * - minimo: o mínimo depois da operação (ex.: o novo mínimo ao editar a loja)
     * - diaComFolgaExtra: o dia da folga que está sendo lançada, ou null
     */
    public void validarCobertura(Loja loja, long totalColaboradores, int minimo, DayOfWeek diaComFolgaExtra) {
        // DayOfWeek.values() já vem na ordem segunda -> domingo
        for (DayOfWeek dia : DayOfWeek.values()) {
            long folgasNoDia = folgaRepository.countByColaboradorLojaIdAndDiaSemana(loja.getId(), dia);
            if (dia == diaComFolgaExtra) {
                folgasNoDia++;
            }

            long trabalhando = totalColaboradores - folgasNoDia;
            boolean invalidoPorFolga = folgasNoDia > 0 && trabalhando < minimo;

            if (invalidoPorFolga) {
                throw new RegraDeNegocioException(loja.getNome() + " ficaria com " + trabalhando
                    + " colaborador(es) trabalhando " + comArtigo(dia) + "; o mínimo é " + minimo);
            }
        }
    }

    private long contarFolgas(List<Folga> folgas, Colaborador colaborador) {
        return folgas.stream()
            .filter(folga -> folga.getColaborador().getId().equals(colaborador.getId()))
            .count();
    }

    private boolean folgaNoDia(List<Folga> folgas, Colaborador colaborador, DayOfWeek dia) {
        return folgas.stream()
            .anyMatch(folga -> folga.getColaborador().getId().equals(colaborador.getId())
                && folga.getDiaSemana() == dia);
    }

    // "na segunda-feira", mas "no sábado" e "no domingo"
    private String comArtigo(DayOfWeek dia) {
        boolean fimDeSemana = dia == DayOfWeek.SATURDAY || dia == DayOfWeek.SUNDAY;
        return (fimDeSemana ? "no " : "na ") + nomeDoDia(dia);
    }
}
