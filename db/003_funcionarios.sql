-- Permite cadastrar e desligar funcionários pela tela. O app força o hotel de quem está logado.
grant insert on funcionarios to app_suite;
grant update (ativo) on funcionarios to app_suite;
