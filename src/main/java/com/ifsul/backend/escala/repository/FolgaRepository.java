package com.ifsul.backend.escala.repository;

import com.ifsul.backend.escala.entity.Folga;
import java.time.DayOfWeek;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FolgaRepository extends JpaRepository<Folga, Long> {

    long countByColaboradorId(Long colaboradorId);

    boolean existsByColaboradorId(Long colaboradorId);

    boolean existsByColaboradorIdAndDiaSemana(Long colaboradorId, DayOfWeek diaSemana);

    // Navega folga -> colaborador -> loja: quantas folgas a loja tem naquele dia
    long countByColaboradorLojaIdAndDiaSemana(Long lojaId, DayOfWeek diaSemana);

    List<Folga> findByColaboradorLojaId(Long lojaId);

    List<Folga> findByColaboradorId(Long colaboradorId);
}
