-- Cadastro de hotel novo pela tela. A função cria o hotel e o primeiro super admin juntos:
-- o app continua sem poder criar super admin em um hotel que já existe.
create function criar_hotel(p_hotel text, p_chave text, p_nome text, p_usuario text, p_hash text)
returns int language sql security definer set search_path = public as $$
  with h as (insert into hoteis (nome, chave) values (p_hotel, p_chave) returning id)
  insert into funcionarios (nome, usuario, senha_hash, hotel_id, super_admin)
  select p_nome, p_usuario, p_hash, h.id, true from h
  returning id
$$;
revoke execute on function criar_hotel(text, text, text, text, text) from public;
grant execute on function criar_hotel(text, text, text, text, text) to app_suite;
