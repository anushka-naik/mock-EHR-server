# Mock EHR Server

A simple mock Electronic Health Record (EHR) system that provides an MCP (Model Context Protocol) interface for development and testing without requiring real API credentials.

## Features

### Patient Management
- Search patients by name or MRN
- View detailed patient information
- Patient demographics and contact info

### Appointments
- View, create, and update appointments
- Filter by patient, status, and date range
- Track appointment history

### Medications
- View patient medication lists
- Add new prescriptions
- Track refills and status

### Vital Signs
- Record and retrieve vital signs
- Track blood pressure, heart rate, temperature, weight, height
- Historical vital trends

### Lab Results
- View laboratory test results
- Complete Blood Count and other tests

### Provider Directory
- List all healthcare providers
- View provider details and specialties

## Installation

```bash
cd mock-ehr-server
npm install
```

## Usage

### Standalone Testing
```bash
npm start
```

### As MCP Server

Add to your Cursor `mcp.json`:

```json
{
  "mcpServers": {
    "mock-ehr": {
      "command": "node",
      "args": ["/path/to/mock-ehr-server/server.js"]
    }
  }
}
```

## Available Tools

1. **get_patients** - Search patient records
2. **get_patient** - Get specific patient details
3. **get_appointments** - List appointments with filters
4. **create_appointment** - Schedule new appointment
5. **update_appointment** - Modify existing appointment
6. **get_medications** - View patient medications
7. **add_medication** - Add new prescription
8. **get_vitals** - Retrieve vital signs
9. **add_vitals** - Record new vitals
10. **get_lab_results** - View lab results
11. **get_providers** - List all providers
12. **get_provider** - Get provider details

## Sample Data

The system comes preloaded with:
- 3 sample patients
- Multiple appointments (past and future)
- Active medications
- Vital sign records
- Lab results
- 2 healthcare providers

## Data Persistence

All data is stored in `mock-data.json` and persists between sessions. You can:
- Manually edit the file to add/modify data
- Changes made through tools are automatically saved
- Reset to defaults by restoring from backup

## Example Queries

```javascript
// Search for patients
get_patients({ lastName: "Doe" })

// Get appointments for a patient
get_appointments({ patientId: "P001", status: "scheduled" })

// Create a new appointment
create_appointment({
  patientId: "P001",
  providerId: "DR001",
  dateTime: "2026-03-01T10:00:00Z",
  duration: 30,
  type: "Follow-up",
  reason: "Check-up"
})

// Get patient medications
get_medications({ patientId: "P001" })

// Record vital signs
add_vitals({
  patientId: "P001",
  bloodPressure: { systolic: 120, diastolic: 80 },
  heartRate: 72,
  temperature: 98.6,
  recordedBy: "DR001"
})
```

## Development

This is a lightweight mock system ideal for:
- Testing EHR integrations
- Developing healthcare applications
- Prototyping without real PHI
- Educational purposes

## Note

This is a mock system for development only. Do not use with real patient data or in production environments.
