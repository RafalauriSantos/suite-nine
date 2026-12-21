-- Login dos funcionários. O usuário app_suite (menor privilégio) é o que a aplicação usa;
-- crie-o com uma senha forte fora do repositório antes de rodar os grants.
alter table funcionarios
  add senha_hash text not null,
  add tentativas int not null default 0,
  add bloqueado_ate timestamptz,
  add ativo boolean not null default true; -- false desliga o funcionário sem apagar o histórico

create table sessoes (
  token_hash text primary key,
  funcionario_id int not null references funcionarios on delete cascade,
  expira_em timestamptz not null
);

grant usage on schema public to app_suite;
-- cadastrar hotel e funcionário só com a conexão de administrador
grant select on hoteis, funcionarios to app_suite;
grant update (tentativas, bloqueado_ate) on funcionarios to app_suite;
grant select, insert, delete on sessoes to app_suite;
grant select, insert, update on clientes, quartos, reservas to app_suite;
