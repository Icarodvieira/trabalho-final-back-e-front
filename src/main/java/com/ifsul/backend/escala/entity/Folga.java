package com.ifsul.backend.escala.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.DayOfWeek;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// A escala é semanal e fixa: a folga é um dia da semana, não uma data.
// O banco também impede duas folgas do mesmo colaborador no mesmo dia.
@Entity
@Table(
    name = "folgas",
    uniqueConstraints = @UniqueConstraint(columnNames = {"colaborador_id", "dia_semana"})
)
@Getter
@Setter
@NoArgsConstructor
public class Folga {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "colaborador_id", nullable = false)
    private Colaborador colaborador;

    // Gravado como texto (MONDAY, TUESDAY...) para ficar legível no banco
    @Enumerated(EnumType.STRING)
    @Column(name = "dia_semana", nullable = false)
    private DayOfWeek diaSemana;

    public Folga(Colaborador colaborador, DayOfWeek diaSemana) {
        this.colaborador = colaborador;
        this.diaSemana = diaSemana;
    }
}
