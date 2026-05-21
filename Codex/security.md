# Security Rules

## Authentication Boundary

- Do not touch, modify, refactor, patch, or otherwise change login/logout behavior in the backend or frontend unless the user explicitly asks for that exact work.
- This includes authentication routes, JWT/token handling, login/logout UI behavior, auth context logic, request interceptors related to auth, security configuration, and credential validation.
- If a future task appears related to login/logout but the user did not explicitly request auth changes, ask for confirmation before making any change.
