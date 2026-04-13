# gradio_app.py

import json
import uuid
import requests
import gradio as gr
from openai import OpenAI

OPENAI_MODEL = "gpt-4.1-mini"
MCP_URL = "http://127.0.0.1:4000/mcp"

client = OpenAI()

mcp_session = requests.Session()
mcp_session.headers.update({
    "Accept": "application/json, text/event-stream",
    "Content-Type": "application/json",
})

SYSTEM_PROMPT = """
You are a helpful user-management assistant.

You can help users create, fetch, list, update, and delete users.
When a tool is needed, call the correct tool.
Be concise and clear.
When returning results, summarize them in a human-friendly way.
"""

TOOLS = [
    {
        "type": "function",
        "name": "create_user",
        "description": "Create a new user",
        "parameters": {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "email": {"type": "string"},
                "phone": {"type": "string"},
                "role": {"type": "string"},
                "status": {"type": "string", "enum": ["active", "inactive"]},
            },
            "required": ["name", "email"],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "get_user",
        "description": "Get a user by userId",
        "parameters": {
            "type": "object",
            "properties": {
                "userId": {"type": "string"},
            },
            "required": ["userId"],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "list_users",
        "description": "List all users",
        "parameters": {
            "type": "object",
            "properties": {},
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "update_user",
        "description": "Update an existing user",
        "parameters": {
            "type": "object",
            "properties": {
                "userId": {"type": "string"},
                "name": {"type": "string"},
                "email": {"type": "string"},
                "phone": {"type": "string"},
                "role": {"type": "string"},
                "status": {"type": "string", "enum": ["active", "inactive"]},
            },
            "required": ["userId"],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "delete_user",
        "description": "Delete a user by userId",
        "parameters": {
            "type": "object",
            "properties": {
                "userId": {"type": "string"},
            },
            "required": ["userId"],
            "additionalProperties": False,
        },
    },
]


def _parse_sse(text: str):
    lines = text.strip().splitlines()
    data_lines = []

    for line in lines:
        if line.startswith("data:"):
            data_lines.append(line[len("data:"):].strip())

    if not data_lines:
        return None

    return json.loads("\n".join(data_lines))


def mcp_call(method, params=None, request_id=None):
    payload = {
        "jsonrpc": "2.0",
        "id": request_id or str(uuid.uuid4()),
        "method": method,
        "params": params or {},
    }

    response = mcp_session.post(MCP_URL, json=payload, timeout=60)
    response.raise_for_status()

    if not response.text.strip():
        return None

    content_type = response.headers.get("content-type", "")

    if "application/json" in content_type:
        data = response.json()
    elif "text/event-stream" in content_type:
        data = _parse_sse(response.text)
    else:
        raise RuntimeError(f"Unsupported response content type: {content_type}\n{response.text}")

    if not data:
        return None

    if "error" in data:
        raise RuntimeError(str(data["error"]))

    return data.get("result")


def mcp_initialize():
    mcp_call(
        "initialize",
        {
            "protocolVersion": "2025-03-26",
            "capabilities": {},
            "clientInfo": {
                "name": "gradio-client",
                "version": "1.0.0",
            },
        },
    )


def call_mcp_tool(tool_name, arguments):
    result = mcp_call(
        "tools/call",
        {
            "name": tool_name,
            "arguments": arguments or {},
        },
    )

    if not result:
        return {"success": False, "message": "Empty tool result"}

    content = result.get("content", [])
    if not content:
        return result

    text = content[0].get("text", "")
    if not text:
        return result

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return {"raw": text}


def build_input_messages(history, user_message):
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    for item in history:
        role = item.get("role")
        content = item.get("content")
        if role in {"user", "assistant"} and content:
            messages.append({"role": role, "content": content})

    messages.append({"role": "user", "content": user_message})
    return messages


def chatbot_response(message, history):
    history = history or []

    messages = build_input_messages(history, message)

    response = client.responses.create(
        model=OPENAI_MODEL,
        input=messages,
        tools=TOOLS,
    )

    while True:
        tool_calls = [item for item in response.output if item.type == "function_call"]

        if not tool_calls:
            final_text = response.output_text or "No response generated."
            history = history + [
                {"role": "user", "content": message},
                {"role": "assistant", "content": final_text},
            ]
            return history, history

        tool_outputs = []

        for tool_call in tool_calls:
            tool_name = tool_call.name
            tool_args = json.loads(tool_call.arguments or "{}")

            try:
                tool_result = call_mcp_tool(tool_name, tool_args)
            except Exception as exc:
                tool_result = {
                    "success": False,
                    "message": str(exc),
                    "errorCode": "MCP_TOOL_ERROR",
                }

            tool_outputs.append({
                "type": "function_call_output",
                "call_id": tool_call.call_id,
                "output": json.dumps(tool_result),
            })

        response = client.responses.create(
            model=OPENAI_MODEL,
            previous_response_id=response.id,
            input=tool_outputs,
            tools=TOOLS,
        )


with gr.Blocks(title="Users MCP Chatbot") as demo:
    gr.Markdown("# Users MCP Chatbot")
    gr.Markdown("Chat with `gpt-4.1-mini` and manage users through your MCP server.")

    chatbot = gr.Chatbot(height=500)
    msg = gr.Textbox(
        label="Message",
        placeholder="Try: Create a user named Rajat with email rajat@example.com",
    )
    clear = gr.Button("Clear")

    state = gr.State([])

    msg.submit(chatbot_response, inputs=[msg, state], outputs=[chatbot, state]).then(
        lambda: "",
        outputs=[msg],
    )

    clear.click(lambda: ([], []), outputs=[chatbot, state])

if __name__ == "__main__":
    mcp_initialize()
    demo.launch(server_name="127.0.0.1", server_port=7860)
