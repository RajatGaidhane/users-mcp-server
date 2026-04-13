import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { config } from "./config.js";

async function apiRequest(path, options = {}) {
  const response = await fetch(`${config.apiBaseUrl}${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data?.message || "API request failed";
    const errorCode = data?.errorCode || "INTERNAL_SERVER_ERROR";
    throw new Error(`${errorCode}: ${message}`);
  }

  return data;
}

function toolResult(payload) {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(payload, null, 2)
      }
    ]
  };
}

const server = new McpServer({
  name: "user-management-mcp",
  version: "1.0.0"
});

server.tool(
  "create_user",
  "Create a user through the REST API",
  {
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string().optional(),
    role: z.string().optional(),
    status: z.enum(["active", "inactive"]).optional()
  },
  async (input) => {
    const result = await apiRequest("/users", {
      method: "POST",
      body: JSON.stringify(input)
    });

    return toolResult(result);
  }
);

server.tool(
  "get_user",
  "Get a user by ID through the REST API",
  {
    userId: z.string().min(1)
  },
  async ({ userId }) => {
    const result = await apiRequest(`/users/${userId}`);
    return toolResult(result);
  }
);

server.tool(
  "list_users",
  "List all users through the REST API",
  {},
  async () => {
    const result = await apiRequest("/users");
    return toolResult(result);
  }
);

server.tool(
  "update_user",
  "Update a user through the REST API",
  {
    userId: z.string().min(1),
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    role: z.string().min(1).optional(),
    status: z.enum(["active", "inactive"]).optional()
  },
  async ({ userId, ...updates }) => {
    const result = await apiRequest(`/users/${userId}`, {
      method: "PUT",
      body: JSON.stringify(updates)
    });

    return toolResult(result);
  }
);

server.tool(
  "delete_user",
  "Delete a user through the REST API",
  {
    userId: z.string().min(1)
  },
  async ({ userId }) => {
    const result = await apiRequest(`/users/${userId}`, {
      method: "DELETE"
    });

    return toolResult(result);
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
