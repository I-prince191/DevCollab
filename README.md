# DevCollab

**A collaborative API development and testing platform.**

DevCollab is a Postman-inspired platform for creating, executing, organising, documenting, and sharing HTTP API requests. It is designed for both individual developers and development teams.

> **Project status:** Planning / early development. The features and architecture below describe the intended product; they should not be interpreted as already implemented.

## Vision

Bring API development workflows into one workspace. Developers should be able to build and test requests, save them in reusable collections, switch between environments, inspect responses, and collaborate with teammates.

## Planned features

### API client
- Build and execute HTTP requests: GET, POST, PUT, PATCH, DELETE, HEAD, and OPTIONS.
- Configure query parameters, headers, request bodies, and authentication.
- Inspect response status, headers, body, response time, and response size.
- Handle JSON, text, and other response types.

### Collections and request management
- Save requests in collections and folders.
- Organise, edit, duplicate, and reuse requests.
- Keep a history of request executions.

### Environments
- Create environments such as Local, Development, Staging, and Production.
- Define variables and use them in request URLs and values (for example, `{{base_url}}`).
- Support protected environment secrets.

### Authentication
- User registration and login.
- JWT-based application authentication.
- API request authentication using Bearer Token, Basic Auth, and API keys.

### Collaboration
- Create personal and shared workspaces.
- Invite members and assign Owner, Admin, Editor, or Viewer roles.
- Share collections and requests.
- Add comments and view workspace activity.

### Documentation and interoperability
- Add descriptions and examples to requests.
- Generate shareable API documentation.
- Plan support for Postman collection and OpenAPI import/export.

## Technology stack

| Area | Planned technology |
|---|---|
| Frontend | React + Vite |
| Language | JavaScript |
| Styling | Tailwind CSS |
| Backend | Java 21 + Spring Boot |
| Security | Spring Security + JWT |
| Database | MySQL |
| Persistence | Spring Data JPA + Hibernate |
| HTTP execution | Java HTTP Client |
| API documentation | Springdoc OpenAPI |
| Build | Maven |
| Deployment | Docker; AWS deployment planned |

## Architecture

DevCollab will start as a **modular monolith** with a separately developed frontend and backend. The frontend communicates with the backend through versioned REST APIs.

```mermaid
flowchart TD
    A[React + Vite frontend] <-->|REST / JSON| B[Spring Boot backend]
    B --> C[Authentication and users]
    B --> D[Workspaces and collections]
    B --> E[Request execution service]
    B --> F[Environments and history]
    B <--> G[(MySQL)]
    E --> H[External HTTP APIs]
```

The backend will execute outbound API requests. The browser will not directly execute user-configured requests.

### Security considerations

The request execution service is a security-sensitive component. Before it is exposed to users, it must include:
- URL and scheme validation.
- Blocking of loopback, private, link-local, and cloud metadata destinations.
- DNS resolution and resolved-IP validation to mitigate DNS rebinding.
- Redirect destination revalidation.
- Connection and response timeouts.
- Request and response size limits.
- Rate limiting and safe error handling.
- Redaction of tokens, passwords, and other secrets from logs.

Workspace membership and resource ownership must be checked on the backend for every protected operation. Secrets should be encrypted at rest using keys kept outside the database.

## Planned backend modules

- `auth` — registration, login, tokens, and security.
- `user` — user profile and account management.
- `workspace` — workspaces, invitations, membership, and roles.
- `collection` — collections, folders, and saved requests.
- `request` — request configuration and secure HTTP execution.
- `environment` — environments and variable resolution.
- `history` — request execution metadata.
- `collaboration` — comments and activity.
- `common` — shared DTOs, exceptions, validation, and configuration.

## Development roadmap

| Milestone | Scope |
|---|---|
| M1 — Foundation | Repository structure, React and Spring Boot setup, MySQL connection, initial dark UI |
| M2 — API client | Request builder, backend execution engine, response viewer, execution security |
| M3 — Collections | Collection and folder management, save and reopen requests |
| M4 — Authentication and environments | User authentication, JWT, environment variables, secret protection |
| M5 — Collaboration | Workspaces, invitations, roles, shared collections, comments, activity |
| M6 — Advanced capabilities | Request history, OpenAPI and Postman import/export, documentation, API assertions |
| M7 — Quality and release | Automated tests, Docker, deployment, security review, and documentation |

## Initial project structure

The intended repository layout is:

```text
DevCollab/
├── frontend/
├── backend/
├── docs/
│   ├── PRD.md
│   ├── architecture.md
│   ├── database-design.md
│   └── api-contracts.md
├── docker-compose.yml
└── README.md
```

This structure will be introduced as the application is scaffolded.

## Quality goals

- Maintain clear boundaries between frontend, controllers, services, and persistence.
- Use DTOs rather than exposing database entities directly.
- Validate input and return consistent API errors.
- Test core business logic, request execution, access control, and security boundaries.
- Keep configuration and secrets out of source control.
- Document setup, architecture, and important design decisions as the project evolves.

## Project scope

The first release prioritises a dependable API client, saved collections, and environment support. Authentication and team collaboration will be layered onto that foundation. Advanced features will be added incrementally rather than attempting to reproduce every capability of established API platforms at once.

---

**DevCollab — Build, test, organise, and collaborate on APIs.**
