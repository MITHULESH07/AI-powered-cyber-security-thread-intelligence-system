import { mockSecurityLogs, mockThreatFeed, mockVulnerabilities } from '../data/mockData';

export interface AgentResponse {
  agent: 'coordinator' | 'threat' | 'log' | 'vulnerability' | 'response';
  status: 'thinking' | 'analyzing' | 'responding' | 'completed';
  message: string;
}

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';

async function callGroqAPI(apiKey: string, model: string, systemPrompt: string, userPrompt: string): Promise<string> {
  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || DEFAULT_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.1,
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `HTTP error ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'No output received from agent.';
  } catch (error: any) {
    console.error('Groq API Call Error:', error);
    throw new Error(`Agent API execution failed: ${error.message}`);
  }
}

export async function runGroqAgentPipeline(
  apiKey: string,
  model: string,
  query: string,
  onStepChange: (step: AgentResponse) => void
): Promise<string> {
  const modelToUse = model || DEFAULT_MODEL;

  // STEP 1: Coordinator Agent Receives query and sets plan
  onStepChange({
    agent: 'coordinator',
    status: 'thinking',
    message: 'Analyzing incident query and preparing multi-agent delegation plan...'
  });

  const coordSystem = `You are the Lead Security Coordinator Agent in a Security Operations Center (SOC). 
Your role is to orchestrate and delegate investigation tasks to specialized security agents: Log Analysis Agent, Threat Detection Agent, Vulnerability Agent, and Response Agent.
Based on the analyst's request, provide a concise action plan showing who you are delegating what to. Keep it under 150 words.`;

  const coordUser = `Incident query: "${query}"`;
  const coordPlan = await callGroqAPI(apiKey, modelToUse, coordSystem, coordUser);
  
  onStepChange({
    agent: 'coordinator',
    status: 'analyzing',
    message: coordPlan
  });

  // Small delay for natural flow
  await new Promise(r => setTimeout(r, 1000));

  // STEP 2: Log Agent, Threat Agent, Vulnerability Agent run in parallel
  onStepChange({
    agent: 'log',
    status: 'thinking',
    message: 'Analyzing enterprise log files for matching activity...'
  });
  onStepChange({
    agent: 'threat',
    status: 'thinking',
    message: 'Querying threat intelligence feeds for indicators of compromise (IOCs)...'
  });
  onStepChange({
    agent: 'vulnerability',
    status: 'thinking',
    message: 'Searching the systems inventory for known vulnerabilities (CVEs)...'
  });

  const logSystem = `You are the Log Analysis Agent.
Analyze these system logs: ${JSON.stringify(mockSecurityLogs)}
Look for events matching the analyst's query: "${query}"
Identify source IPs, destination IPs, users, failure frequencies, and event categories. Keep your summary professional, concise, and focused on security audit data. Limit to 150 words.`;

  const threatSystem = `You are the Threat Detection Agent.
Analyze these threat intelligence items: ${JSON.stringify(mockThreatFeed)}
Look for malware campaigns, command & control (C2) servers, botnets, file hashes, and domain reputations matching: "${query}"
Output details about active attacker groups (like CozyBear APT) and malicious IOCs. Keep it concise, professional, and under 150 words.`;

  const vulnSystem = `You are the Vulnerability Agent.
Analyze this vulnerability registry: ${JSON.stringify(mockVulnerabilities)}
Look for systems, CVEs, severity scores, and status flags that might be exploited based on: "${query}"
State affected systems and CVSS impact. Keep it concise, professional, and under 150 words.`;

  const [logReport, threatReport, vulnReport] = await Promise.all([
    callGroqAPI(apiKey, modelToUse, logSystem, `Identify log patterns for: "${query}"`),
    callGroqAPI(apiKey, modelToUse, threatSystem, `Match threat intelligence for: "${query}"`),
    callGroqAPI(apiKey, modelToUse, vulnSystem, `Match CVEs for: "${query}"`),
  ]);

  onStepChange({
    agent: 'log',
    status: 'analyzing',
    message: logReport
  });
  onStepChange({
    agent: 'threat',
    status: 'analyzing',
    message: threatReport
  });
  onStepChange({
    agent: 'vulnerability',
    status: 'analyzing',
    message: vulnReport
  });

  await new Promise(r => setTimeout(r, 1500));

  // STEP 3: Response Agent drafts mitigation playbook
  onStepChange({
    agent: 'response',
    status: 'thinking',
    message: 'Synthesizing logs, threats, and vulnerability reports to draft containment playbook...'
  });

  const responseSystem = `You are the Response Agent.
Your job is to generate immediate containment and mitigation plans.
Review the following agent findings for query: "${query}":
- LOG AUDIT: ${logReport}
- THREAT INTEL: ${threatReport}
- VULNERABILITY CVE MATCH: ${vulnReport}

Generate an actionable Response Playbook. Include:
1. Immediate Containment (e.g. block IP, quarantine host, revoke user token)
2. Short-Term Actions (e.g. software patches, rate-limiting)
3. Long-Term Actions (e.g. enforce MFA, network isolation)
Keep it concise, formatting with bullet points and bold headers. Keep it under 200 words.`;

  const responsePlaybook = await callGroqAPI(apiKey, modelToUse, responseSystem, 'Draft response playbook');

  onStepChange({
    agent: 'response',
    status: 'responding',
    message: responsePlaybook
  });

  await new Promise(r => setTimeout(r, 1000));

  // STEP 4: Coordinator Agent compiles final markdown report
  onStepChange({
    agent: 'coordinator',
    status: 'responding',
    message: 'Compiling findings from all agents to generate the Security Incident Report...'
  });

  const finalCoordinatorSystem = `You are the Lead Security Coordinator Agent.
Compile the final Security Incident Report. Review the work of your team:
- LOGS: ${logReport}
- THREATS: ${threatReport}
- VULNERABILITY: ${vulnReport}
- MITIGATION PLAYBOOK: ${responsePlaybook}

Structure the final report in clean Markdown:
# SECURITY INCIDENT ANALYSIS REPORT
- **Incident Summary**: A high-level description of what occurred.
- **Threat Level**: Critical, High, Medium, or Low (select one and justify).
- **Core Findings**: Bullet points of what Log, Threat, and Vulnerabilities agents found.
- **Containment Action Plan**: Bullet points of immediate, short, and long term remediation steps.
Use professional, executive SOC language. The final report should feel thorough and authoritative.`;

  const finalReport = await callGroqAPI(apiKey, modelToUse, finalCoordinatorSystem, `Compile final report for query: "${query}"`);

  onStepChange({
    agent: 'coordinator',
    status: 'completed',
    message: 'Incident analysis complete. Security Incident Report successfully published.'
  });

  return finalReport;
}
