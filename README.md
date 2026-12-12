# WVN IT Knowledge Base
React/Vite frontend + FastAPI backend + PostgreSQL + LDAP + Columbus adapter.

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

## SOP browser preview

- PDF files open directly in the browser.
- PPTX files are converted to PDF by Aspose.Slides for Python in the FastAPI process; no Microsoft PowerPoint, LibreOffice, ONLYOFFICE or Docker service is required.
- Install dependencies from `backend/requirements.txt` in the backend Python environment.
- Converted PDFs are cached in each document's `.previews` folder and regenerated when the source PPTX is newer.
- The current preview endpoint supports PDF and PPTX. DOCX/XLSX can still be text-extracted for knowledge processing, but are not rendered to PDF by this change.
- Aspose.Slides is a commercial library. Review its licensing/trial restrictions before production use.
