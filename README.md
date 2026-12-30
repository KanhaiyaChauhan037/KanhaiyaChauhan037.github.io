# Kanhaiya Chauhan's portfolio

My portfolio website, live at https://kanhaiyachauhan037.github.io/

Visitors can explore my skills in an interactive universe view, read about my projects, and ask my AI assistant about my work.

The assistant's backend (FastAPI, LangGraph, Gemini and MongoDB) has its own repo: [portfolio-ai-assistant](https://github.com/KanhaiyaChauhan037/portfolio-ai-assistant).

## Run it locally

```bash
npm ci
cp .env.example .env.local
npm start
```

Then open http://localhost:3000. `.env.local` points the assistant at a backend on port 8000. To use the live backend instead, set:

```
REACT_APP_AI_API_URL=https://portfolio-ai-assistant-vert.vercel.app
```

Never put API keys in `REACT_APP_*` variables, because they end up in the public website.

## Test and build

```bash
CI=true npm test
npm run build
```

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages (see `.github/workflows/pages.yml`).

## Where things are

- `src/data/`: projects, experience and skills
- `src/components/` and `src/pages/`: the sections of the site
- `src/components/ai/`: the assistant's chat window

Built with React, Framer Motion and plain CSS.
