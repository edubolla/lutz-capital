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

## Simulador 2 (`/simulador-2`)
Variação em página única, no estilo "texto + vídeo + formulário ao lado": objetivo em caixinhas, valor do crédito e parcela que cabe no mês em listas, depois nome, WhatsApp e cidade. Reaproveita a base visual de `simulador/simulador.css`.
- Também aceita `?tipo=imovel|carro|moto|patrimonio`.
- Dispara o mesmo evento `lead_simulador`, com `variante: "simulador-2"` (formulário do topo) ou `"simulador-2-rodape"` (formulário reduzido da última chamada), para comparar no GTM.
- O formulário reduzido pede só nome, WhatsApp e cidade; se a pessoa já marcou algo no topo, isso entra na mensagem.
- O WhatsApp da Lutz aparece só no rodapé.
- Webhook opcional: `LEAD_WEBHOOK` em `simulador-2/simulador-2.js`.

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
