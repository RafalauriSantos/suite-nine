-- O super admin redefine a senha de quem esqueceu. O app limita ao hotel de quem está logado.
grant update (senha_hash) on funcionarios to app_suite;
