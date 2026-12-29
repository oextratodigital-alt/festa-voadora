# Festa Voadora
Site estático: `index.html`, `jogo.js`, `loja.js`. Não precisa de servidor nem de instalação.
- Página de venda: endereço do site.
- Painel de pedidos: endereço do site com `#painel`. Os dados do Pix ficam salvos só no aparelho de quem usa.
- Convite entregue: endereço do site com `#c=<código>`; os dados da festa ficam dentro do link.
- Ajustes no começo de `loja.js`: `WHATS`, `CENTAVOS` e `TAG` (InfiniteTag). Com `TAG` vazio a venda é manual pelo WhatsApp; preenchido, o cliente paga na InfinitePay e recebe o convite sozinho.
- A conferência do pagamento roda no navegador do cliente, sem servidor: serve para venda de valor baixo, mas alguém com conhecimento técnico consegue contornar.
