# Lutz Capital — Landing page

Landing page estática (HTML + CSS + JS puro), pronta para deploy na Vercel sem build.

## Estrutura
- `index.html` — página
- `styles.css` — estilos (tokens de cor no `:root`)
- `script.js` — interações: palavra rotativa, checklist de dores, simulador financiamento × consórcio, método 3D, mitos × verdades, depoimentos, formulário em etapas que abre o WhatsApp
- `assets/img`, `assets/video` — imagens e vídeo do Adriano (comprimido, ~9 MB)
- `docs/publico-e-dores.md` — estudo de público, dores e pontos a validar

## Simulador (`/simulador`)
Página separada de captação em 3 passos: objetivo (carro, moto, imóvel, patrimônio) → valor do crédito → nome, WhatsApp e cidade. Ao enviar, abre o WhatsApp da Lutz com as respostas e dispara `dataLayer` (`lead_simulador`) e o evento `Lead` do Meta Pixel, se instalado.
- Link direto com a opção já marcada: `/simulador?tipo=imovel` (também `carro`, `moto`, `patrimonio`) — útil em anúncios.
- Para gravar os leads num CRM ou planilha, preencha `LEAD_WEBHOOK` em `simulador/simulador.js`.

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
