// Tool definitions and handlers for the Mock EHR Server

export function getToolsList() {
  return {
    tools: [
      {
        name: 'get_patients',
        description: 'Search and retrieve patient records. Can filter by lastName or MRN.',
        inputSchema: {
          type: 'object',
          properties: {
            lastName: { type: 'string', description: 'Filter by patient last name' },
            mrn: { type: 'string', description: 'Filter by medical record number' }
          }
        }
      },
      {
        name: 'get_patient',
        description: 'Get detailed information for a specific patient by ID',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string', description: 'Patient ID', required: true }
          },
          required: ['patientId']
        }
      },
      {
        name: 'get_appointments',
        description: 'Retrieve appointments. Can filter by patient, status, and date range.',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string', description: 'Filter by patient ID' },
            status: { type: 'string', description: 'Filter by status (scheduled, completed, cancelled)' },
            fromDate: { type: 'string', description: 'Start date (ISO 8601)' },
            toDate: { type: 'string', description: 'End date (ISO 8601)' }
          }
        }
      },
      {
        name: 'create_appointment',
        description: 'Create a new appointment',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string', required: true },
            providerId: { type: 'string', required: true },
            dateTime: { type: 'string', description: 'ISO 8601 datetime', required: true },
            duration: { type: 'number', description: 'Duration in minutes', required: true },
            type: { type: 'string', required: true },
            reason: { type: 'string' },
            notes: { type: 'string' }
          },
          required: ['patientId', 'providerId', 'dateTime', 'duration', 'type']
        }
      },
      {
        name: 'update_appointment',
        description: 'Update an existing appointment',
        inputSchema: {
          type: 'object',
          properties: {
            appointmentId: { type: 'string', required: true },
            updates: { 
              type: 'object',
              description: 'Fields to update (status, dateTime, notes, etc.)'
            }
          },
          required: ['appointmentId', 'updates']
        }
      },
      {
        name: 'get_medications',
        description: 'Get medications for a patient',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string', required: true }
          },
          required: ['patientId']
        }
      },
      {
        name: 'add_medication',
        description: 'Add a new medication for a patient',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string', required: true },
            name: { type: 'string', required: true },
            dosage: { type: 'string', required: true },
            frequency: { type: 'string', required: true },
            prescribedBy: { type: 'string', required: true },
            prescribedDate: { type: 'string' },
            refillsRemaining: { type: 'number' }
          },
          required: ['patientId', 'name', 'dosage', 'frequency', 'prescribedBy']
        }
      },
      {
        name: 'get_vitals',
        description: 'Get vital signs for a patient',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string', required: true },
            fromDate: { type: 'string', description: 'Start date (ISO 8601)' },
            toDate: { type: 'string', description: 'End date (ISO 8601)' }
          },
          required: ['patientId']
        }
      },
      {
        name: 'add_vitals',
        description: 'Record new vital signs for a patient',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string', required: true },
            bloodPressure: { 
              type: 'object',
              properties: {
                systolic: { type: 'number' },
                diastolic: { type: 'number' }
              }
            },
            heartRate: { type: 'number' },
            temperature: { type: 'number' },
            weight: { type: 'number' },
            height: { type: 'number' },
            recordedBy: { type: 'string' }
          },
          required: ['patientId']
        }
      },
      {
        name: 'get_lab_results',
        description: 'Get laboratory results for a patient',
        inputSchema: {
          type: 'object',
          properties: {
            patientId: { type: 'string', required: true }
          },
          required: ['patientId']
        }
      },
      {
        name: 'get_providers',
        description: 'Get list of all healthcare providers',
        inputSchema: {
          type: 'object',
          properties: {}
        }
      },
      {
        name: 'get_provider',
        description: 'Get detailed information for a specific provider',
        inputSchema: {
          type: 'object',
          properties: {
            providerId: { type: 'string', required: true }
          },
          required: ['providerId']
        }
      }
    ]
  };
}

export async function handleToolCall(server, name, args) {
  let result;

  try {
    switch (name) {
      case 'get_patients':
        result = await server.getPatients(args || {});
        break;
      case 'get_patient':
        result = await server.getPatient(args.patientId);
        break;
      case 'get_appointments':
        result = await server.getAppointments(args?.patientId, args || {});
        break;
      case 'create_appointment':
        result = await server.createAppointment(args);
        break;
      case 'update_appointment':
        result = await server.updateAppointment(args.appointmentId, args.updates);
        break;
      case 'get_medications':
        result = await server.getMedications(args.patientId);
        break;
      case 'add_medication':
        result = await server.addMedication(args);
        break;
      case 'get_vitals':
        result = await server.getVitals(args.patientId, args || {});
        break;
      case 'add_vitals':
        result = await server.addVitals(args);
        break;
      case 'get_lab_results':
        result = await server.getLabResults(args.patientId);
        break;
      case 'get_providers':
        result = await server.getProviders();
        break;
      case 'get_provider':
        result = await server.getProvider(args.providerId);
        break;
      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`
        }
      ],
      isError: true
    };
  }
}
