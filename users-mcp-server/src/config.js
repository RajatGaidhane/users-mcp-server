import "dotenv/config";

export const config = {
  apiBaseUrl: process.env.API_BASE_URL || "http://127.0.0.1:3000",
  mcpHost: process.env.MCP_HOST || "127.0.0.1",
  mcpPort: Number(process.env.MCP_PORT || 4000),
  mcpPath: process.env.MCP_PATH || "/mcp"
};
