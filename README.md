# Suite Nine

Reservas e pagamentos para hotéis. Substitui a anotação em papel da recepção e atende vários hotéis no mesmo sistema.

**Situação:** MVP inicial em desenvolvimento, publicado para testes em https://suite-nine-three.vercel.app. O que está pronto e o que falta: [docs/backlog.md](docs/backlog.md).

## O que faz

- Cadastro de hotel pela própria tela, já com o primeiro super admin.
- Login individual dos funcionários, com hotel, nome e senha. Só o super admin (o dono, por exemplo) cadastra e retira acessos.
- Quartos: cadastro, valor da diária e situação (livre, ocupado, em limpeza).
- Reservas: criar, editar, cancelar, check-in e check-out.
- Pagamento integral em Pix, cartão ou dinheiro, com devolução na saída antecipada.
- Registro de quem atendeu e a hora, e histórico por cliente e data.

## Tecnologias

Next.js (App Router) com TypeScript e Tailwind, Postgres no Neon, hospedagem na Vercel.

As regras de reserva são garantidas pelo banco (`db/schema.sql`), não só pela tela. Detalhes em [docs/spec.md](docs/spec.md).

## Rodar no seu computador

Precisa de Node.js 24 ou mais novo e de um banco Postgres.

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Crie o usuário `app_suite` no banco, com senha forte, e rode `db/schema.sql` e depois os arquivos `db/002` a `db/006`, em ordem.
3. Copie `.env.example` para `.env.local` e preencha:
   - `DATABASE_URL`: conexão do usuário `app_suite`, usada pelo app.
   - `ADMIN_DATABASE_URL`: conexão de administrador, usada só para cadastrar funcionários.
4. Cadastre o primeiro funcionário (o hotel é criado junto):
   ```bash
   npm run criar-usuario -- "Nome do hotel" "Nome do funcionário" --super-admin
   ```
5. Rode:
   ```bash
   npm run dev
   ```

## Conferir o código

```bash
npm test
npm run lint
npm run build
```

`db/check.sql` testa as regras do banco. Ele sempre termina em erro para desfazer os dados de teste: a mensagem `REGRAS OK` indica que passaram.
