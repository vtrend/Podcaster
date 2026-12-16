# Podcaster

Mini-aplicación para escuchar podcasts musicales, con TanStack Start (SSR), React y TypeScript.

## Requisitos

- Node.js 22.12 o superior
- pnpm 10
- Google Chrome (solo para los tests e2e)

## Puesta en marcha

```bash
pnpm install
```

| Modo        | Comando      | URL                   | Assets                     |
| ----------- | ------------ | --------------------- | -------------------------- |
| Development | `pnpm dev`   | http://localhost:3000 | Sin minimizar              |
| Production  | `pnpm start` | http://localhost:4173 | Concatenados y minimizados |

## Calidad

| Comando          | Qué hace                                                      |
| ---------------- | ------------------------------------------------------------- |
| `pnpm lint`      | Linter, formato e imports con Biome; falla también con avisos |
| `pnpm lint:fix`  | Aplica las correcciones seguras                               |
| `pnpm typecheck` | Comprueba los tipos                                           |
| `pnpm test`      | Tests unitarios y de componentes (Vitest y Testing Library)   |
| `pnpm test:e2e`  | Tests e2e sobre el build de producción (Playwright)           |
