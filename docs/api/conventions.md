# REST API conventions

These conventions apply to NestJS endpoints as modules are introduced.

- Use `/api/v1` as the base path and JSON for request and response bodies.
- Name resources with plural nouns and use HTTP methods according to their semantics.
- Validate request bodies, path parameters, and query parameters at the API boundary. Reject invalid input with actionable field errors and never silently coerce unsafe values.
- Return a consistent error envelope with a stable machine-readable code, human-readable message, and optional field details. Do not expose stack traces, SQL, secrets, or personal data in errors.
- Paginate collection endpoints; document page size limits, sorting, and filtering. Do not return an unbounded collection.
- Authenticate and authorize on the server for every protected operation. Resolve tenant context from authenticated membership, then scope all persistence operations to that school.
- Publish OpenAPI documentation from the API and keep it consistent with DTOs and behavior.
- Add integration tests for permission boundaries and cross-tenant access whenever an endpoint reads or changes school data.
