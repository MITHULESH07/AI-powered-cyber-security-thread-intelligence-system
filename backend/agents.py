#!/usr/bin/env python
import os
import sys
import json
import sqlite3
import argparse
import time
import concurrent.futures
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv

# Determine absolute path to script and load .env
script_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(script_dir, '.env'))

# Set output encoding to UTF-8 to prevent console formatting crashes on Windows
sys.stdout.reconfigure(encoding='utf-8')

# Argument Parser
parser = argparse.ArgumentParser(description="Aegis Multi-Agent RAG Pipeline via LangChain")
parser.add_argument('--query', type=str, required=True, help="Security query from analyst")
args = parser.parse_args()
query = args.query

# Output helper
def send_step(agent, status, message, final_report=None):
    step_data = {
        "agent": agent,
        "status": status,
        "message": message
    }
    if final_report:
        step_data["finalReport"] = final_report
    print(json.dumps(step_data))
    sys.stdout.flush()

try:
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_core.messages import SystemMessage, HumanMessage
    from langchain_groq import ChatGroq
except ImportError as e:
    send_step("coordinator", "idle", f"ImportError: {str(e)}. Please run 'pip install -r requirements.txt'")
    sys.exit(1)


try:
    # 1. Connect to SQLite database (RAG context retrieval)
    db_path = os.path.join(script_dir, 'data', 'soc.db')
    if not os.path.exists(db_path):
        db_path = os.path.join(os.path.dirname(script_dir), 'server', 'data', 'soc.db')

    if not os.path.exists(db_path):
        raise FileNotFoundError(f"Database not found at {db_path}")

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Get settings
    cursor.execute("SELECT key, value FROM settings")
    settings = dict(cursor.fetchall())

    # Get logs
    cursor.execute("SELECT id, timestamp, event, sourceIp, destinationIp, user, severity, category, details FROM logs")
    logs = [dict(zip([col[0] for col in cursor.description], row)) for row in cursor.fetchall()]

    # Get threats
    cursor.execute("SELECT id, name, severity, source, type, ioc, detectionTime, status, description FROM threats")
    threats = [dict(zip([col[0] for col in cursor.description], row)) for row in cursor.fetchall()]

    # Get vulnerabilities
    cursor.execute("SELECT cveId, title, severityScore, severity, affectedSystems, description, suggestedFix, status, publishedDate FROM vulnerabilities")
    vulns = []
    for row in cursor.fetchall():
        v = dict(zip([col[0] for col in cursor.description], row))
        v['affectedSystems'] = json.loads(v['affectedSystems'])
        vulns.append(v)

    conn.close()

    # Determine API key & Model
    api_key = settings.get('groq_api_key') or os.getenv('GROQ_API_KEY')
    model_name = settings.get('groq_model') or 'llama-3.3-70b-versatile'
    sim_speed = float(settings.get('sim_speed') or 1.0)

    if not api_key:
        raise ValueError("Groq API Key is not configured on the server. Please configure it in Settings.")

    # Initialize LangChain Groq LLM
    llm = ChatGroq(
        groq_api_key=api_key,
        model_name=model_name,
        temperature=0.1,
        max_tokens=800
    )

    # Helper delay function
    def delay(seconds):
        time.sleep(seconds / sim_speed)

    # ==========================================
    # STEP 1: Coordinator Agent - Delegation Plan
    # ==========================================
    send_step("coordinator", "thinking", "Analyzing incident query and preparing multi-agent delegation plan...")
    
    coord_system = settings.get('prompt_coordinator') or "You are the Lead Security Coordinator Agent in a Security Operations Center (SOC)..."
    coord_plan = llm.invoke([
        SystemMessage(content=coord_system),
        HumanMessage(content=f"Incident query: \"{query}\"")
    ]).content
    
    send_step("coordinator", "analyzing", coord_plan)
    delay(1.0)

    # ==========================================
    # STEP 2: RAG Specialized Agents (Concurrently)
    # ==========================================
    send_step("log", "thinking", "Analyzing database system log events matching query...")
    send_step("threat", "thinking", "Querying internal threat intelligence feeds for indicators of compromise (IOCs)...")
    send_step("vulnerability", "thinking", "Searching the system inventory for CVE exposures...")

    # Formulate prompt systems with database content (RAG grounding context)
    log_prompt_sys = settings.get('prompt_log', '').replace('{logs}', json.dumps(logs)).replace('{query}', query)
    threat_prompt_sys = settings.get('prompt_threat', '').replace('{threats}', json.dumps(threats)).replace('{query}', query)
    vuln_prompt_sys = settings.get('prompt_vulnerability', '').replace('{vulns}', json.dumps(vulns)).replace('{query}', query)

    def run_agent(agent_name, prompt_system):
        messages = [
            SystemMessage(content=prompt_system),
            HumanMessage(content=f"Identify patterns for: \"{query}\"")
        ]
        return llm.invoke(messages).content

    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
        future_log = executor.submit(run_agent, 'log', log_prompt_sys)
        future_threat = executor.submit(run_agent, 'threat', threat_prompt_sys)
        future_vuln = executor.submit(run_agent, 'vulnerability', vuln_prompt_sys)
        
        log_report = future_log.result()
        threat_report = future_threat.result()
        vuln_report = future_vuln.result()

    send_step("log", "analyzing", log_report)
    send_step("threat", "analyzing", threat_report)
    send_step("vulnerability", "analyzing", vuln_report)
    delay(1.5)

    # ==========================================
    # STEP 3: Response Agent - Playbook
    # ==========================================
    send_step("response", "thinking", "Synthesizing logs, threats, and vulnerability reports to draft containment playbook...")
    
    response_prompt_sys = settings.get('prompt_response', '') \
        .replace('{query}', query) \
        .replace('{logReport}', log_report) \
        .replace('{threatReport}', threat_report) \
        .replace('{vulnReport}', vuln_report)

    response_playbook = llm.invoke([
        SystemMessage(content=response_prompt_sys),
        HumanMessage(content="Draft response playbook")
    ]).content
    
    send_step("response", "responding", response_playbook)
    delay(1.0)

    # ==========================================
    # STEP 4: Coordinator Agent - Final Report
    # ==========================================
    send_step("coordinator", "responding", "Compiling findings from all agents to generate the Security Incident Report...")
    
    final_coordinator_sys = """You are the Lead Security Coordinator Agent.
Compile the final Security Incident Report. Review the work of your team:
- LOGS: {logReport}
- THREATS: {threatReport}
- VULNERABILITY: {vulnReport}
- MITIGATION PLAYBOOK: {responsePlaybook}

Structure the final report in clean Markdown:
# SECURITY INCIDENT ANALYSIS REPORT
- **Incident Summary**: A high-level description of what occurred.
- **Threat Level**: Critical, High, Medium, or Low (select one and justify).
- **Core Findings**: Bullet points of what Log, Threat, and Vulnerabilities agents found.
- **Containment Action Plan**: Bullet points of immediate, short, and long term remediation steps.
Use professional, executive SOC language. The final report should feel thorough and authoritative."""

    final_sys_content = final_coordinator_sys \
        .replace('{logReport}', log_report) \
        .replace('{threatReport}', threat_report) \
        .replace('{vulnReport}', vuln_report) \
        .replace('{responsePlaybook}', response_playbook)

    final_report = llm.invoke([
        SystemMessage(content=final_sys_content),
        HumanMessage(content=f"Compile final report for query: \"{query}\"")
    ]).content

    send_step("coordinator", "completed", "Incident analysis complete. Security Incident Report successfully published.", final_report)

except Exception as e:
    send_step("coordinator", "idle", f"Python execution error: {str(e)}")
    sys.exit(1)
