package com.ifsul.backend.escala.service;

import com.ifsul.backend.escala.entity.Loja;
import com.ifsul.backend.escala.exception.RegraDeNegocioException;
import com.ifsul.backend.escala.repository.FolgaRepository;
import java.time.DayOfWeek;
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

    private final FolgaRepository folgaRepository;

    public EscalaService(FolgaRepository folgaRepository) {
        this.folgaRepository = folgaRepository;
    }

    public String nomeDoDia(DayOfWeek dia) {
        return NOMES_DOS_DIAS.get(dia);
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

    // "na segunda-feira", mas "no sábado" e "no domingo"
    private String comArtigo(DayOfWeek dia) {
        boolean fimDeSemana = dia == DayOfWeek.SATURDAY || dia == DayOfWeek.SUNDAY;
        return (fimDeSemana ? "no " : "na ") + nomeDoDia(dia);
    }
}
