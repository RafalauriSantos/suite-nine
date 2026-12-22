-- Testa as regras. Termina sempre em erro para desfazer os dados de teste:
-- "REGRAS OK" = todas passaram.
do $$
declare
  h int; h2 int; f int; c int; q int; r int;
begin
  insert into hoteis (nome, chave) values ('t', 't_check') returning id into h;
  insert into hoteis (nome, chave) values ('t2', 't2_check') returning id into h2;
  insert into funcionarios (nome, usuario, senha_hash, hotel_id) values ('t', 't_check', 'x', h) returning id into f;
  insert into clientes (nome, telefone, hotel_id) values ('t', '0', h) returning id into c;
  insert into quartos (numero, diaria_centavos, hotel_id) values (9999, 100, h) returning id into q;
  insert into reservas (hotel_id, quarto_id, cliente_id, atendido_por, entrada, saida, diaria_centavos)
    values (h, q, c, f, '2030-01-10', '2030-01-15', 1) returning id into r;

  begin
    insert into reservas (hotel_id, quarto_id, cliente_id, atendido_por, entrada, saida, diaria_centavos)
      values (h, q, c, f, '2030-01-12', '2030-01-14', 100);
    raise exception 'FALHOU: datas cruzadas';
  exception when exclusion_violation then null;
  end;

  begin
    insert into reservas (hotel_id, quarto_id, cliente_id, atendido_por, entrada, saida, diaria_centavos)
      values (h2, q, c, f, '2030-02-01', '2030-02-02', 100);
    raise exception 'FALHOU: dados de outro hotel';
  exception when foreign_key_violation then null;
  end;

  -- entrar no dia em que o outro sai é permitido
  insert into reservas (hotel_id, quarto_id, cliente_id, atendido_por, entrada, saida, diaria_centavos)
    values (h, q, c, f, '2030-01-15', '2030-01-16', 100);

  update reservas set checkin_em = now() where id = r;
  begin
    update reservas set checkout_em = now() where id = r;
    raise exception 'FALHOU: check-out sem pagar';
  exception when check_violation then null;
  end;
  begin
    update reservas set cancelada_em = now() where id = r;
    raise exception 'FALHOU: cancelamento depois do check-in';
  exception when check_violation then null;
  end;

  if (select diaria_centavos from reservas where id = r) <> 100 then raise exception 'FALHOU: diaria'; end if;
  begin
    update reservas set forma_pagamento = 'pix', pago_em = now(), valor_pago_centavos = 499 where id = r;
    raise exception 'FALHOU: pagamento parcial';
  exception when check_violation then null;
  end;
  begin
    update reservas set checkin_em = now() where quarto_id = q and id <> r;
    raise exception 'FALHOU: dois hospedes no quarto';
  exception when unique_violation then null;
  end;

  update reservas set forma_pagamento = 'pix', pago_em = now(), valor_pago_centavos = 500 where id = r;
  update reservas set checkout_em = now() where id = r;
  if not (select em_limpeza from quartos where id = q) then raise exception 'FALHOU: limpeza'; end if;
  if (select saida - entrada from reservas where id = r) <> 1 then raise exception 'FALHOU: saida antecipada'; end if;
  begin
    update reservas set checkin_em = now() where quarto_id = q and id <> r;
    raise exception 'FALHOU: check-in em quarto em limpeza';
  exception when check_violation then null;
  end;

  raise exception 'REGRAS OK';
end $$;
