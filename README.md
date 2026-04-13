# MCP Playground

End-to-end POC for user management with:

- A Koa REST API
- An MCP server that wraps the API as tools
- A Gradio chatbot UI powered by `gpt-4.1-mini`

## Project structure

- `agent-mcp-apis/` - Koa CRUD API with file-backed persistence
- `users-mcp-server/` - Streamable HTTP MCP server for the user tools
- `gradio_app.py` - Gradio chatbot that calls OpenAI and uses the MCP-backed tools

## Prerequisites

- Node.js 18+
- Python 3.11+ or newer
- An OpenAI API key

## 1. Set the OpenAI API key

Export your key in the terminal before running the Gradio app:

```bash
export OPENAI_API_KEY="your_openai_api_key"
```

If you are using a local `.env` file for your own machine, keep it private and do not commit it.

## 2. Set up Python dependencies

From the repo root:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install gradio openai requests
```

## 3. Set up the Koa API

In a separate terminal:

```bash
cd agent-mcp-apis
npm install
npm run start
```

The API starts at:

```text
http://127.0.0.1:3000
```

## 4. Set up the MCP server

In another terminal:

```bash
cd users-mcp-server
npm install
cp .env.example .env
npm run start
```

Default MCP server settings:

```text
API_BASE_URL=http://127.0.0.1:3000
MCP_HOST=127.0.0.1
MCP_PORT=4000
MCP_PATH=/mcp
```

The MCP endpoint will be:

```text
http://127.0.0.1:4000/mcp
```

## 5. Run the Gradio chatbot

Back in the repo root, with the virtual environment active:

```bash
python gradio_app.py
```

The Gradio UI will start at:

```text
http://127.0.0.1:7860
```

## Run order summary

Start the services in this order:

1. `agent-mcp-apis`
2. `users-mcp-server`
3. `gradio_app.py`

## Example prompts

- `List all users`
- `Create a user named Rajat Gaidhane with email rajat@example.com`
- `Get user with id <userId>`
- `Update user <userId> and set role to manager`
- `Delete user <userId>`

## Demo Screenshot
<img width="1381" height="703" alt="users-mcp-server" src="https://github.com/user-attachments/assets/14658b13-8b08-44a7-8d8e-920e01c5f489" />

## Notes

- The Gradio app uses `gpt-4.1-mini`
- The chatbot calls function tools in Python, and those tools call the local MCP server
- The MCP server then calls the Koa API, which persists data in `agent-mcp-apis/data/users.json`
- Keep `.env` files and API keys out of Git
