# Mock EHR Server - Usage Examples

## Getting Started

### Step 1: Restart Cursor
After adding the MCP server to your `mcp.json`, restart Cursor to load the server.

### Step 2: Verify the Server is Running
Check in Cursor's settings or MCP panel to confirm `mock-ehr` server is active.

### Step 3: Use the Tools
The MCP tools are now available to you in Cursor's AI assistant!

---

## 📋 Example Use Cases

### 1. **Finding a Patient**

**Search by last name:**
```
"Can you search for patients with last name 'Doe'?"
```

**Expected result:** John Doe (Patient ID: P001)

**Search by MRN:**
```
"Find the patient with MRN002"
```

**Expected result:** Jane Smith

---

### 2. **View Patient Details**

```
"Show me detailed information for patient P001"
```

**You'll get:**
- Full name, DOB, gender
- Contact information (email, phone)
- Address
- Medical Record Number

---

### 3. **Managing Appointments**

**View all upcoming appointments:**
```
"Show me all scheduled appointments"
```

**View appointments for a specific patient:**
```
"What appointments does patient P001 have?"
```

**Create a new appointment:**
```
"Schedule an appointment for patient P001 with Dr. Wilson (DR001) 
on March 1st, 2026 at 2pm for 45 minutes. Reason: Annual checkup"
```

**Update an appointment:**
```
"Change appointment A001 status to completed and add note: 
'Patient requested follow-up in 3 months'"
```

---

### 4. **Medications**

**View patient medications:**
```
"What medications is patient P001 taking?"
```

**Add a new medication:**
```
"Add a new medication for patient P002:
- Name: Atorvastatin
- Dosage: 20mg
- Frequency: Once daily at bedtime
- Prescribed by: DR001
- Refills: 6"
```

---

### 5. **Vital Signs**

**View recent vitals:**
```
"Show me the vital signs for patient P001"
```

**Record new vitals:**
```
"Record vital signs for patient P001:
- Blood pressure: 128/82
- Heart rate: 75 bpm
- Temperature: 98.7°F
- Weight: 182 lbs
- Height: 70 inches
- Recorded by: DR001"
```

**View vitals in a date range:**
```
"Show vitals for patient P001 from February 1 to February 28, 2026"
```

---

### 6. **Lab Results**

```
"Show me lab results for patient P001"
```

**You'll see:** Complete Blood Count results with all values

---

### 7. **Healthcare Providers**

**List all providers:**
```
"Who are the available healthcare providers?"
```

**Get provider details:**
```
"Show me information about provider DR002"
```

---

## 🔄 Practical Workflows

### Workflow 1: New Patient Visit

1. **Find the patient:**
   ```
   "Search for patient with last name Smith"
   ```

2. **Check their medications:**
   ```
   "What medications is patient P002 taking?"
   ```

3. **Record vitals:**
   ```
   "Record vitals for P002: BP 120/78, HR 68, Temp 98.4, Weight 145"
   ```

4. **Schedule follow-up:**
   ```
   "Schedule a follow-up appointment for P002 with DR002 
   on March 5th at 3pm for 30 minutes"
   ```

---

### Workflow 2: Medication Review

1. **Get patient info:**
   ```
   "Show me patient P001 details"
   ```

2. **Review current medications:**
   ```
   "What medications is P001 on?"
   ```

3. **Add new prescription:**
   ```
   "Add Aspirin 81mg daily for patient P001, prescribed by DR001"
   ```

---

### Workflow 3: Appointment Management

1. **View today's schedule:**
   ```
   "Show me all appointments scheduled for today (Feb 21, 2026)"
   ```

2. **Check specific patient's appointments:**
   ```
   "What are all appointments for patient P001?"
   ```

3. **Update appointment status:**
   ```
   "Mark appointment A003 as completed"
   ```

---

## 🎯 Quick Tips

1. **Patient IDs:** P001, P002, P003
2. **Provider IDs:** DR001 (Dr. Wilson), DR002 (Dr. Chen)
3. **Appointment IDs:** A001, A002, A003
4. **Dates:** Use ISO 8601 format: `2026-03-01T14:00:00Z`

---

## 🔍 Advanced Queries

**Filter appointments by status:**
```
"Show me all completed appointments"
```

**Filter appointments by date range:**
```
"Show appointments between Feb 20 and Feb 28, 2026"
```

**Combined filters:**
```
"Show scheduled appointments for patient P001 after February 25th"
```

---

## 💡 Natural Language Examples

You can use natural language with Cursor! Try:

- "Who is patient John Doe and what medications is he taking?"
- "Schedule a check-up for Jane Smith next week"
- "What were John Doe's last vital signs?"
- "Show me all of Dr. Wilson's upcoming appointments"
- "Add blood pressure medication for patient P003"

---

## 🛠️ Testing the Server Directly

If you want to test the server standalone:

```bash
cd mock-ehr-server
node server.js
```

Then send JSON-RPC requests via stdin (this is advanced usage for debugging).

---

## 📊 Sample Data Overview

**Patients:**
- John Doe (P001) - Male, 45 years old, has hypertension & diabetes
- Jane Smith (P002) - Female, 33 years old, chronic back pain
- Robert Johnson (P003) - Male, 51 years old

**Appointments:**
- P001: Feb 25 at 10am (scheduled), Feb 20 at 9am (completed)
- P002: Feb 26 at 2:30pm (scheduled)

**Medications:**
- P001: Lisinopril (BP), Metformin (diabetes)
- P002: Ibuprofen (pain)

---

## 🚀 Ready to Go!

Just ask Cursor questions about your patients, and it will automatically use the Mock EHR Server tools to retrieve and update the data!
