# Suite Nine: backlog do MVP inicial

Este backlog é o **MVP inicial**: a primeira versão que o hotel vai usar. O que vier depois dela entra em uma próxima versão.

Atualizado em 21/12/2026. Escopo e regras em `spec.md`.

## Pronto e testado
- [x] Telas desenhadas no Claude Design e regras de negócio definidas
- [x] Banco no Neon, multi-hotel, com as regras garantidas no banco
- [x] Nome do aplicativo e repositório no GitHub
- [x] Login dos funcionários (sessão, trava após 5 erros, desligar funcionário)
- [x] Quartos: lista, filtros, ocupado, liberar quarto limpo
- [x] Cadastro de quarto e mudança do valor da diária
- [x] Nova reserva: cliente, telefone, datas, pagamento, quem atendeu e hora
- [x] Detalhe da reserva: check-in, check-out, pagamento e cancelamento
- [x] Devolução na saída antecipada e no cancelamento
- [x] Histórico com busca por cliente e data
- [x] Editar reserva (antes do check-in; reserva paga não muda de valor)
- [x] Página de apresentação para o dono do hotel
- [x] README do projeto
- [x] Tela de funcionários: cadastrar e retirar acesso, só para super admin
- [x] Login com hotel, nome e senha, e link de acesso para os funcionários
- [x] Cadastro de hotel novo pela tela, com o primeiro super admin
- [x] Botão de mostrar a senha
- [x] Horários de entrada e saída (padrão do hotel e por reserva)
- [x] Nova senha para funcionário (super admin)
- [x] Enviar o link de acesso pelo WhatsApp
- [x] Versão própria para celular (menu inferior, cartões) e site instalável como app

## A fazer (MVP)
- [x] Publicar na Vercel (https://suite-nine-three.vercel.app, região São Paulo)
- [x] Limite de 10 envios por minuto por IP no login e no cadastro (Vercel Firewall)
- [ ] Apagar os dados de teste
- [x] Cadastrar o Hotel Planalto
- [x] Acessos super admin do Hotel Planalto (funcionários e quartos são cadastrados pela tela, na apresentação)
- [ ] Juntar as branches na `main`
- [ ] Passar a Vercel para um plano pago antes do uso real (o Hobby não permite uso comercial)

## A decidir com o dono do hotel
- [ ] Cliente que sai depois da data: cobra as noites a mais? (hoje não cobra)
- [ ] Reserva paga e cancelada: devolve tudo? (hoje a tela manda devolver tudo)
- [ ] Confirmar a devolução na saída antecipada
- [ ] Reserva já paga: permitir mudar o valor cobrando ou devolvendo a diferença? (hoje não)
- [ ] Check-in antes da data da reserva: permitir? (hoje não permite)

## Sugestões, ainda não combinadas
- [ ] Testes de navegador automatizados (Playwright)
- [ ] Registrar `suitenine.com.br` e a marca no INPI

## Fora do MVP
- Funcionar sem internet
- Tipos de quarto (casal, família) e capacidade
- Preços diferentes por dia da semana ou fim de semana
- Relatório de faturamento
- Calendário de ocupação
