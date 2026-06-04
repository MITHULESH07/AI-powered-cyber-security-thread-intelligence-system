# Aegis Shield - AI-Powered Cyber Security Threat Intelligence System

Aegis Shield is an advanced, enterprise-grade Security Operations Center (SOC) dashboard that utilizes a **Multi-Agent Retrieval-Augmented Generation (RAG)** pipeline to perform automated intrusion analysis. Built with a modern React + TypeScript frontend, an Express backend, and a Python LangChain multi-agent coordination system, it connects security logs, threat intelligence feeds, and system vulnerability registries to synthesize playbooks and incident reports.

---

## 🛡️ Architecture & Components

The application is structured into a monorepo-style split architecture:

```text
ai-powered-cyber-security-threat-intelligence-system/
├── package.json                   # Root workspace scripts & concurrent dev setup
├── README.md                      # Unified platform manual & architectural blueprint
│
├── frontend/                      # REACT FRONTEND APPLICATION
│   ├── src/
│   │   ├── components/            # UI components (Dashboard, LogViewer, VulnerabilityCenter)
│   │   ├── services/              # API Client (REST & SSE streaming endpoints)
│   │   └── index.css              # Cyber-grid layout styling & animation keyframes
│   └── package.json
│
└── backend/                       # EXPRESS BACKEND & PYTHON LLM
    ├── server.js                  # REST API Router, SQLite triggers & SSE runner
    ├── db.js                      # Database helper routines & table seeding
    ├── agents.py                  # Python LangChain multi-agent RAG workflow
    ├── requirements.txt           # Python packages list (LangChain, Groq, dotenv)
    └── data/
        └── soc.db                 # SQLite database storage (logs, threats, CVEs)
```

### 1. Frontend: React + TypeScript + Vite
- **Cyberpunk / Dark SOC Theme**: Vibrant futuristic UI, CSS cyber-grid layouts, glow micro-animations, and dynamic status badges.
- **Incident Workspace**: Submits queries to the backend SSE endpoint, showing live node-by-node agent execution logs and visual states.
- **Database Connection Badge**: Real-time indication of backend DB connectivity (`DB: ONLINE` / `DB: OFFLINE`).
- **Log, Threat, and CVE CRUD**: Management systems allowing analysts to create, edit, patch, and delete data directly persisting to the SQLite instance.

### 2. Backend: Express.js + SQLite
- **SQLite Database (`soc.db`)**: Direct database engine containing threat intelligence campaigns, security syslog audits, vulnerability inventories (CVEs), and app settings.
- **REST Endpoints**: Comprehensive CRUD support for security feeds.
- **Streaming child process runner**: SSE stream runner that spawns Python agents and routes standard output in real-time to the client.

### 3. AI Core: Python + LangChain + Groq
- **SQLite RAG Grounding**: The Python agent automatically fetches the active state of security logs, vulnerability indices, and threat feeds to ground LLM context.
- **Multi-Agent Coordination Model**:
  - **Coordinator Agent**: Inspects queries, delegates tasks, and compiles the final report.
  - **Log Analyzer Agent**: Identifies patterns of interest within syslogs.
  - **Threat Detection Agent**: Matches external command-and-control server indicators (IOCs).
  - **Vulnerability Agent**: Cross-references asset inventory exposures (CVEs).
  - **Response Agent**: Outlines containment and remediation steps.
- **Direct Message Execution**: Implements direct `SystemMessage` / `HumanMessage` inputs to bypass LangChain template-brace parsing, avoiding conflicts with JSON structures in database context feeds.

---

## 🎮 App Functionalities & Usage Guide

### 1. Dashboard Overview (Main Threat Center)
- **What it does**: Displays real-time security operational metrics including **Active Threats**, **Critical CVEs**, **Recent Audited Logs**, and a calculated **System Risk Score**.
- **How to use**:
  1. Check the topbar connected state to ensure it says `DB: ONLINE`.
  2. Review the **Threat Intel Trend** area (which tracks recent threat reports grouped by severity).
  3. Look at the **Vulnerabilities Inventory** bar chart displaying systems count grouped by CVE status.
  4. Use the sidebar menu to navigate between views.

### 2. Threat Intelligence Feed (IOC Campaign Register)
- **What it does**: Integrates threat campaigns from security providers (e.g. CrowdStrike, CISA) with active Indicator of Compromise (IOC) indicators.
- **How to use**:
  - **Create a Threat Campaign**: Click **+ Add Campaign**, fill out the campaign name, severity level, source provider, IOC identifier (IP/Domain/Hash), and a description.
  - **Edit/Delete**: Use the action buttons on each item's row to modify IOC details or delete outdated campaigns.
  - **Sync Feeds**: Click **Sync Threat Feeds** to pull the latest security alerts from configured providers (re-seeds default mock data).

### 3. Security Logs (Syslog Auditor)
- **What it does**: Represents the centralized event logs from internal network appliances, firewalls, and active directory endpoints.
- **How to use**:
  - **Auditing**: Scan events grouped by severity categories (`Critical`, `High`, `Medium`, `Low`).
  - **Forensics Inquiry**: Click the **Inspect** button on any log entry. This opens a dedicated forensic sidebar demonstrating detailed telemetry: source/destination IPs, impacted accounts, category flags, and raw event payloads.
  - **Add Log Entry**: Click **+ Add Log** to simulate a new firewall or authentication event.

### 4. Vulnerability Center (CVE & Asset Catalog)
- **What it does**: Tracks critical Common Vulnerabilities and Exposures (CVEs) present across target deployment servers.
- **How to use**:
  - **Patching Simulation**: Identify a vulnerable target (e.g. `CVE-2024-3094`) and click **Deploy Patch**. This executes a simulated Ansible orchestration playbook, migrating the status indicator from `Vulnerable` to `Patched`.
  - **Asset Management**: Click **Add Vulnerability** or edit any existing record to update affected systems, CVSS severity scores, or remediation instructions.

### 5. Incident Workspace (Multi-Agent RAG Playground)
- **What it does**: The central command post where analysts run natural language queries through the LangChain multi-agent RAG pipeline.
- **How to use**:
  1. Enter a query in the analyst input field (e.g., `"Block all CozyBear C2 beaconing servers"` or `"Summarize recent database vulnerabilities"`).
  2. Click **Run Intrusion Analysis**.
  3. **Visual Execution**: Watch the live **Agent Canvas** node graph. Nodes will light up and transition states (`thinking` ➡️ `analyzing` ➡️ `responding` ➡️ `completed`) as tasks are delegated.
  4. **Log Streaming**: Monitor the **Console Logs** panel for real-time streaming output from the spawned Python agents.
  5. **Incident Report**: Once complete, read the generated **Security Incident Report** rendered in clean markdown.

### 6. Settings Panel (Prompts & Keys)
- **What it does**: Gives administrators control over LLM settings, simulation variables, and customized agent prompts.
- **How to use**:
  - **Configure API Key**: Insert your Groq API Key to enable live RAG reasoning.
  - **Tweak Agent Prompts**: Customize system prompts for the Coordinator, Log, Threat, Vulnerability, and Response agents to adjust formatting or logic.
  - **Simulation Speed**: Move the slider to accelerate or decelerate agent timeline delays.

---

## 🛠️ Rectifications & Recent Fixes

To address issues on Windows host environments and API lifecycle deprecations, the following modifications were made:

1. **Windows App Execution Alias Resolution**:
   Updated [backend/server.js](file:///c:/Users/mithu/OneDrive/Documents/AI/AI%20powered%20cyber%20security%20thread%20intelligence%20system/backend/server.js) to resolve Windows App execution paths. It checks for the Microsoft Store Python path (`%LOCALAPPDATA%\Microsoft\WindowsApps\python.exe`) using `fs.lstatSync` and gracefully handles permissions (`EACCES`), ensuring that Node spawns Python from the environment containing installed packages rather than bare interpreters like MSYS2.
2. **Decommissioned LLM Model Update**:
   Updated the system settings and the agent configuration from the decommissioned `llama-3.3-70b-specdec` model to Groq's active production model `llama-3.3-70b-versatile`.
3. **LangChain Template Parsing Fix**:
   Updated [backend/agents.py](file:///c:/Users/mithu/OneDrive/Documents/AI/AI%20powered%20cyber%20security%20thread%20intelligence%20system/backend/agents.py) to directly pass `SystemMessage` and `HumanMessage` objects to the LLM. This prevents LangChain's template engine from attempting to parse raw SQLite JSON structures (which contain curly braces `{}`) as prompt variables.

---

## 🚀 Setup & Launch Instructions

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **Python** (v3.10+ recommended, installed in Microsoft Store or added to path)
- **Groq API Key**: Set in settings or inside `backend/.env` as:
  ```env
  GROQ_API_KEY=gsk_your_api_key_here
  ```

### Step 1: Install Dependencies
Run the unified installer script from the root directory to set up both frontend and backend Node environments:
```powershell
npm run install:all
```

Navigate to `backend` and install the Python dependencies:
```powershell
cd backend
pip install -r requirements.txt
```

### Step 2: Start Development Servers
Run both the React Vite development server (port `5173`) and the Express backend API server (port `5000`) concurrently by running from the root folder:
```powershell
npm run dev
```

---

## 🔍 Verification Flow

1. **Dashboard Check**: Navigate to `http://localhost:5173` and confirm the database connection indicator displays `DB: ONLINE`.
2. **Intrusion Analysis**: Open the **Incident Workspace** tab, enter a security query (e.g., `"Is there any vulnerability CVE-2023-38606 matching logs?"`), and click **Run Intrusion Analysis**.
3. **Agent Live Run**: Watch the agents execute. If a Groq API key is present, the Python multi-agent LangChain workflow will run sequentially and display findings. If no API key is set, the system seamlessly uses the backend simulation fallback.
4. **Data Sync / Modification**: Try updating logs under **Security Logs** or adding campaigns in **Threat Intelligence**. Confirm the metrics on the **Dashboard Overview** update automatically.
