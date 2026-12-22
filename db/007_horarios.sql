-- Horário padrão do hotel, copiado para a reserva (que pode mudar o seu). Informativo: não bloqueia check-in.
alter table hoteis add hora_entrada time not null default '14:00', add hora_saida time not null default '12:00';
alter table reservas add hora_entrada time, add hora_saida time;
update reservas r set hora_entrada = h.hora_entrada, hora_saida = h.hora_saida from hoteis h where h.id = r.hotel_id;

create function horario_padrao() returns trigger language plpgsql as $$
begin
  if new.hora_entrada is null then select hora_entrada into new.hora_entrada from hoteis where id = new.hotel_id; end if;
  if new.hora_saida is null then select hora_saida into new.hora_saida from hoteis where id = new.hotel_id; end if;
  return new;
end $$;
create trigger horario_padrao before insert on reservas for each row execute function horario_padrao();

alter table reservas alter hora_entrada set not null, alter hora_saida set not null;
grant update (hora_entrada, hora_saida) on hoteis to app_suite;
