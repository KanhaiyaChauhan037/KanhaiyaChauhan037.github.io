# Kanhaiya Chauhan — AI-powered portfolio

This is the existing React / Chakra UI portfolio with an additive, responsive AI Recruiter Assistant. Existing sections, assets, theme, projects and GitHub Pages deployment remain in place.

## Features
- Floating Ask my AI launcher and homepage CTA.
- Grounded profile chat with cited portfolio sources and resume/project/contact actions. Chat is **source-only** until a Gemini key and model are configured. No false claims about live AI.
- Optional Gemini generation, optional Gemini embeddings + local FAISS index, and optional LangGraph routing.
- Explainable job description tech-skill coverage, documented skills vs. needs-validation and recommended resume category. The score is NOT an ATS score, hiring decision or qualification prediction.
- Project explorer with high-level illustrative architecture and project-specific questions from each project card.
- Interview inquiry form with explicit consent. Saved privately in MongoDB when configured, otherwise in local SQLite; sends owner email only when SMTP is configured. Does not confirm a meeting.
- The Full Stack + GenAI resume is the public default; additional private resumes are not automatically published.

## Quick start (local)
Requirements: Node.js (prefer an active LTS version), npm, Python 3.11 or 3.12.

Frontend:
```bash
npm ci
cp .env.example .env.local
npm start
```
In a second terminal, from the same repository:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```
Open http://localhost:3000 and click **Ask my AI**. API documentation: http://localhost:8000/docs.

No AI key is required for retrieval-only mode. It uses a small local sparse vector index over curated portfolio documents. The UI labels this as **Source-only mode**, and the job analyzer matches documented technology mentions locally.

## Enable actual GenAI and LangGraph
With the backend virtual environment active:
```bash
pip install -r requirements-ai.txt
```
Edit `backend/.env`:
```dotenv
GEMINI_API_KEY=your_server_side_key
GEMINI_MODEL=your_available_interactions_supported_model_name
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
SEMANTIC_RETRIEVAL=true
```
Select an available Gemini model in your Google AI Studio account. The live provider uses the Google GenAI SDK Interactions API; see https://ai.google.dev/gemini-api/docs/text-generation. Embeddings use the SDK embedding endpoint. Optional FAISS indexing loads once in memory on the first semantic request. On retrieval or generation error, the server returns grounded fallback answers; the interface marks the fallback clearly. No key or model is included in this archive. LangGraph compiles the intent → retrieval → answer workflow when installed. If LangGraph is absent, the same defined nodes run directly.

## Publish without changing your current domain
**Backend**: deploy separately (e.g. Render). A blueprint `render.yaml` is included. Use the repository's `backend` root; install `requirements-ai.txt` for full AI mode and run `uvicorn main:app --host 0.0.0.0 --port $PORT`. Choose hosting/plan yourself. Configure Gemini variables and allow the exact GitHub Pages origin in `ALLOWED_ORIGINS`. Keep keys server-side. If you change backend dependencies, test them first.

**Frontend**: set `REACT_APP_AI_API_URL=https://YOUR-BACKEND` in a local `.env.production.local` or CI build environment, then:
```bash
npm run build
npm run deploy
```
Your current deployment script invokes gh-pages and requires your authenticated existing Git repository. This delivery does not include .git history or push/merge/deploy anything. Copy the changed source files into your original checkout or integrate the project via a new branch. Do not publish before reviewing the knowledge base and account costs.

## Optional resume variants
The public PDF is the Full Stack + GenAI resume. To publish other variants, add the approved PDFs to `public/` and set public build variables `REACT_APP_RESUME_REACT_NATIVE_URL` and `REACT_APP_RESUME_MERN_URL` to their public paths. `REACT_APP_RESUME_GENAI_URL` can override the default GenAI resume. Missing variants fall back to the public PDF and show that fallback explicitly.

## Interview inquiry / privacy
Optional server environment: `SMTP_HOST`, `SMTP_PORT` (587 STARTTLS or 465 TLS), `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `OWNER_EMAIL`. Do not use a visitor-provided mail recipient. Review your email provider's authentication settings; configure your own authorized sender. No outbound email credentials are included. Incoming requests are kept in MongoDB when `MONGODB_URI` and `MONGODB_PASSWORD` are set (check with `python storage.py`), otherwise in `DATA_DIR/requests.sqlite3`; protect the directory, use a persistent disk/database in production, and set a retention/deletion policy. Requests are never exposed through a public read API. Without SMTP, the UI records the inquiry and explicitly tells visitors to contact you too.

## Tests
```bash
cd backend
python -m unittest discover -s tests -v
cd ..
npm test -- --watchAll=false --runInBand
npm run build
```
The backend ships with bounded input, per-client single-process rate limiting, CORS allowlist, no secret logging, and plain-text assistant rendering. For a real public deployment, use distributed rate limits, monitor quota/billing, add production bot protection, verify your claims, and account for hosting cold starts. Source-only matching is intentionally conservative, not a substitute for recruiter judgment. LLM output can be mistaken even with grounding; do not publish confidential employer data in the knowledge base. Project flows are illustrative, not internal architecture.

## Source map
- `src/components/ai/`: responsive UI, API client, styling.
- `src/App.js`, `src/components/Home.jsx`, `src/pages/Projects.jsx`, `src/pages/Skills.jsx`: additive portfolio integration.
- `backend/data/profile.json`: editable approved candidate facts and project knowledge.
- `backend/knowledge.py`, `workflow.py`, `job_match.py`, `main.py`: retrieval, orchestration, skill match and API.
- `README.original.md`: original React instructions.
