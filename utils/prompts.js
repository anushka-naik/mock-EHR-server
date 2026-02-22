// Prompt definitions and handlers for the Mock EHR Server

export function getPromptsList() {
  return {
    prompts: [
      {
        name: 'patient_summary',
        description: 'Generate a comprehensive patient summary including demographics, medications, recent vitals, and appointments',
        arguments: [
          {
            name: 'patientId',
            description: 'The ID of the patient to summarize',
            required: true
          }
        ]
      },
      {
        name: 'appointment_briefing',
        description: 'Create a briefing for an upcoming appointment including patient history and reason for visit',
        arguments: [
          {
            name: 'appointmentId',
            description: 'The ID of the appointment',
            required: true
          }
        ]
      },
      {
        name: 'medication_review',
        description: 'Review all medications for a patient with dosages and prescribing information',
        arguments: [
          {
            name: 'patientId',
            description: 'The ID of the patient',
            required: true
          }
        ]
      }
    ]
  };
}

export async function handlePromptGet(server, promptName, promptArgs) {
  switch (promptName) {
    case 'patient_summary':
      const patientId = promptArgs?.patientId;
      if (!patientId) {
        throw new Error('patientId is required');
      }
      
      const patient = await server.getPatient(patientId);
      if (!patient) {
        throw new Error(`Patient ${patientId} not found`);
      }
      
      const medications = await server.getMedications(patientId);
      const vitals = await server.getVitals(patientId);
      const appointments = await server.getAppointments(patientId);
      const labResults = await server.getLabResults(patientId);
      
      return {
        description: `Summary for ${patient.firstName} ${patient.lastName}`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Please provide a comprehensive summary for this patient:

**Patient Information:**
- Name: ${patient.firstName} ${patient.lastName}
- DOB: ${patient.dateOfBirth}
- Gender: ${patient.gender}
- MRN: ${patient.mrn}
- Contact: ${patient.email}, ${patient.phone}
- Address: ${patient.address.street}, ${patient.address.city}, ${patient.address.state} ${patient.address.zip}

**Current Medications (${medications.length}):**
${medications.map(m => `- ${m.name} ${m.dosage} - ${m.frequency} (Prescribed by ${m.prescribedBy})`).join('\n')}

**Recent Vital Signs:**
${vitals.length > 0 ? vitals.slice(0, 3).map(v => `- Date: ${v.recordedDate}
  BP: ${v.bloodPressure?.systolic}/${v.bloodPressure?.diastolic}, HR: ${v.heartRate}, Temp: ${v.temperature}°F, Weight: ${v.weight} lbs`).join('\n') : 'No vital signs recorded'}

**Upcoming Appointments:**
${appointments.filter(a => a.status === 'scheduled').map(a => `- ${a.dateTime}: ${a.type} with Provider ${a.providerId} - ${a.reason}`).join('\n') || 'No upcoming appointments'}

**Lab Results:**
${labResults.length > 0 ? labResults.map(l => `- ${l.testName} (${l.completedDate}): ${l.status}`).join('\n') : 'No lab results available'}`
            }
          }
        ]
      };
      
    case 'appointment_briefing':
      const appointmentId = promptArgs?.appointmentId;
      if (!appointmentId) {
        throw new Error('appointmentId is required');
      }
      
      const appointment = server.data.appointments.find(a => a.id === appointmentId);
      if (!appointment) {
        throw new Error(`Appointment ${appointmentId} not found`);
      }
      
      const apptPatient = await server.getPatient(appointment.patientId);
      const apptMeds = await server.getMedications(appointment.patientId);
      const apptVitals = await server.getVitals(appointment.patientId);
      const provider = await server.getProvider(appointment.providerId);
      
      return {
        description: `Appointment briefing for ${apptPatient.firstName} ${apptPatient.lastName}`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Appointment Briefing:

**Appointment Details:**
- Date/Time: ${appointment.dateTime}
- Type: ${appointment.type}
- Duration: ${appointment.duration} minutes
- Reason: ${appointment.reason}
- Status: ${appointment.status}
${appointment.notes ? `- Notes: ${appointment.notes}` : ''}

**Patient:**
- Name: ${apptPatient.firstName} ${apptPatient.lastName} (${apptPatient.gender}, DOB: ${apptPatient.dateOfBirth})
- MRN: ${apptPatient.mrn}

**Provider:**
- Dr. ${provider.firstName} ${provider.lastName}
- Specialty: ${provider.specialty}

**Current Medications:**
${apptMeds.map(m => `- ${m.name} ${m.dosage} ${m.frequency}`).join('\n') || 'None'}

**Latest Vitals:**
${apptVitals.length > 0 ? `- BP: ${apptVitals[0].bloodPressure?.systolic}/${apptVitals[0].bloodPressure?.diastolic}, HR: ${apptVitals[0].heartRate}, Weight: ${apptVitals[0].weight} lbs (${apptVitals[0].recordedDate})` : 'No recent vitals'}`
            }
          }
        ]
      };
      
    case 'medication_review':
      const medPatientId = promptArgs?.patientId;
      if (!medPatientId) {
        throw new Error('patientId is required');
      }
      
      const medPatient = await server.getPatient(medPatientId);
      if (!medPatient) {
        throw new Error(`Patient ${medPatientId} not found`);
      }
      
      const patientMeds = await server.getMedications(medPatientId);
      
      return {
        description: `Medication review for ${medPatient.firstName} ${medPatient.lastName}`,
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Medication Review for ${medPatient.firstName} ${medPatient.lastName} (MRN: ${medPatient.mrn})

**Total Active Medications: ${patientMeds.filter(m => m.status === 'active').length}**

${patientMeds.map((m, i) => `
${i + 1}. **${m.name}**
   - Dosage: ${m.dosage}
   - Frequency: ${m.frequency}
   - Prescribed: ${m.prescribedDate} by ${m.prescribedBy}
   - Status: ${m.status}
   - Refills Remaining: ${m.refillsRemaining || 0}
`).join('\n')}

Please review these medications for potential interactions, duplications, or concerns.`
            }
          }
        ]
      };
      
    default:
      throw new Error(`Unknown prompt: ${promptName}`);
  }
}
