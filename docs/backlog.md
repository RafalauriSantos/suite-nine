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

## A fazer (MVP)
- [ ] Editar reserva
- [ ] Página de apresentação para o dono do hotel
- [ ] Publicar na Vercel (variáveis de ambiente, região São Paulo)
- [ ] Limitar tentativas de login por IP no Vercel Firewall
- [ ] Apagar os dados de teste
- [ ] Cadastrar o hotel, os funcionários e os 25 quartos com os valores reais
- [ ] Juntar as branches na `main`

## A decidir com o dono do hotel
- [ ] Cliente que sai depois da data: cobra as noites a mais? (hoje não cobra)
- [ ] Reserva paga e cancelada: devolve tudo? (hoje a tela manda devolver tudo)
- [ ] Confirmar a devolução na saída antecipada
- [ ] Check-in antes da data da reserva: permitir? (hoje não permite)

## Sugestões, ainda não combinadas
- [ ] Testes de navegador automatizados (Playwright)
- [ ] Registrar `suitenine.com.br` e a marca no INPI

## Fora do MVP
- Relatório de faturamento
- Calendário de ocupação
