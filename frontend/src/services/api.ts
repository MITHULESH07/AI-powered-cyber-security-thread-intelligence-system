import { ThreatFeedItem, SecurityLog, Vulnerability } from '../data/mockData';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';
if (API_BASE_URL) {
  const originalFetch = window.fetch;
  window.fetch = function (input, init) {
    if (typeof input === 'string' && input.startsWith('/api/')) {
      return originalFetch(`${API_BASE_URL}${input}`, init);
    }
    return originalFetch(input, init);
  };
}

// Check if backend database is online
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    const res = await fetch('/api/settings', { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch (e) {
    return false;
  }
}

// -------------------------------------------------------------
// SETTINGS
// -------------------------------------------------------------
export async function getBackendSettings(): Promise<any> {
  const res = await fetch('/api/settings');
  if (!res.ok) throw new Error('Failed to fetch backend settings');
  return res.json();
}

export async function saveBackendSettings(settings: any): Promise<void> {
  const res = await fetch('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  if (!res.ok) throw new Error('Failed to update backend settings');
}

// -------------------------------------------------------------
// THREATS
// -------------------------------------------------------------
export async function getThreats(): Promise<ThreatFeedItem[]> {
  const res = await fetch('/api/threats');
  if (!res.ok) throw new Error('Failed to fetch threats');
  return res.json();
}

export async function createThreat(threat: Partial<ThreatFeedItem>): Promise<ThreatFeedItem> {
  const res = await fetch('/api/threats', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(threat),
  });
  if (!res.ok) throw new Error('Failed to create threat campaign');
  return res.json();
}

export async function updateThreat(id: string, threat: Partial<ThreatFeedItem>): Promise<ThreatFeedItem> {
  const res = await fetch(`/api/threats/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(threat),
  });
  if (!res.ok) throw new Error(`Failed to update threat ${id}`);
  return res.json();
}

export async function deleteThreat(id: string): Promise<void> {
  const res = await fetch(`/api/threats/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Failed to delete threat ${id}`);
}

export async function syncThreats(): Promise<ThreatFeedItem[]> {
  const res = await fetch('/api/threats/sync', { method: 'POST' });
  if (!res.ok) throw new Error('Failed to sync threats');
  const data = await res.json();
  return data.threats;
}

// -------------------------------------------------------------
// LOGS
// -------------------------------------------------------------
export async function getLogs(): Promise<SecurityLog[]> {
  const res = await fetch('/api/logs');
  if (!res.ok) throw new Error('Failed to fetch logs');
  return res.json();
}

export async function createLog(log: Partial<SecurityLog>): Promise<SecurityLog> {
  const res = await fetch('/api/logs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(log),
  });
  if (!res.ok) throw new Error('Failed to create log entry');
  return res.json();
}

export async function updateLog(id: string, log: Partial<SecurityLog>): Promise<SecurityLog> {
  const res = await fetch(`/api/logs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(log),
  });
  if (!res.ok) throw new Error(`Failed to update log ${id}`);
  return res.json();
}

export async function deleteLog(id: string): Promise<void> {
  const res = await fetch(`/api/logs/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Failed to delete log ${id}`);
}

// -------------------------------------------------------------
// VULNERABILITIES
// -------------------------------------------------------------
export async function getVulnerabilities(): Promise<Vulnerability[]> {
  const res = await fetch('/api/vulnerabilities');
  if (!res.ok) throw new Error('Failed to fetch vulnerabilities');
  return res.json();
}

export async function createVulnerability(vuln: Partial<Vulnerability>): Promise<Vulnerability> {
  const res = await fetch('/api/vulnerabilities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(vuln),
  });
  if (!res.ok) throw new Error('Failed to create vulnerability');
  return res.json();
}

export async function updateVulnerability(cveId: string, vuln: Partial<Vulnerability>): Promise<Vulnerability> {
  const res = await fetch(`/api/vulnerabilities/${cveId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(vuln),
  });
  if (!res.ok) throw new Error(`Failed to update vulnerability ${cveId}`);
  return res.json();
}

export async function deleteVulnerability(cveId: string): Promise<void> {
  const res = await fetch(`/api/vulnerabilities/${cveId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Failed to delete vulnerability ${cveId}`);
}

export async function patchVulnerability(cveId: string): Promise<void> {
  const res = await fetch(`/api/vulnerabilities/${cveId}/patch`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(`Failed to deploy patch for CVE ${cveId}`);
}

// -------------------------------------------------------------
// STREAMING MULTI-AGENT PIPELINE
// -------------------------------------------------------------
export interface AgentStreamStep {
  agent: 'coordinator' | 'threat' | 'log' | 'vulnerability' | 'response';
  status: 'thinking' | 'analyzing' | 'responding' | 'completed' | 'idle';
  message: string;
  finalReport?: string;
  error?: string;
}

export async function runStreamingAgentPipeline(
  query: string,
  apiKey: string,
  model: string,
  onStep: (step: AgentStreamStep) => void
): Promise<string> {
  const res = await fetch('/api/agent/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, apiKey, model }),
  });

  if (!res.ok) {
    throw new Error(`Server returned error status ${res.status}`);
  }

  const reader = res.body?.getReader();
  const decoder = new TextDecoder('utf-8');
  if (!reader) throw new Error('ReadableStream not supported by browser.');

  let buffer = '';
  let finalReport = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || ''; // Keep partial line

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const jsonStr = line.slice(6).trim();
        if (jsonStr) {
          try {
            const data = JSON.parse(jsonStr) as AgentStreamStep;
            onStep(data);
            if (data.status === 'completed' && data.finalReport) {
              finalReport = data.finalReport;
            }
          } catch (e) {
            console.error('SSE JSON parse error:', jsonStr, e);
          }
        }
      }
    }
  }

  return finalReport;
}
