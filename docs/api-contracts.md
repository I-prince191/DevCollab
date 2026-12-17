# DevCollab — REST API Contracts

## 1. Conventions

- Base path: `/api/v1`.
- Content type: `application/json` unless an endpoint explicitly supports another type.
- Authentication: `Authorization: Bearer <access-token>` for protected routes.
- IDs: numeric identifiers in the initial implementation.
- Use DTOs; never serialise JPA entities directly.
- Validate request bodies and enforce ownership/workspace permissions on every resource access.
- Paginate list endpoints using `page` and `size`.
- Use UTC ISO-8601 timestamps.

## 2. Standard error response

```json
{
  "timestamp": "2026-12-17T10:00:00Z",
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "The request configuration is invalid",
  "path": "/api/v1/requests/execute",
  "fieldErrors": []
}
```

Do not return stack traces, internal network details, secrets or upstream credentials to clients.

## 3. Authentication and users

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /auth/register | Public | Create account |
| POST | /auth/login | Public | Authenticate |
| POST | /auth/refresh | Refresh credential | Issue new access token |
| POST | /auth/logout | Authenticated | Revoke refresh session |
| GET | /users/me | Authenticated | Current profile |
| PUT | /users/me | Authenticated | Update profile |

Register body:
```json
{ "name": "Developer", "email": "dev@example.com", "password": "long-example-password" }
```

Login body:
```json
{ "email": "dev@example.com", "password": "long-example-password" }
```

Token response:
```json
{ "accessToken": "<token>", "tokenType": "Bearer", "expiresIn": 900 }
```

Use an explicit refresh-token strategy (prefer secure, HttpOnly, SameSite cookies for browser clients). Logout must revoke the relevant refresh session. Do not store long-lived secrets in browser localStorage.

## 4. Workspaces and membership

| Method | Path | Description |
|---|---|---|
| POST | /workspaces | Create workspace |
| GET | /workspaces | List workspaces current user can access |
| GET | /workspaces/{workspaceId} | Get workspace |
| PATCH | /workspaces/{workspaceId} | Update workspace |
| DELETE | /workspaces/{workspaceId} | Delete workspace |
| GET | /workspaces/{workspaceId}/members | List members |
| POST | /workspaces/{workspaceId}/invitations | Invite member |
| PATCH | /workspaces/{workspaceId}/members/{userId} | Change role |
| DELETE | /workspaces/{workspaceId}/members/{userId} | Remove member |
 
Workspace create body:
```json
{ "name": "Payments API", "description": "Team API workspace" }
```

Roles: OWNER, ADMIN, EDITOR, VIEWER. Define a permission matrix in backend policy code. A Viewer cannot mutate resources; an Editor cannot administer members; only permitted roles can change roles or delete a workspace. Invitation acceptance should verify the intended recipient and expiry.

## 5. Collections, folders and requests

| Method | Path | Description |
|---|---|---|
| POST | /collections | Create collection |
| GET | /collections | List accessible collections |
| GET | /collections/{collectionId} | Get collection |
| PATCH | /collections/{collectionId} | Update collection |
| DELETE | /collections/{collectionId} | Delete collection |
| POST | /collections/{collectionId}/folders | Create folder |
| GET | /collections/{collectionId}/folders | List folders |
| PATCH | /folders/{folderId} | Update folder |
| DELETE | /folders/{folderId} | Delete folder |
| POST | /requests | Save request |
| GET | /requests/{requestId} | Get saved request |
| PATCH | /requests/{requestId} | Update saved request |
| DELETE | /requests/{requestId} | Delete saved request |

Collection create body:
```json
{ "name": "Users API", "description": "User service endpoints", "workspaceId": 42 }
```

Use either workspaceId or personal ownership, never both. The backend derives personal ownership from the authenticated user; clients must not be able to assign resources to another user.

Saved request body:
```json
{
  "collectionId": 10,
  "folderId": 12,
  "name": "List users",
  "method": "GET",
  "url": "{{base_url}}/api/users",
  "headers": [{ "key": "Accept", "value": "application/json", "enabled": true }],
  "queryParams": [{ "key": "page", "value": "1", "enabled": true }],
  "bodyType": "NONE",
  "body": null,
  "authType": "NONE"
}
```

For updates, consider ETag/If-Match or a version field to prevent silent overwrites.

## 6. Request execution

| Method | Path | Description |
|---|---|---|
| POST | /requests/execute | Execute an HTTP request through the backend |

Execution body:
```json
{
  "method": "GET",
  "url": "{{base_url}}/api/users",
  "headers": [{ "key": "Accept", "value": "application/json", "enabled": true }],
  "queryParams": [{ "key": "page", "value": "1", "enabled": true }],
  "bodyType": "NONE",
  "body": null,
  "auth": { "type": "NONE" },
  "environmentId": 5
}
```

Initial response shape:
```json
{
  "statusCode": 200,
  "statusText": "OK",
  "responseTimeMs": 145,
  "responseSizeBytes": 1024,
  "headers": { "content-type": "application/json" },
  "bodyType": "JSON",
  "body": { "users": [] },
  "executionStatus": "SUCCESS"
}
```

For non-JSON or binary upstream responses, return a safe representation and content type rather than assuming JSON. Define a maximum captured response size. Distinguish upstream HTTP responses (including 4xx/5xx) from DevCollab execution errors. Never echo secrets in the response.

Security requirements for this endpoint:
- Permit only HTTP and HTTPS.
- Resolve hostnames and reject loopback, private, link-local, multicast, reserved and metadata IP ranges.
- Defend against DNS rebinding and revalidate the actual destination at connection time.
- Revalidate each redirect target; cap redirect count or disable redirects initially.
- Apply connect/read/overall timeouts, body-size limits, concurrency controls and rate limits.
- Reject unsupported URL user-info and unsafe request options.
- Do not allow callers to override internal proxy or transport settings.
- Redact credentials from logs and history.
- Add automated SSRF regression tests before enabling arbitrary user-supplied URLs.

## 7. Environments and variables

| Method | Path | Description |
|---|---|---|
| POST | /environments | Create environment |
| GET | /environments | List accessible environments |
| GET | /environments/{environmentId} | Get environment metadata |
| PATCH | /environments/{environmentId} | Update environment |
| DELETE | /environments/{environmentId} | Delete environment |
| POST | /environments/{environmentId}/variables | Create variable |
| PATCH | /environments/{environmentId}/variables/{variableId} | Update variable |
| DELETE | /environments/{environmentId}/variables/{variableId} | Delete variable |

Variable create body:
```json
{ "key": "base_url", "value": "http://localhost:8080", "isSecret": false }
```

Secret values must be write-only after creation: list/get responses should indicate that a value is set and secret, but must not return the plaintext value. Variable resolution occurs server-side and must not leak resolved secrets in error messages or logs.

## 8. History, comments and activity

| Method | Path | Description |
|---|---|---|
| GET | /history | List current user's execution history |
| GET | /history/{historyId} | Get safe execution metadata |
| DELETE | /history/{historyId} | Delete history entry |
| DELETE | /history | Clear current user's history |
| GET | /requests/{requestId}/comments | List comments |
| POST | /requests/{requestId}/comments | Add comment |
| DELETE | /comments/{commentId} | Delete own comment or permitted moderation |
| GET | /workspaces/{workspaceId}/activity | List workspace activity |

History should not contain credentials or raw request/response payloads by default. Apply pagination and retention.

## 9. HTTP status conventions

- 200: successful read/update/execution response.
- 201: resource created.
- 204: successful deletion with no response body.
- 400: malformed or invalid input.
- 401: missing or invalid authentication.
- 403: authenticated but not permitted.
- 404: resource does not exist or is not visible to caller.
- 409: conflicting state or optimistic-lock conflict.
- 422: valid request shape that cannot be executed under product policy.
- 429: rate limit exceeded.
- 502/504: safe representation of upstream or execution gateway failure, where appropriate.

## 10. Versioning and compatibility
All application routes begin with `/api/v1`. Breaking contract changes require a deliberate versioning decision. Publish the contract through Springdoc OpenAPI and keep examples aligned with implementation tests.
