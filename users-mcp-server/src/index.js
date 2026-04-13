import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { z } from "zod";
import { apiRequest } from "./api-client.js";
import { config } from "./config.js";
import { toolResult } from "./tool-result.js";

function createServer() {
  const server = new McpServer({
    name: "users-mcp-server",
    version: "1.0.0"
  });

  server.tool(
    "create_user",
    "Create a user by calling POST /users",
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
    "Fetch a single user by calling GET /users/:id",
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
    "Fetch all users by calling GET /users",
    {},
    async () => {
      const result = await apiRequest("/users");
      return toolResult(result);
    }
  );

  server.tool(
    "update_user",
    "Update a user by calling PUT /users/:id",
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
    "Delete a user by calling DELETE /users/:id",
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

  return server;
}

const app = createMcpExpressApp({ host: config.mcpHost });

app.post(config.mcpPath, async (req, res) => {
  const server = createServer();

  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);

    res.on("close", () => {
      transport.close().catch(() => {});
      server.close().catch(() => {});
    });
  } catch (error) {
    console.error("Error handling MCP request:", error);

    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal server error"
        },
        id: null
      });
    }
  }
});

app.get(config.mcpPath, (_req, res) => {
  res.status(405).set("Allow", "POST").send("Method Not Allowed");
});

app.delete(config.mcpPath, (_req, res) => {
  res.status(405).set("Allow", "POST").send("Method Not Allowed");
});

app.listen(config.mcpPort, config.mcpHost, () => {
  console.log(`Users MCP server listening at http://${config.mcpHost}:${config.mcpPort}${config.mcpPath}`);
});
