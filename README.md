# LTI Hub Admin — Demo

Versão de demonstração do painel administrativo LTI Hub IESDE. Funciona **100% com dados mockados**, sem necessidade de backend.

## Deploy (Vercel)

1. Conecte este repositório à Vercel
2. Build: `npm run build` | Output: `dist`
3. Variável opcional: `VITE_DEMO_DEFAULT=true` (já vem ativo por padrão)

## Local

```sh
npm install
npm run dev
```

Acesse `http://localhost:8080`. O modo demo já vem ativado por padrão.

## Stack

- Vite · React 18 · TypeScript · shadcn/ui · Tailwind · TanStack Query
