# Vídeo de fundo no hero da tela inicial

## Objetivo
Substituir a imagem estática do hero (sala de equipamentos) pelo vídeo enviado (`1011_1.mp4`, 24s, Full HD, com áudio), mantendo todo o texto, botões e sobreposições do COMANDO 01.

## Passos

1. **Hospedar o vídeo**
   - Enviar `1011_1.mp4` para o CDN do projeto via `lovable-assets` (não fica pesando no repositório).
   - Criar o pointer `src/assets/hero-video.mp4.asset.json`.

2. **Hero com vídeo em `src/routes/index.tsx`**
   - Trocar o `<img>` de fundo por `<video>` em tela cheia: `autoPlay`, `loop`, `playsInline`, `muted` (obrigatório para o autoplay funcionar — navegadores bloqueiam vídeo com som automático).
   - Manter todas as camadas por cima: gradientes escuros, grade tática, coordenadas, título e botões — o visual do COMANDO 01 não muda.
   - Manter a imagem atual como `poster` (aparece enquanto o vídeo carrega e serve de fallback).

3. **Botão de som**
   - Pequeno botão no canto do hero (ícone de alto-falante) que ativa/desativa o áudio do vídeo. Sem ele, o vídeo rodaria sempre mudo.

4. **Verificação**
   - Confirmar build OK e testar no preview: vídeo rodando em loop, texto legível por cima, botão de som funcionando, sem erros de console.

## Observações
- O vídeo tem ~31 MB; hospedado no CDN ele carrega sob demanda e não afeta o resto do site.
- Em celulares o vídeo também roda em loop mudo (mesma regra dos navegadores).
