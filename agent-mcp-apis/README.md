# agent-mcp-apis

POC app that exposes:

- A Koa REST API for user CRUD
- An MCP stdio server that wraps those REST APIs as tools

## Supported API endpoints

- `POST /users`
- `GET /users/:id`
- `GET /users`
- `PUT /users/:id`
- `DELETE /users/:id`

## Supported MCP tools

- `create_user`
- `get_user`
- `list_users`
- `update_user`
- `delete_user`

## Run

```bash
npm install
npm run start
```

In another terminal, start the MCP server:

```bash
npm run mcp
```

## Environment variables

- `PORT` - API port, default `3000`
- `API_BASE_URL` - Base URL used by the MCP server, default `http://127.0.0.1:3000`

## Notes

- Persistence is file-backed through `data/users.json`
- Email uniqueness is enforced in the backend
- Authentication, pagination, sorting, filtering, RBAC, bulk actions, and file upload are intentionally out of scope
