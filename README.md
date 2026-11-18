# Lutz Capital — Landing page

Landing page estática (HTML + CSS + JS puro), pronta para deploy na Vercel sem build.

## Estrutura
- `index.html` — página
- `styles.css` — estilos (tokens de cor no `:root`)
- `script.js` — interações: palavra rotativa, checklist de dores, simulador financiamento × consórcio, método 3D, mitos × verdades, depoimentos, formulário em etapas que abre o WhatsApp
- `assets/img`, `assets/video` — imagens e vídeo do Adriano (comprimido, ~9 MB)
- `docs/publico-e-dores.md` — estudo de público, dores e pontos a validar

## Rodar localmente
```bash
python3 -m http.server 4321
```

## Ajustes rápidos
- **WhatsApp**: constante `WHATSAPP` em `script.js` e links `api.whatsapp.com` em `index.html`.
- **Premissas do simulador**: objeto `SIM` em `script.js` (juros do banco, entrada, taxa de administração, fundo de reserva).
- **Leads**: o envio faz `dataLayer.push({ event: "lead_diagnostico" })`, pronto para GTM / Meta Pixel.

## Deploy
Importar o repositório na Vercel como projeto estático (Framework: Other, sem build command).
