# users-mcp-server

Standalone Streamable HTTP MCP server that wraps the user CRUD APIs exposed by the Koa app.

## Tools

- `create_user`
- `get_user`
- `list_users`
- `update_user`
- `delete_user`

## Setup

```bash
npm install
cp .env.example .env
```

Update `API_BASE_URL` if your Koa API is running on a different port or host.
You can also change `MCP_HOST`, `MCP_PORT`, and `MCP_PATH` for the MCP server itself.

## Run

```bash
npm run start
```

This server expects the user API to already be running.

When started, the MCP endpoint will be available at:

```text
http://127.0.0.1:4000/mcp
```
