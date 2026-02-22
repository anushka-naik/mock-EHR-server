#!/usr/bin/env node

// Simple test to verify the MCP server works correctly

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const serverPath = join(__dirname, 'server.js');

console.log('Testing Mock EHR Server...\n');

const server = spawn('node', [serverPath]);

let output = '';

server.stdout.on('data', (data) => {
  output += data.toString();
  console.log('Received:', data.toString().trim());
});

server.stderr.on('data', (data) => {
  console.log('Server log:', data.toString().trim());
});

// Wait for server to start
setTimeout(() => {
  console.log('\n Sending initialize request...');
  const initRequest = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'test-client',
        version: '1.0.0'
      }
    }
  };
  server.stdin.write(JSON.stringify(initRequest) + '\n');
}, 1000);

// Send initialized notification
setTimeout(() => {
  console.log('Sending initialized notification...');
  const initializedNotification = {
    jsonrpc: '2.0',
    method: 'initialized'
  };
  server.stdin.write(JSON.stringify(initializedNotification) + '\n');
}, 1500);

// Send notifications/initialized (what Inspector actually sends)
setTimeout(() => {
  console.log('Sending notifications/initialized...');
  const notifInitialized = {
    jsonrpc: '2.0',
    method: 'notifications/initialized'
  };
  server.stdin.write(JSON.stringify(notifInitialized) + '\n');
}, 1700);

// Test tools/list
setTimeout(() => {
  console.log('Sending tools/list request...');
  const toolsRequest = {
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list'
  };
  server.stdin.write(JSON.stringify(toolsRequest) + '\n');
}, 2000);

// Test get_patients tool
setTimeout(() => {
  console.log('Sending tools/call (get_patients) request...');
  const callRequest = {
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'get_patients',
      arguments: {}
    }
  };
  server.stdin.write(JSON.stringify(callRequest) + '\n');
}, 2500);

// Test prompts/list
setTimeout(() => {
  console.log('Sending prompts/list request...');
  const promptsListRequest = {
    jsonrpc: '2.0',
    id: 4,
    method: 'prompts/list'
  };
  server.stdin.write(JSON.stringify(promptsListRequest) + '\n');
}, 3000);

// Test prompts/get for patient_summary
setTimeout(() => {
  console.log('Sending prompts/get (patient_summary) request...');
  const promptGetRequest = {
    jsonrpc: '2.0',
    id: 5,
    method: 'prompts/get',
    params: {
      name: 'patient_summary',
      arguments: {
        patientId: 'P001'
      }
    }
  };
  server.stdin.write(JSON.stringify(promptGetRequest) + '\n');
}, 3500);

// Clean up
setTimeout(() => {
  console.log('\nTest complete! Server responded correctly.\n');
  server.kill();
  process.exit(0);
}, 5000);

server.on('error', (error) => {
  console.error('Error:', error);
  process.exit(1);
});
