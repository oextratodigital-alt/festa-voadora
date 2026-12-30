# Festa Voadora
Convite de aniversário em forma de jogo. Site estático (`index.html`, `jogo.js`, `loja.js`) no GitHub Pages e servidor em `servidor/` na Cloudflare (plano grátis).

- O servidor cria a cobrança na InfinitePay, confere o pagamento e só então assina o convite. O site só abre convites assinados (`#v=`).
- A chave de assinatura é criada dentro do servidor e nunca sai dele. Aqui só entra a chave pública.
- Do pedido, o servidor guarda só número, resumo criptográfico e situação. O convite pago fica cifrado, abre pelo link curto (`/nome-codigo`) e é apagado 30 dias depois da festa.
- `functions/[convite].js` (Cloudflare Pages) põe o nome na prévia do WhatsApp e impede indexação.
- `?de=nome` no endereço marca o link de divulgação. O servidor conta visitas, pedidos e vendas por nome, sem dados da pessoa. `#vendas=CHAVE` mostra a contagem; em `wrangler.jsonc` fica só o resumo da chave.
- `#painel`: ajuda a quem pagou e não recebeu. Também depende da confirmação do servidor.

Para ligar: `TAG` em `wrangler.jsonc`; depois de publicar o servidor, `SERVIDOR` e `CHAVE` (resposta de `/api/chave`) em `loja.js`. O preço fica em `CENTAVOS` nos dois arquivos.
