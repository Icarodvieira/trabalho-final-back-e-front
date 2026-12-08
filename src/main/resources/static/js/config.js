// Objeto literal 1: configurações usadas por todas as páginas
export const config = {
    // Caminhos da API REST do próprio backend
    endpoints: {
        lojas: "/lojas",
        colaboradores: "/colaboradores",
        folgas: "/folgas"
    },

    // Escala 5x2: cada colaborador tem 2 folgas por semana
    folgasPorSemana: 2,

    // Mesmos códigos do DayOfWeek do Java, na ordem segunda -> domingo
    diasSemana: {
        MONDAY: "Segunda-feira",
        TUESDAY: "Terça-feira",
        WEDNESDAY: "Quarta-feira",
        THURSDAY: "Quinta-feira",
        FRIDAY: "Sexta-feira",
        SATURDAY: "Sábado",
        SUNDAY: "Domingo"
    }
};
