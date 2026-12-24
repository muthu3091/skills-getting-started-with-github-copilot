# Project instructions

## Repository overview

- This repository is a small educational FastAPI application for Mergington High School's extracurricular activities.
- The backend is in `src/app.py`; the browser UI is in `src/static/index.html`, `src/static/app.js`, and `src/static/styles.css`.
- Activity data is intentionally stored in memory in the `activities` dictionary in `src/app.py`. Restarting the server resets changes.
- `.github/` contains exercise step documentation and GitHub Actions workflows. Do not treat those exercise files as application source code.

## Python and application conventions

- Use Python 3.13, as configured in `.devcontainer/devcontainer.json`.
- Keep the FastAPI application in `src/app.py` unless a change clearly requires splitting the app. Preserve the `app` object at module level for `src.app:app`.
- Use the existing route style and FastAPI response behavior:
  - Use `HTTPException(status_code=404, detail="Activity not found")` for unknown activities.
  - Return JSON-compatible dictionaries.
  - Keep activity identifiers as their dictionary names and student identifiers as email strings.
- Preserve the existing data shape:
  - `description`: string
  - `schedule`: string
  - `max_participants`: integer
  - `participants`: list of email strings
- Keep static files mounted through the existing `/static` mount and update `src/static/` for browser-facing changes.
- Prefer small, framework-native changes; do not add a database or persistence layer unless the request explicitly requires it.

## Frontend conventions

- Keep the frontend dependency-free with vanilla JavaScript.
- Preserve `DOMContentLoaded` initialization and fetch-based API calls.
- URL-encode activity names and email values when constructing signup requests.
- Preserve accessible form labels and visible success/error feedback.
- Keep existing layout and visual conventions unless a change explicitly requests a redesign.
- When changing API routes or response fields, update both `src/app.py` and the corresponding code in `src/static/app.js`.

## Setup and running

- Install dependencies from the repository root with `pip install -r requirements.txt`.
- Run the application from the repository root with:

  ```bash
  uvicorn src.app:app --reload --reload-include 'src/static/*'
  ```

- VS Code launch configuration is available as "Launch Mergington WebApp".
- Default local URLs:
  - Application: `http://localhost:8000`
  - Swagger UI: `http://localhost:8000/docs`
  - ReDoc: `http://localhost:8000/redoc`

## Testing and validation

- There is currently no application test suite in the repository.
- If tests are requested or added, place backend tests in `tests/` and use `pytest` with FastAPI's `TestClient` or an async HTTP client from the existing `httpx` dependency.
- `pytest.ini` sets the Python path to the repository root.
- For a focused test, run `python -m pytest tests/test_<area>.py`.
- Before completing a backend or full-stack change, at least start the app and verify the affected endpoints:
  - `GET /activities`
  - `POST /activities/<activity_name>/signup?email=<email>`
- If the change affects the static UI, verify it through `http://localhost:8000/` and check the browser console for errors.

## Change discipline

- Make surgical changes and preserve existing behavior unless the request specifies a change.
- Update directly related documentation, such as `src/README.md`, when endpoints or setup instructions change.
- Add or update tests for behavior changes when a test suite is present or when tests are explicitly requested.
- Do not alter `.github/steps/` or exercise workflow files unless the task explicitly targets the exercise itself.
