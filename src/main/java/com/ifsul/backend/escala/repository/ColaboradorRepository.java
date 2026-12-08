package com.ifsul.backend.escala.repository;

import com.ifsul.backend.escala.entity.Colaborador;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ColaboradorRepository extends JpaRepository<Colaborador, Long> {

    List<Colaborador> findAllByOrderByNomeAsc();

    List<Colaborador> findByLojaIdOrderByNomeAsc(Long lojaId);

    long countByLojaId(Long lojaId);

    boolean existsByLojaId(Long lojaId);
}
