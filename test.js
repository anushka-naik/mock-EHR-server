#!/usr/bin/env node

// Test the HTTP MCP server

const BASE_URL = process.env.TEST_URL || "http://localhost:3000";

async function sendMCP(method, params = {}) {
  const res = await fetch(`${BASE_URL}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Math.floor(Math.random() * 10000),
      method,
      params
    })
  });
  return res.json();
}

async function runTests() {
  console.log("Testing Mock EHR HTTP Server...\n");

  // Health check
  console.log("1. Health check (GET /)...");
  const health = await fetch(BASE_URL);
  const healthData = await health.json();
  if (healthData.status !== "ok") {
    throw new Error(`Health check failed: ${JSON.stringify(healthData)}`);
  }
  console.log("   ✓ OK\n");

  // Initialize
  console.log("2. Initialize...");
  const init = await sendMCP("initialize", {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: { name: "test-client", version: "1.0.0" }
  });
  if (init.error) throw new Error(init.error.message);
  if (init.result?.serverInfo?.name !== "mock-ehr-server") {
    throw new Error(`Unexpected init: ${JSON.stringify(init)}`);
  }
  console.log("   ✓ OK\n");

  // Tools list
  console.log("3. tools/list...");
  const tools = await sendMCP("tools/list");
  if (tools.error) throw new Error(tools.error.message);
  const toolCount = tools.result?.tools?.length ?? 0;
  if (toolCount < 1) throw new Error("No tools returned");
  console.log(`   ✓ OK (${toolCount} tools)\n`);

  // tools/call get_patients
  console.log("4. tools/call (get_patients)...");
  const patients = await sendMCP("tools/call", {
    name: "get_patients",
    arguments: {}
  });
  if (patients.error) throw new Error(patients.error.message);
  const patientList = JSON.parse(patients.result?.content?.[0]?.text || "[]");
  if (!Array.isArray(patientList)) throw new Error("Expected array of patients");
  console.log(`   ✓ OK (${patientList.length} patients)\n`);

  // Prompts list
  console.log("5. prompts/list...");
  const prompts = await sendMCP("prompts/list");
  if (prompts.error) throw new Error(prompts.error.message);
  const promptCount = prompts.result?.prompts?.length ?? 0;
  if (promptCount < 1) throw new Error("No prompts returned");
  console.log(`   ✓ OK (${promptCount} prompts)\n`);

  // prompts/get patient_summary
  console.log("6. prompts/get (patient_summary)...");
  const summary = await sendMCP("prompts/get", {
    name: "patient_summary",
    arguments: { patientId: "P001" }
  });
  if (summary.error) throw new Error(summary.error.message);
  if (!summary.result?.messages?.[0]) throw new Error("No summary message");
  console.log("   ✓ OK\n");

  console.log("All tests passed!\n");
}

async function main() {
  try {
    await runTests();
    process.exit(0);
  } catch (err) {
    console.error("Test failed:", err.message);
    process.exit(1);
  }
}

main();
