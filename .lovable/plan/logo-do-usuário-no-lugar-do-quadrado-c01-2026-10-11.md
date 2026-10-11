# Logo do usuário no lugar do quadrado C01

## Objetivo
Substituir o quadrado "C01" do topo do site pelo logo enviado (caveira com chapéu dentro de uma mira), nítido e em tamanho visível. O quadrado faz parte de um único componente compartilhado (`Brand`), usado em todos os cabeçalhos — a troca vale para o site inteiro (home, Simulados, login, Base, Perfil, etc.).

## Passos

1. **Preparar o logo**
   - Reduzir a imagem enviada (1247×1261) para ~256px quadrado, mantendo transparência e nitidez, para carregar rápido no topo.
   - Hospedar via ativo CDN (pointer `.asset.json`) em `src/assets/logo.png.asset.json` — sem copiar o binário para o repositório.

2. **Trocar o quadrado pelo logo no componente `Brand` (`src/components/brand.tsx`)**
   - Remover o quadrado "C01" e renderizar o logo com `<img src={logo.url}>`.
   - Tamanho visível no topo: cerca de 44–48px dentro da barra de 64px (classe `size-11`/`size-12`), recuo adequado para não cortar a mira do logo.
   - Manter o texto "Comando 01" ao lado, como está hoje.

3. **Favicon do site (mesma mudança de identidade)**
   - Gerar `public/favicon.png` quadrado a partir do logo (64px, com margem, sem esticar).
   - Apontar o `<link rel="icon">` no `src/routes/__root.tsx` para o novo favicon e remover o `public/favicon.ico` padrão.

4. **Validação**
   - Conferir no navegador: home (topo transparente e após rolar), login e Base logada — logo nítido, sem cortes, nenhum erro no console.
   - Conferir build sem erros.

## Detalhes técnicos
- A imagem enviada já é PNG com fundo transparente (cantos com alfa 0) — não é preciso remover fundo.
- Import do pointer: `import logo from "@/assets/logo.png.asset.json"` e uso de `logo.url` (o Vite entrega o objeto, nunca a URL crua).
- O favicon é a única exceção que deve ser arquivo real em `public/`, nunca pointer.
