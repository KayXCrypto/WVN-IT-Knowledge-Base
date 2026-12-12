# WVN IT Knowledge Base
React/Vite frontend + FastAPI backend + PostgreSQL + LDAP + Columbus adapter.


## Local development (Vite + FastAPI)
Run the API in one terminal from the repository root:

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Run the frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api/*` to
`http://127.0.0.1:8000` by default. If FastAPI runs elsewhere, set
`VITE_API_PROXY_TARGET` before starting Vite (for example,
`VITE_API_PROXY_TARGET=http://localhost:8000`).

## Run
1. Copy `.env.example` to `.env`, change secrets and service settings.
2. `docker compose up --build`
3. Open http://localhost:8080

Default development login is `admin / ChangeMe123!` only when `AUTH_MODE=dev`.
Set `AUTH_MODE=ldap` for WVN Active Directory.

## Columbus
The adapter is in `backend/app/columbus.py`. Configure `COLUMBUS_BASE_URL`,
`COLUMBUS_CHAT_PATH`, `COLUMBUS_API_KEY`, auth header/prefix and model.
It sends `{messages, temperature, model?}` and accepts OpenAI-compatible
`choices[0].message.content`, `{answer: ...}` or `{content: ...}`.
This is an adapter contract, not a claim about the actual WVN Columbus API.
Confirm the internal API's exact route, auth and payload before production.

## Notes
Supported extraction: text PDF, DOCX, XLSX, PPTX, TXT. Scanned PDF OCR is not
included. Extracted raw text is indexed and a pending-review knowledge record
is created. Human approval is required before chatbot retrieval. The current
retrieval uses PostgreSQL full-text search; pgvector extension is enabled for
the next embedding integration. Restrict access, use HTTPS, back up database
and storage, and add malware scanning/OCR before broad production rollout.

## SOP preview and Columbus analysis
- Use **View SOP** in the repository to preview a PDF in-browser or read extracted page/sheet/slide text for DOCX, XLSX, PPTX and TXT.
- Run **Extract text** first to index document sections and create a pending-review knowledge record.
- Run **Analyze SOP** to send extracted SOP content to Columbus. Columbus must return JSON with `summary`, `problem`, `symptoms`, `prerequisites`, `procedures`, `resolution`, `risks` and `missing_information`.
- The result is saved to `knowledge_records.extracted_json` and remains pending human review. It is displayed in Knowledge Database and is not automatically approved.
- Scanned PDFs need OCR before they can be analyzed; OCR is not included in this version.

## Dashboard diagnostics
The dashboard now returns an explicit HTTP 503 detail when its PostgreSQL aggregate query fails, including a reminder to apply `database/init.sql`. Check backend logs for the PostgreSQL detail. Existing Docker volumes do not rerun `/docker-entrypoint-initdb.d` scripts automatically.

## Browser SOP preview

- PDF files open directly in the browser.
- PPTX files are converted to PDF in-process with Aspose.Slides for Python; no Microsoft PowerPoint, LibreOffice, ONLYOFFICE or Docker service is required for this conversion.
- Install dependencies from `backend/requirements.txt` in the backend Python environment.
- Converted PDFs are cached in each document's `.previews` folder and regenerated when the source PPTX is newer.
- The preview endpoint supports PDF and PPTX. DOCX/XLSX remain available for text extraction and Columbus analysis, but are not rendered to PDF by this change.
- Aspose.Slides is a commercial library. Review its licensing/trial restrictions before production use.
