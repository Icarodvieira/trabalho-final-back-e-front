package com.ifsul.backend.escala.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "lojas")
@Getter
@Setter
@NoArgsConstructor
public class Loja {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(nullable = false, length = 80)
    private String cidade;

    // Quantidade mínima de colaboradores trabalhando em cada dia da semana
    @Column(nullable = false)
    private Integer minimoPorDia;

    public Loja(String nome, String cidade, Integer minimoPorDia) {
        this.nome = nome;
        this.cidade = cidade;
        this.minimoPorDia = minimoPorDia;
    }
}
