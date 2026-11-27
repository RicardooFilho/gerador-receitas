# Gerador de Receitas

Gerador de receitas médicas em React + Vite + [shadcn/ui](https://ui.shadcn.com) + Tailwind CSS.
Os dados (médico, imagens e histórico) ficam só no `localStorage` do navegador.

Site: https://ricardoofilho.github.io/gerador-receitas/

## Desenvolvimento

```bash
npm install
npm run dev
```

O deploy é automático a cada push na `main` (GitHub Actions → GitHub Pages).
Os modelos de medicamentos ficam em `src/lib/receita.ts`.
