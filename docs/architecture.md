# DevCollab — Architecture

## 1. Architecture goals
DevCollab starts as a modular monolith: one Spring Boot deployment with clearly separated business modules, plus a separately built React frontend. This keeps deployment and development straightforward while preserving boundaries that can evolve later.

## 2. System context

```mermaid
flowchart LR
  U[Developer] --> FE[React web client]
  FE <-->|HTTPS / JSON REST| API[Spring Boot API]
  API <--> DB[(MySQL)]
  API --> EXEC[Outbound request executor]
  EXEC --> EXT[External APIs]
```

The browser communicates only with DevCollab. User-configured HTTP requests are executed by the backend request-execution service.

## 3. Backend module boundaries

| Module | Responsibility |
|---|---|
| auth | Registration, login, token lifecycle, security configuration |
| user | User profile and account data |
| workspace | Workspace lifecycle, invitations, membership and roles |
| collection | Collections, folders and saved request definitions |
| request | Request validation, variable resolution and outbound execution |
| environment | Environment configuration and secret variables |
| history | Minimal execution metadata and retention |
| collaboration | Comments and activity records |
| common | Shared DTO conventions, exceptions, validation and configuration |

Keep dependencies directed toward shared contracts, not circular module references. Controllers should be thin; business rules belong in services; persistence belongs in repositories.

## 4. Frontend structure

- `app/`: application shell, routing and providers.
- `components/`: reusable UI components.
- `features/`: feature-oriented screens and components (request builder, collections, environments, workspaces).
- `services/`: typed API client and HTTP error handling.
- `hooks/`: reusable React hooks.
- `styles/`: global styles and design tokens.

The initial implementation may use JavaScript. Keep components and service boundaries clear so TypeScript can be introduced later if desired.

## 5. Request execution flow

1. The authenticated client submits a request configuration to the execution endpoint.
2. The backend checks authentication, request shape, quotas and workspace/resource permissions where applicable.
3. The backend resolves permitted environment variables and authentication configuration.
4. The URL guard validates scheme, host, DNS results and destination IPs.
5. The executor sends the outbound request with strict connection, response and redirect policies.
6. The backend captures a bounded response representation and timing metadata.
7. The backend returns a structured result and stores only permitted history metadata.

Do not treat a URL string check as sufficient SSRF protection. Validate every resolved address and every redirect destination, and protect against DNS rebinding. Block loopback, private, link-local, multicast, reserved and cloud metadata destinations for the initial public-facing implementation. Restrict schemes to HTTP and HTTPS.

## 6. Security boundaries

- Enforce user identity and resource ownership in backend services, not only in the UI.
- Check workspace membership and role for every shared-resource operation.
- Hash passwords with BCrypt or an equivalent adaptive password hash.
- Keep signing and encryption keys outside source control.
- Encrypt stored API credentials and secret environment values with authenticated encryption.
- Never log authorization headers, tokens, passwords, secret variable values or raw sensitive request bodies.
- Apply request/response size limits, execution timeouts, rate limits and concurrency limits.
- Revalidate redirect targets and resolved IP addresses.
- Use parameterised persistence through Spring Data JPA.
- Configure CORS for known frontend origins; do not use wildcard origins with credentials.

## 7. Data and consistency

MySQL is the source of truth for accounts, workspace membership, collections, request definitions and environment metadata. Use transactions for multi-entity changes. Add optimistic locking to shared editable resources when concurrent editing is introduced. Store execution history with a retention policy and avoid storing response bodies by default.

## 8. Configuration and environments

Use Spring profiles such as `local`, `test` and `prod`. Read database credentials, JWT signing keys and encryption keys from environment variables or a secrets manager. Never commit real credentials. Frontend configuration should expose only non-secret public settings such as the API base URL.

## 9. Observability and error handling

Return a consistent error DTO with timestamp, status, error code, safe message and request path. Use correlation IDs for tracing. Logs should capture operational metadata without secrets. Distinguish upstream API failures from DevCollab validation, authentication and infrastructure errors.

## 10. Deployment evolution

Local development: frontend dev server + Spring Boot + MySQL (Docker Compose may provide MySQL). Production: static frontend hosting or a web server, Spring Boot service, managed MySQL, HTTPS and centrally managed secrets. Dockerise after local workflows and configuration are stable.
