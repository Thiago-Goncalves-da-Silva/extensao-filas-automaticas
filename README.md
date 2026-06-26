# Extrator de Filas JSON — Extensão de Navegador

Versão do projeto "projetoFilasAutomaticas" empacotada como extensão de navegador (Chrome / Edge / Brave).
Mesma lógica do app Next.js original, mas agora abre direto no ícone da barra, sem precisar subir servidor.

## Funcionalidades

- Tela inicial: upload (ou arrastar) de um arquivo JSON, listagem das filas encontradas em `settings.extras.fila`, edição de nome/valor, e criação das filas + regras na API Blip.
- Tela de configurações (ícone de engrenagem): URL da API, Authorization Key e Owner Identity.
  As credenciais ficam salvas no navegador (`chrome.storage.local`) e persistem entre usos.

## Como rodar

### Desenvolvimento (no navegador, hot reload)

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`. Útil para mexer no layout rápido. (Nesse modo, a config é salva em `localStorage`.)

### Gerar a extensão

```bash
npm run build
```

Isso gera a pasta `dist/` com tudo que a extensão precisa (`manifest.json`, `index.html`, ícones e assets).

## Como instalar no Chrome / Edge / Brave

1. Rode `npm run build`.
2. Acesse `chrome://extensions` (ou `edge://extensions`).
3. Ative o **Modo do desenvolvedor** (canto superior direito).
4. Clique em **Carregar sem compactação** e selecione a pasta **`dist`**.
5. O ícone aparece na barra. Clique nele para abrir o popup.

Sempre que mudar o código, rode `npm run build` de novo e clique em **Atualizar** na página de extensões.

## Estrutura

```
public/manifest.json     → manifesto da extensão (Manifest V3)
public/icons/            → ícones
src/App.tsx              → navegação entre telas (home / settings) e estado
src/screens/             → HomeScreen e SettingsScreen
src/lib/queue.ts         → lógica de extrair filas e criar fila+regra na API
src/hooks/useApiConfig.ts→ persistência das credenciais
src/components/ui/        → componentes de UI (button, card, input, etc.)
```

## Observações

- O `host_permissions` no `manifest.json` está liberado para `https://*.msging.net/*`. Se a URL da API
  for de outro domínio, ajuste essa entrada.
- O projeto Next.js original continua intacto na pasta `projetoFilasAutomaticas` — este é separado.
