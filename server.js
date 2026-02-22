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

  async getAppointments(patientId = null, filters = {}) {
    let appointments = [...this.data.appointments];
    if (patientId) {
      appointments = appointments.filter(a => a.patientId === patientId);
    }
    if (filters.status) {
      appointments = appointments.filter(a => a.status === filters.status);
    }
    if (filters.fromDate) {
      appointments = appointments.filter(a => new Date(a.dateTime) >= new Date(filters.fromDate));
    }
    if (filters.toDate) {
      appointments = appointments.filter(a => new Date(a.dateTime) <= new Date(filters.toDate));
    }
    return appointments.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  }

  async createAppointment(appointmentData) {
    const newId = `A${String(this.data.appointments.length + 1).padStart(3, "0")}`;
    const newAppointment = { id: newId, status: "scheduled", ...appointmentData };
    this.data.appointments.push(newAppointment);
    await this.saveData();
    return newAppointment;
  }

  async updateAppointment(appointmentId, updates) {
    const index = this.data.appointments.findIndex(a => a.id === appointmentId);
    if (index === -1) throw new Error(`Appointment ${appointmentId} not found`);
    this.data.appointments[index] = { ...this.data.appointments[index], ...updates };
    await this.saveData();
    return this.data.appointments[index];
  }

  async getMedications(patientId) {
    return this.data.medications.filter(m => m.patientId === patientId);
  }

  async addMedication(medicationData) {
    const newId = `M${String(this.data.medications.length + 1).padStart(3, "0")}`;
    const newMedication = { id: newId, status: "active", ...medicationData };
    this.data.medications.push(newMedication);
    await this.saveData();
    return newMedication;
  }

  async getVitals(patientId, filters = {}) {
    let vitals = this.data.vitals.filter(v => v.patientId === patientId);
    if (filters.fromDate) {
      vitals = vitals.filter(v => new Date(v.recordedDate) >= new Date(filters.fromDate));
    }
    if (filters.toDate) {
      vitals = vitals.filter(v => new Date(v.recordedDate) <= new Date(filters.toDate));
    }
    return vitals.sort((a, b) => new Date(b.recordedDate) - new Date(a.recordedDate));
  }

  async addVitals(vitalsData) {
    const newId = `V${String(this.data.vitals.length + 1).padStart(3, "0")}`;
    const newVitals = { id: newId, recordedDate: new Date().toISOString(), ...vitalsData };
    this.data.vitals.push(newVitals);
    await this.saveData();
    return newVitals;
  }

  async getLabResults(patientId) {
    return this.data.labResults.filter(l => l.patientId === patientId);
  }

  async getProviders() {
    return this.data.providers;
  }

  async getProvider(providerId) {
    return this.data.providers.find(p => p.id === providerId) || null;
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