-- Só o super admin cadastra e retira o acesso de funcionários.
alter table funcionarios add super_admin boolean not null default false;

-- o app não consegue criar nem promover super admin: isso só pela conexão de administrador
revoke insert on funcionarios from app_suite;
grant insert (nome, usuario, senha_hash, hotel_id) on funcionarios to app_suite;
