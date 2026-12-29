# Festa Voadora
Convite de aniversário em forma de jogo. Site estático (`index.html`, `jogo.js`, `loja.js`) no GitHub Pages e servidor em `servidor/` na Cloudflare (plano grátis).

- O servidor cria a cobrança na InfinitePay, confere o pagamento e só então assina o convite. O site só abre convites assinados (`#v=`).
- A chave de assinatura é criada dentro do servidor e nunca sai dele. Aqui só entra a chave pública.
- O servidor não guarda os dados da festa, só número do pedido, resumo criptográfico e situação.
- `#painel`: ajuda a quem pagou e não recebeu. Também depende da confirmação do servidor.

Para ligar: `TAG` em `wrangler.jsonc`; depois de publicar o servidor, `SERVIDOR` e `CHAVE` (resposta de `/api/chave`) em `loja.js`. O preço fica em `CENTAVOS` nos dois arquivos.
