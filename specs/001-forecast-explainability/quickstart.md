# Quickstart

## Local Development Setup

### Backend (`api/`)

1. Navigate to the api directory:
   ```bash
   cd api
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment:
   Copy `.env.example` to `.env` and configure `LLM_PROVIDER`, `OPENAI_API_KEY` (or `GEMINI_API_KEY`), and `SECRET_KEY`.
5. Run migrations to initialize the SQLite database:
   ```bash
   alembic upgrade head
   ```
6. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend (`webui/`)

1. Navigate to the webui directory:
   ```bash
   cd webui
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
