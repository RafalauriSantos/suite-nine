# Suite Nine: MVP

Substitui a anotação em papel de reservas e pagamentos.

## Escopo
- Login de funcionários com o mesmo acesso, menos cadastrar e retirar funcionários: só o super admin (quem implanta o sistema e o dono do hotel).
- Quartos: cadastro, valor da diária editável, situação livre, ocupado ou em limpeza.
- O hotel tem 25 quartos, numerados de 1 a 25.
- Reservas: cliente, datas, check-in, check-out, edição e cancelamento.
- Pagamento integral (sem sinal): pago ou pendente; Pix, cartão ou dinheiro.
- Cada reserva registra quem atendeu e a hora.
- Histórico por cliente e por data.

Fora do MVP: relatório de faturamento, calendário de ocupação.

## Vários hotéis (multi-tenant)
O mesmo sistema atende vários hotéis. Cada funcionário, cliente, quarto e reserva pertence a um hotel (tabela `hoteis`, coluna `hotel_id`), e o banco impede reserva que misture hotéis. Toda consulta do app filtra pelo hotel do funcionário logado.

## Stack
Next.js (App Router) com TypeScript, Vercel, Neon (Postgres). Login próprio (ver abaixo).

## Login
Hotel, nome e senha (hash scrypt; o nome é único dentro do hotel, sem diferenciar acento ou maiúscula), sessão de 12 horas no banco, trava de 15 minutos após 5 erros. O app conecta como `app_suite`, sem permissão de cadastrar usuários.
Ao publicar: limitar tentativas em `/login` por IP no Vercel Firewall.

## Telas
https://claude.ai/artifact/LRbjAEYW1CWLzzjqq9mDDX

## Banco
Criado no Neon (projeto `hotel`, São Paulo). Schema em `db/schema.sql`, teste das regras em `db/check.sql`.

```mermaid
erDiagram
  hoteis ||--o{ funcionarios : tem
  hoteis ||--o{ clientes : tem
  hoteis ||--o{ quartos : tem
  hoteis { int id PK
    text nome }
  funcionarios ||--o{ reservas : atende
  clientes ||--o{ reservas : faz
  quartos ||--o{ reservas : recebe
  funcionarios { int id PK
    text nome
    text usuario UK }
  clientes { int id PK
    text nome
    text telefone "obrigatorio" }
  quartos { int id PK
    int numero UK
    int diaria_centavos
    boolean em_limpeza }
  reservas { int id PK
    int quarto_id FK
    int cliente_id FK
    int atendido_por FK
    date entrada
    date saida
    int diaria_centavos "copiada do quarto"
    text forma_pagamento "pix, cartao, dinheiro"
    int valor_pago_centavos
    timestamptz pago_em
    timestamptz criado_em
    timestamptz checkin_em
    timestamptz checkout_em
    timestamptz cancelada_em }
```

Regras:
- "Ocupado" não é gravado: é a reserva com check-in e sem check-out. Assim o quarto e a reserva nunca discordam.
- O check-out marca o quarto como em limpeza.
- A reserva copia o valor da diária: mudar o preço do quarto não altera reservas antigas.
- O banco impede duas reservas não canceladas no mesmo quarto com datas sobrepostas (`saida` > `entrada`).
- Os quartos oferecidos na reserva são os sem conflito no período escolhido.
- O cliente é identificado por nome e telefone (par único), ambos obrigatórios.
- Horário padrão de entrada e saída por hotel, ajustável por reserva. É informativo: não bloqueia nem cobra atraso.
- Quarto em limpeza não recebe check-in.
- Só um hóspede por quarto ao mesmo tempo.
- As regras são validadas no back-end e no banco; a tela só exibe. O banco também fixa a diária, o pagamento integral e a limpeza no check-out.
- Check-out com pagamento pendente é bloqueado.
- Cancelamento só antes do check-in.
- Cobrança por diária: total = diária × noites (mínimo 1).
- Saída antecipada: cobra só as noites usadas; o check-out atualiza `saida` e libera as datas restantes.
- Saída antecipada de quem já pagou: o hotel devolve a diferença (`valor_pago_centavos` − total das noites usadas).

## Em aberto
- Dinheiro como forma de pagamento (assumido que sim).
