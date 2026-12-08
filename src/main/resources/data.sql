-- Dados fictícios para a demonstração.
-- Os IDs não são informados (IDENTITY) e as chaves estrangeiras usam subselect,
-- para que os cadastros feitos pela interface não colidam com IDs já usados.

-- Lojas
INSERT INTO lojas (nome, cidade, minimo_por_dia) VALUES ('Loja Centro', 'Pelotas', 3);
INSERT INTO lojas (nome, cidade, minimo_por_dia) VALUES ('Loja Shopping', 'Porto Alegre', 2);
INSERT INTO lojas (nome, cidade, minimo_por_dia) VALUES ('Loja Bairro', 'Rio Grande', 2);

-- Loja Centro: 5 colaboradores, mínimo 3 por dia
INSERT INTO colaboradores (nome, cargo, loja_id) VALUES ('Ana Souza', 'Vendedora', (SELECT id FROM lojas WHERE nome = 'Loja Centro'));
INSERT INTO colaboradores (nome, cargo, loja_id) VALUES ('Bruno Lima', 'Vendedor', (SELECT id FROM lojas WHERE nome = 'Loja Centro'));
INSERT INTO colaboradores (nome, cargo, loja_id) VALUES ('Carla Mendes', 'Operadora de caixa', (SELECT id FROM lojas WHERE nome = 'Loja Centro'));
INSERT INTO colaboradores (nome, cargo, loja_id) VALUES ('Diego Rocha', 'Estoquista', (SELECT id FROM lojas WHERE nome = 'Loja Centro'));
INSERT INTO colaboradores (nome, cargo, loja_id) VALUES ('Elisa Martins', 'Fiscal de caixa', (SELECT id FROM lojas WHERE nome = 'Loja Centro'));

-- Loja Shopping: 3 colaboradores, mínimo 2 por dia
INSERT INTO colaboradores (nome, cargo, loja_id) VALUES ('Fernanda Alves', 'Vendedora', (SELECT id FROM lojas WHERE nome = 'Loja Shopping'));
INSERT INTO colaboradores (nome, cargo, loja_id) VALUES ('Gustavo Pereira', 'Vendedor', (SELECT id FROM lojas WHERE nome = 'Loja Shopping'));
INSERT INTO colaboradores (nome, cargo, loja_id) VALUES ('Helena Costa', 'Operadora de caixa', (SELECT id FROM lojas WHERE nome = 'Loja Shopping'));

-- Loja Bairro: sem colaboradores (pode ser excluída; escala mostra quadro insuficiente)

-- Folgas da Loja Centro
-- Segunda-feira já tem 2 folgas (5 - 2 = 3 trabalhando = mínimo): uma 3ª folga na segunda dispara R3
-- Ana Souza tem só 1 folga (alerta de folgas pendentes)
-- Bruno Lima já tem 2 folgas (uma 3ª dispara R1)
-- Elisa Martins não tem folgas (excluí-la deixaria a segunda com 2 trabalhando: dispara R8)
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Ana Souza'), 'MONDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Bruno Lima'), 'MONDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Bruno Lima'), 'WEDNESDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Carla Mendes'), 'TUESDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Carla Mendes'), 'THURSDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Diego Rocha'), 'FRIDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Diego Rocha'), 'SUNDAY');

-- Folgas da Loja Shopping: escala completa e válida (no máximo 1 folga por dia)
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Fernanda Alves'), 'TUESDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Fernanda Alves'), 'WEDNESDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Gustavo Pereira'), 'THURSDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Gustavo Pereira'), 'FRIDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Helena Costa'), 'MONDAY');
INSERT INTO folgas (colaborador_id, dia_semana) VALUES ((SELECT id FROM colaboradores WHERE nome = 'Helena Costa'), 'SUNDAY');
