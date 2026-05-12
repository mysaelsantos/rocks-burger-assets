# Rock's Burger Assets

Site estático para visualizar e baixar os arquivos da marca Rock's Burger, separados por tipo:

- SVG: logos vetoriais indicados para impressões grandes.
- PNG: logos e fotos de perfil.
- GLB: modelos 3D pesados hospedados externamente no Google Drive.

## Estrutura

```text
.
├── assets/
│   ├── png/
│   │   ├── logos/
│   │   └── perfil/
│   ├── site/
│   └── svg/
│       └── logos/
├── scripts/
│   └── generate-manifest.mjs
├── app.js
├── asset-manifest.json
├── index.html
├── netlify.toml
├── package.json
└── styles.css
```

## Desenvolvimento

```bash
npm install
npm run build
npm run dev
```

## Deploy no Netlify

O arquivo `netlify.toml` já está configurado:

- Build command: `npm run build`
- Publish directory: `.`

O build gera `asset-manifest.json` automaticamente a partir dos arquivos em `assets/`.
