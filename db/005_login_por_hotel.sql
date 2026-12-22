-- Login com hotel + nome + senha. "chave" é o nome sem acento e em minúsculas (ver src/lib/nome.ts).
alter table hoteis add chave text;
update hoteis set chave = lower(trim(nome));
alter table hoteis alter chave set not null, add unique (chave);

-- nomes podem se repetir entre hotéis, não dentro do mesmo
alter table funcionarios drop constraint funcionarios_usuario_key, add unique (hotel_id, usuario);
