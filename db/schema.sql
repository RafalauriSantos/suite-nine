create extension if not exists btree_gist;

create table hoteis (
  id int generated always as identity primary key,
  nome text not null check (trim(nome) <> ''),
  criado_em timestamptz not null default now()
);

create table funcionarios (
  id int generated always as identity primary key,
  nome text not null,
  usuario text not null unique,
  hotel_id int not null references hoteis,
  unique (id, hotel_id)
);

create table clientes (
  id int generated always as identity primary key,
  nome text not null check (trim(nome) <> ''),
  telefone text not null check (trim(telefone) <> ''),
  hotel_id int not null references hoteis,
  unique (hotel_id, nome, telefone),
  unique (id, hotel_id)
);

create table quartos (
  id int generated always as identity primary key,
  numero int not null check (numero > 0),
  diaria_centavos int not null check (diaria_centavos > 0),
  em_limpeza boolean not null default false,
  hotel_id int not null references hoteis,
  unique (hotel_id, numero),
  unique (id, hotel_id)
);

create table reservas (
  id int generated always as identity primary key,
  hotel_id int not null,
  quarto_id int not null,
  cliente_id int not null,
  atendido_por int not null,
  entrada date not null,
  saida date not null,
  diaria_centavos int not null check (diaria_centavos > 0),
  forma_pagamento text check (forma_pagamento in ('pix', 'cartao', 'dinheiro')),
  valor_pago_centavos int check (valor_pago_centavos > 0),
  pago_em timestamptz,
  criado_em timestamptz not null default now(),
  checkin_em timestamptz,
  checkout_em timestamptz,
  cancelada_em timestamptz,
  -- chaves compostas: uma reserva não mistura dados de hotéis diferentes
  foreign key (quarto_id, hotel_id) references quartos (id, hotel_id),
  foreign key (cliente_id, hotel_id) references clientes (id, hotel_id),
  foreign key (atendido_por, hotel_id) references funcionarios (id, hotel_id),
  constraint saida_depois_da_entrada check (saida > entrada),
  constraint pagamento_completo check (
    (pago_em is null) = (valor_pago_centavos is null)
    and (pago_em is null or forma_pagamento is not null)
  ),
  constraint cancela_so_antes_do_checkin check (cancelada_em is null or checkin_em is null),
  constraint checkout_so_pago check (checkout_em is null or (checkin_em is not null and pago_em is not null)),
  constraint sem_datas_cruzadas exclude using gist (
    quarto_id with =,
    daterange(entrada, saida) with &&
  ) where (cancelada_em is null and checkout_em is null)
);

alter table reservas add constraint pagamento_integral
  check (valor_pago_centavos >= diaria_centavos * (saida - entrada));

create unique index um_hospede_por_quarto on reservas (quarto_id)
  where checkin_em is not null and checkout_em is null;

create function regras_reserva() returns trigger language plpgsql as $$
begin
  -- a diária vem sempre do quarto, nunca do app
  if tg_op = 'INSERT' then
    select diaria_centavos into new.diaria_centavos from quartos where id = new.quarto_id;
  end if;
  if new.checkin_em is not null and (tg_op = 'INSERT' or old.checkin_em is null) then
    perform 1 from quartos where id = new.quarto_id and not em_limpeza for update;
    if not found then
      raise exception 'Quarto em limpeza não recebe check-in' using errcode = 'check_violation';
    end if;
  end if;
  if new.checkout_em is not null and (tg_op = 'INSERT' or old.checkout_em is null) then
    -- saída antecipada: cobra só as noites usadas (mínimo 1)
    -- shortcut: fuso fixo, virar coluna em hoteis quando houver hotel em outro fuso
    new.saida := least(new.saida, greatest((new.checkout_em at time zone 'America/Sao_Paulo')::date, new.entrada + 1));
    update quartos set em_limpeza = true where id = new.quarto_id;
  end if;
  return new;
end $$;

create trigger regras_reserva before insert or update on reservas
  for each row execute function regras_reserva();
