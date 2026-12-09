# Escala 5x2

Sistema web para montar a escala semanal de folgas de lojas que trabalham no regime **5x2**: cada colaborador trabalha 5 dias e folga 2. A ideia é simples: lançar as folgas da equipe sem deixar nenhum dia da loja com menos gente do que o mínimo necessário.

Trabalho final das disciplinas de back-end e front-end do curso de Tecnologia em Sistemas para Internet (TSI) do IFSUL.

## O problema

Quem monta escala em loja costuma fazer isso numa planilha e conferir de cabeça se a segunda-feira não ficou só com duas pessoas, se alguém ficou com três folgas ou se alguém ficou sem nenhuma. O sistema faz essa conferência sozinho:

- cada loja define quantas pessoas precisa **no mínimo** por dia;
- cada colaborador pode ter **no máximo 2 folgas** na semana;
- qualquer operação que deixaria um dia abaixo do mínimo é recusada, com uma mensagem dizendo o porquê;
- o que ainda está pendente (folgas não lançadas, loja com equipe pequena demais) aparece como alerta.

## Como executar

**Pré-requisito:** Java 21.

```bash
gradlew.bat bootRun
```

Depois é só abrir **http://localhost:8080**.

O banco é um H2 em memória, criado na inicialização e populado pelo [data.sql](src/main/resources/data.sql). Por isso, toda vez que a aplicação reinicia, os dados voltam ao estado inicial.

Para olhar as tabelas direto no banco, acesse **http://localhost:8080/h2-console** com:

| Campo    | Valor                    |
|----------|--------------------------|
| JDBC URL | `jdbc:h2:mem:escala`     |
| Usuário  | `sa`                     |
| Senha    | *(em branco)*            |

## Telas

| Página | O que faz |
|---|---|
| **Início** | Um cartão por loja com a situação da semana: quantas pessoas trabalham em cada dia, quantas folgas já foram lançadas e um selo (completa, faltando folgas ou abaixo do mínimo). |
| **Lojas** | Cadastro, edição e exclusão de lojas, com o mínimo de pessoas por dia. |
| **Colaboradores** | Cadastro da equipe, com busca por nome (filtra a cada letra) e filtro por loja. |
| **Escala** | O quadro da semana. Cada célula é um botão: clicar lança a folga, clicar de novo remove. Células em que a folga não é permitida aparecem marcadas antes do clique, com o motivo no *tooltip*. Também mostra indicadores, alertas e o botão de exportar a escala em JSON. |

## Roteiro para testar

Os dados iniciais foram montados para que cada regra possa ser vista funcionando sem precisar cadastrar nada:

| Faça isto | O que acontece |
|---|---|
| Abra a escala da **Loja Shopping** | Escala completa e válida: todos com 2 folgas, todos os dias no mínimo. |
| Na **Loja Centro**, tente lançar mais uma folga na segunda-feira | Recusado: a segunda já tem 2 folgas e ficaria com 2 pessoas, abaixo do mínimo de 3 (R3). |
| Tente lançar uma terceira folga para **Bruno Lima** | Recusado: ele já tem 2 folgas (R1). |
| Veja os alertas da Loja Centro | Ana Souza tem 1 de 2 folgas e Elisa Martins tem 0 de 2. |
| Tente excluir **Elisa Martins** | Recusado: sem ela, a segunda-feira ficaria abaixo do mínimo (R8). |
| Tente excluir **Bruno Lima** | Recusado: ele tem folgas lançadas (R5). |
| Edite a Loja Centro e mude o mínimo para 4 | Recusado: a segunda-feira ficaria abaixo do novo mínimo (R6). |
| Tente excluir a **Loja Centro** | Recusado: ela tem colaboradores (R4). |
| Abra a escala da **Loja Bairro** | Sem equipe: todos os dias aparecem abaixo do mínimo. Ela pode ser excluída. |

## Regras de negócio

As regras ficam no back-end, nos *services*. O front-end repete parte delas apenas para avisar antes do clique; quem decide é sempre a API.

| Regra | Descrição | Onde |
|---|---|---|
| R1 | Um colaborador tem no máximo 2 folgas por semana. | [FolgaService](src/main/java/com/ifsul/backend/escala/service/FolgaService.java) |
| R2 | Um colaborador não pode ter duas folgas no mesmo dia (também garantido por *unique constraint* no banco). | [FolgaService](src/main/java/com/ifsul/backend/escala/service/FolgaService.java) |
| R3 | Uma nova folga não pode deixar o dia abaixo do mínimo da loja. | [FolgaService](src/main/java/com/ifsul/backend/escala/service/FolgaService.java) |
| R4 | Loja com colaboradores não pode ser excluída. | [LojaService](src/main/java/com/ifsul/backend/escala/service/LojaService.java) |
| R5 | Colaborador com folgas não pode ser excluído. | [ColaboradorService](src/main/java/com/ifsul/backend/escala/service/ColaboradorService.java) |
| R6 | Aumentar o mínimo da loja não pode deixar abaixo dele nenhum dia que tenha folga. | [LojaService](src/main/java/com/ifsul/backend/escala/service/LojaService.java) |
| R7 | Colaborador com folgas não pode ser transferido de loja. | [ColaboradorService](src/main/java/com/ifsul/backend/escala/service/ColaboradorService.java) |
| R8 | A saída de um colaborador (exclusão ou transferência) não pode deixar abaixo do mínimo nenhum dia que tenha folga. | [ColaboradorService](src/main/java/com/ifsul/backend/escala/service/ColaboradorService.java) |

R3, R6 e R8 são a mesma conta feita em situações diferentes, por isso usam um único método: `validarCobertura`, em [EscalaService](src/main/java/com/ifsul/backend/escala/service/EscalaService.java). Ele recebe como a loja *ficaria* depois da operação e verifica dia a dia.

Uma decisão importante: uma loja com menos gente do que o mínimo não é bloqueada, apenas sinalizada com alertas. O que o sistema impede é que uma **folga** seja a causa de um dia ficar descoberto.

## API REST

Todas as respostas são JSON. Os erros seguem sempre o mesmo formato, `{"erro": "mensagem"}`, com o status adequado:

- **400**: dados inválidos (campo obrigatório vazio, JSON malformado, dia da semana inexistente);
- **404**: registro não encontrado;
- **409**: regra de negócio violada.

| Método | Caminho | Descrição |
|---|---|---|
| GET | `/lojas` | Lista as lojas |
| GET | `/lojas/{id}` | Busca uma loja |
| POST | `/lojas` | Cadastra uma loja |
| PUT | `/lojas/{id}` | Atualiza uma loja |
| DELETE | `/lojas/{id}` | Exclui uma loja |
| GET | `/lojas/{id}/escala` | Escala da semana: quem trabalha e quem folga em cada dia, mais os alertas |
| GET | `/lojas/{id}/escala/exportar/json` | Baixa a escala como arquivo `.json` |
| GET | `/colaboradores?lojaId={id}` | Lista colaboradores (o filtro por loja é opcional) |
| GET | `/colaboradores/{id}` | Busca um colaborador |
| POST | `/colaboradores` | Cadastra um colaborador |
| PUT | `/colaboradores/{id}` | Atualiza um colaborador (inclusive troca de loja) |
| DELETE | `/colaboradores/{id}` | Exclui um colaborador |
| GET | `/folgas/loja/{lojaId}` | Lista as folgas de uma loja |
| POST | `/folgas` | Lança uma folga |
| DELETE | `/folgas/{id}` | Remove uma folga |

O dia da folga é enviado com o mesmo nome do enum `DayOfWeek` do Java:

```http
POST /folgas
Content-Type: application/json

{ "colaboradorId": 2, "diaSemana": "FRIDAY" }
```

```http
HTTP/1.1 409 Conflict

{ "erro": "Colaborador já possui 2 folgas na semana (escala 5x2)" }
```

## Tecnologias

- **Back-end:** Java 21, Spring Boot 4 (Web MVC, Data JPA, Validation), H2, Lombok, Gradle
- **Front-end:** HTML, CSS e JavaScript puro (módulos ES), sem frameworks nem bibliotecas

O próprio Spring Boot serve as páginas a partir de `src/main/resources/static`, então front e API rodam no mesmo endereço e não há configuração de CORS.

## Estrutura

```
src/main/
├── java/com/ifsul/backend/escala/
│   ├── controller/   # endpoints REST (recebem e devolvem DTOs)
│   ├── service/      # regras de negócio, montagem da escala e exportação
│   ├── repository/   # acesso ao banco com Spring Data JPA
│   ├── entity/       # Loja, Colaborador e Folga
│   ├── dto/          # records de entrada (com validação) e de saída
│   └── exception/    # exceções e tratamento centralizado dos erros
└── resources/
    ├── application.yaml, application-h2.yaml
    ├── data.sql      # dados de demonstração
    └── static/       # front-end
        ├── index.html, lojas.html, colaboradores.html, escala.html
        ├── style.css
        └── js/
            ├── config.js        # endpoints e constantes
            ├── api.js           # chamadas fetch e tratamento de erros
            ├── modelos.js       # classes Colaborador e DiaEscala
            ├── interface.js     # funções de DOM reutilizadas
            └── inicio.js, lojas.js, colaboradores.js, escala.js
```

## Conceitos aplicados

### Back-end

- **Arquitetura em camadas:** *controller*, *service* e *repository*, cada uma com uma responsabilidade. Os controllers não conhecem as entidades, só os DTOs.
- **DTOs como `record`**, separando o que a API recebe do que ela devolve, sem expor as entidades JPA.
- **Mapeamento JPA:** relacionamentos `@ManyToOne` (folga → colaborador → loja), *unique constraint* composta e enum gravado como texto (`MONDAY`, `TUESDAY`…) para ficar legível no banco.
- **Consultas derivadas do Spring Data**, inclusive navegando pelo relacionamento, como `countByColaboradorLojaIdAndDiaSemana`.
- **Bean Validation** nos DTOs, com mensagens em português que chegam até a tela.
- **Tratamento centralizado de erros** com `@RestControllerAdvice`, que converte cada exceção no status HTTP correto.
- **Transações** com `@Transactional`, usando `readOnly` nas consultas.
- **Exportação de arquivo** com o cabeçalho `Content-Disposition: attachment`.

### Front-end

- **Módulos ES** (`import`/`export`): cada página tem seu script, e o código comum fica em `config.js`, `api.js`, `interface.js` e `modelos.js`.
- **Objetos literais:** `config` concentra endpoints e constantes; `estado`, em `colaboradores.js`, guarda os dados da tela, a busca e o filtro.
- **Classes com métodos:** `Colaborador` e `DiaEscala` encapsulam regras de exibição e sabem criar os próprios elementos (linha da tabela, selo, cabeçalho e contagem do dia).
- **Fetch API com `async`/`await`**, centralizada em uma única função que trata erros de rede e de servidor e mostra a mensagem do back-end ao usuário.
- **`Promise.all`** para carregar escala, folgas e colaboradores em paralelo.
- **Manipulação do DOM** com `createElement` e `replaceChildren`; onde há *template string* com `innerHTML`, os textos passam por `escaparHtml` para evitar injeção de HTML.
- **Eventos:** `submit` nos formulários, `click` nas células da escala, `input` na busca (filtra a cada letra) e `change` no filtro por loja.
- **Estado na URL:** `URLSearchParams` e `history.replaceState` mantêm a loja escolhida em `escala.html?loja=2`, mesmo recarregando a página.
- **Download no navegador** com `Blob` e `URL.createObjectURL`.
- **CSS:** variáveis em `:root`, layout responsivo com *media queries* e tabelas que viram cartões em telas pequenas.
- **Acessibilidade:** HTML semântico, `aria-live` nas mensagens, `aria-pressed` nas abas de loja, `aria-label` nas células da escala e `scope` nos cabeçalhos das tabelas.

## Limitações

- O banco é em memória: os dados não sobrevivem a uma reinicialização.
- A escala é semanal e fixa: a folga é um dia da semana, não uma data do calendário.
- Não há login nem controle de acesso.
