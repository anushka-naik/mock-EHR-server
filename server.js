#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { getToolsList, handleToolCall } from './utils/tools.js';
import { getPromptsList, handlePromptGet } from './utils/prompts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class MockEHRServer {
  constructor() {
    this.data = null;
    this.dataPath = path.join(__dirname, 'mock-data.json');
  }

  async loadData() {
    try {
      const content = await fs.readFile(this.dataPath, 'utf-8');
      this.data = JSON.parse(content);
    } catch (error) {
      console.error('Error loading mock data:', error.message);
      this.data = { patients: [], appointments: [], medications: [], vitals: [], providers: [], labResults: [] };
    }
  }

  async saveData() {
    try {
      await fs.writeFile(this.dataPath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error saving mock data:', error.message);
    }
  }

  // Tool implementations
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

  async getPatient(patientId) {
    return this.data.patients.find(p => p.id === patientId) || null;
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
    const newId = `A${String(this.data.appointments.length + 1).padStart(3, '0')}`;
    const newAppointment = {
      id: newId,
      status: 'scheduled',
      ...appointmentData
    };
    
    this.data.appointments.push(newAppointment);
    await this.saveData();
    
    return newAppointment;
  }

  async updateAppointment(appointmentId, updates) {
    const index = this.data.appointments.findIndex(a => a.id === appointmentId);
    
    if (index === -1) {
      throw new Error(`Appointment ${appointmentId} not found`);
    }
    
    this.data.appointments[index] = {
      ...this.data.appointments[index],
      ...updates
    };
    
    await this.saveData();
    return this.data.appointments[index];
  }

  async getMedications(patientId) {
    return this.data.medications.filter(m => m.patientId === patientId);
  }

  async addMedication(medicationData) {
    const newId = `M${String(this.data.medications.length + 1).padStart(3, '0')}`;
    const newMedication = {
      id: newId,
      status: 'active',
      ...medicationData
    };
    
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
    const newId = `V${String(this.data.vitals.length + 1).padStart(3, '0')}`;
    const newVitals = {
      id: newId,
      recordedDate: new Date().toISOString(),
      ...vitalsData
    };
    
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

// MCP Protocol Implementation
async function handleMCPRequest(server, request) {
  const { method, params } = request;

  switch (method) {
    case 'initialize':
      return {
        protocolVersion: '2024-11-05',
        capabilities: {
          tools: {},
          prompts: {},
          resources: {}
        },
        serverInfo: {
          name: 'mock-ehr-server',
          version: '1.0.0'
        }
      };

    case 'initialized':
    case 'notifications/initialized':
      // This is a notification, no response needed
      return null;

    case 'notifications/message':
      // Handle notification messages, no response needed
      return null;

    case 'prompts/list':
      return getPromptsList();

    case 'prompts/get':
      const { name: promptName, arguments: promptArgs } = params;
      return await handlePromptGet(server, promptName, promptArgs);

    case 'tools/list':
      return getToolsList();

    case 'tools/call':
      const { name, arguments: args } = params;
      return await handleToolCall(server, name, args);

    default:
      // Check if it's a notification (no response needed)
      if (method.startsWith('notifications/')) {
        console.error(`Received notification: ${method}`);
        return null;
      }
      throw new Error(`Unknown method: ${method}`);
  }
}

// Main server loop
async function main() {
  const server = new MockEHRServer();
  await server.loadData();

  console.error('Mock EHR MCP Server started');
  console.error(`Loaded ${server.data.patients.length} patients, ${server.data.appointments.length} appointments`);

  const rl = (await import('readline')).createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
  });

  rl.on('line', async (line) => {
    let requestId = null;
    let isNotification = false;
    
    try {
      const request = JSON.parse(line);
      requestId = request.id ?? null;
      isNotification = requestId === null || requestId === undefined;
      
      const response = await handleMCPRequest(server, request);
      
      // Only send a response if it's not a notification (notifications return null)
      if (response !== null && !isNotification) {
        console.log(JSON.stringify({ jsonrpc: '2.0', id: requestId, result: response }));
      }
    } catch (error) {
      console.error('Error processing request:', error.message);
      
      // Only send error responses for requests (not notifications)
      if (!isNotification) {
        const errorResponse = {
          jsonrpc: '2.0',
          id: requestId,
          error: {
            code: -32603,
            message: error.message || 'Internal error'
          }
        };
        
        console.log(JSON.stringify(errorResponse));
      }
    }
  });
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
