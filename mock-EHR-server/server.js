#!/usr/bin/env node

import express from "express";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { getToolsList, handleToolCall } from "./utils/tools.js";
import { getPromptsList, handlePromptGet } from "./utils/prompts.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

class MockEHRServer {
  constructor() {
    this.data = null;
    this.dataPath = path.join(__dirname, "mock-data.json");
  }

  async loadData() {
    try {
      const content = await fs.readFile(this.dataPath, "utf-8");
      this.data = JSON.parse(content);
    } catch (error) {
      console.error("Error loading mock data:", error.message);
      this.data = {
        patients: [],
        appointments: [],
        medications: [],
        vitals: [],
        providers: [],
        labResults: []
      };
    }
  }

  async saveData() {
    await fs.writeFile(
      this.dataPath,
      JSON.stringify(this.data, null, 2),
      "utf-8"
    );
  }

  async getPatients(filters = {}) {
    let patients = [...this.data.patients];
    if (filters.lastName) {
      patients = patients.filter(p =>
        p.lastName.toLowerCase().includes(filters.lastName.toLowerCase())
      );
    }
    if (filters.mrn) {
      patients = patients.filter(p => p.mrn === filters.mrn);
    }
    return patients;
  }

  async getPatient(id) {
    return this.data.patients.find(p => p.id === id) || null;
  }
}

async function handleMCPRequest(server, request) {
  const { method, params } = request;

  switch (method) {
    case "initialize":
      return {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {}, prompts: {}, resources: {} },
        serverInfo: { name: "mock-ehr-server", version: "1.0.0" }
      };

    case "prompts/list":
      return getPromptsList();

    case "prompts/get":
      return await handlePromptGet(
        server,
        params.name,
        params.arguments
      );

    case "tools/list":
      return getToolsList();

    case "tools/call":
      return await handleToolCall(
        server,
        params.name,
        params.arguments
      );

    default:
      throw new Error(`Unknown method: ${method}`);
  }
}

async function start() {
  const server = new MockEHRServer();
  await server.loadData();

  console.log("Mock EHR MCP Server started");

  // Health check
  app.get("/", (req, res) => {
    res.json({ status: "ok" });
  });

  // MCP endpoint
  app.post("/mcp", async (req, res) => {
    try {
      const request = req.body;
      const result = await handleMCPRequest(server, request);

      res.json({
        jsonrpc: "2.0",
        id: request.id ?? null,
        result
      });
    } catch (error) {
      res.status(500).json({
        jsonrpc: "2.0",
        id: req.body?.id ?? null,
        error: {
          code: -32603,
          message: error.message
        }
      });
    }
  });

  const PORT = process.env.PORT || 3000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});