# .NET xUnit integration tests

These tests exercise the existing Python/FastAPI application over HTTP. They do
not replace the Python unit tests in `tests/`.

1. Install the Python dependencies from the repository root:

   ```sh
   python -m pip install -r requirements.txt
   ```

2. Start the API from the repository root:

   ```sh
   python -m uvicorn src.app:app --host 127.0.0.1 --port 8000
   ```

3. In another terminal, run the tests:

   ```sh
   dotnet test tests-dotnet/StudentHistory.IntegrationTests/StudentHistory.IntegrationTests.csproj
   ```

Set `STUDENT_HISTORY_BASE_URL` to use an API running at a different address.
