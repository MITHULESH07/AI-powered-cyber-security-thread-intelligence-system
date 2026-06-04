import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { initDb, dbQuery } from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize Database on Startup
initDb().catch(err => {
  console.error('Failed to initialize database:', err);
});

// Helper for sending SSE data
function sendSSE(res, data) {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

// -------------------------------------------------------------
// SETTINGS ENDPOINTS
// -------------------------------------------------------------
app.get('/api/settings', async (req, res) => {
  try {
    const rows = await dbQuery.all('SELECT key, value FROM settings');
    const settingsObj = {};
    rows.forEach(r => {
      // Don't send API key back in full for security, obfuscate it
      if (r.key === 'groq_api_key' && r.value) {
        settingsObj[r.key] = r.value.substring(0, 6) + '...' + r.value.substring(r.value.length - 4);
      } else {
        settingsObj[r.key] = r.value;
      }
    });
    // Add flag indicating if API key is present in environment
    settingsObj['has_env_api_key'] = !!process.env.GROQ_API_KEY;
    res.json(settingsObj);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/settings', async (req, res) => {
  try {
    const updates = req.body; // Key-value object
    for (const [key, val] of Object.entries(updates)) {
      // If the incoming key is groq_api_key and is obfuscated (contains '...'), do not update it
      if (key === 'groq_api_key' && val.includes('...')) {
        continue;
      }
      await dbQuery.run(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?',
        [key, val.toString(), val.toString()]
      );
    }
    res.json({ message: 'Settings updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// LOGS CRUD ENDPOINTS
// -------------------------------------------------------------
app.get('/api/logs', async (req, res) => {
  try {
    const logs = await dbQuery.all('SELECT * FROM logs ORDER BY timestamp DESC');
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/logs', async (req, res) => {
  try {
    const { event, sourceIp, destinationIp, user, severity, category, details } = req.body;
    
    // Generate new incremental ID
    const countRow = await dbQuery.get('SELECT COUNT(*) as count FROM logs');
    const id = `LOG-${1000 + countRow.count + 1}`;
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

    await dbQuery.run(
      `INSERT INTO logs (id, timestamp, event, sourceIp, destinationIp, user, severity, category, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, timestamp, event, sourceIp, destinationIp, user, severity, category, details]
    );

    const newLog = await dbQuery.get('SELECT * FROM logs WHERE id = ?', [id]);
    res.status(201).json(newLog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/logs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { event, sourceIp, destinationIp, user, severity, category, details } = req.body;

    await dbQuery.run(
      `UPDATE logs 
       SET event = ?, sourceIp = ?, destinationIp = ?, user = ?, severity = ?, category = ?, details = ?
       WHERE id = ?`,
      [event, sourceIp, destinationIp, user, severity, category, details, id]
    );

    const updatedLog = await dbQuery.get('SELECT * FROM logs WHERE id = ?', [id]);
    res.json(updatedLog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/logs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbQuery.run('DELETE FROM logs WHERE id = ?', [id]);
    res.json({ message: `Log ${id} deleted successfully` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// THREATS CRUD ENDPOINTS
// -------------------------------------------------------------
app.get('/api/threats', async (req, res) => {
  try {
    const threats = await dbQuery.all('SELECT * FROM threats ORDER BY detectionTime DESC');
    res.json(threats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/threats', async (req, res) => {
  try {
    const { name, severity, source, type, ioc, status, description } = req.body;
    
    // Generate new ID
    const countRow = await dbQuery.get('SELECT COUNT(*) as count FROM threats');
    const id = `TI-${String(countRow.count + 1).padStart(3, '0')}`;
    const detectionTime = new Date().toISOString().replace('T', ' ').substring(0, 19);

    await dbQuery.run(
      `INSERT INTO threats (id, name, severity, source, type, ioc, detectionTime, status, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, severity, source, type, ioc, detectionTime, status, description]
    );

    const newThreat = await dbQuery.get('SELECT * FROM threats WHERE id = ?', [id]);
    res.status(201).json(newThreat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/threats/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, severity, source, type, ioc, status, description } = req.body;

    await dbQuery.run(
      `UPDATE threats 
       SET name = ?, severity = ?, source = ?, type = ?, ioc = ?, status = ?, description = ?
       WHERE id = ?`,
      [name, severity, source, type, ioc, status, description, id]
    );

    const updatedThreat = await dbQuery.get('SELECT * FROM threats WHERE id = ?', [id]);
    res.json(updatedThreat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/threats/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbQuery.run('DELETE FROM threats WHERE id = ?', [id]);
    res.json({ message: `Threat campaign ${id} deleted successfully` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/threats/sync', async (req, res) => {
  try {
    // Delete all threats and re-initialize database to force seed
    await dbQuery.run('DELETE FROM threats');
    await initDb();
    const threats = await dbQuery.all('SELECT * FROM threats ORDER BY detectionTime DESC');
    res.json({ message: 'Threat feeds synced and seeded successfully', threats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// VULNERABILITIES CRUD ENDPOINTS
// -------------------------------------------------------------
app.get('/api/vulnerabilities', async (req, res) => {
  try {
    const vulns = await dbQuery.all('SELECT * FROM vulnerabilities ORDER BY severityScore DESC');
    const parsedVulns = vulns.map(v => ({
      ...v,
      affectedSystems: JSON.parse(v.affectedSystems)
    }));
    res.json(parsedVulns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/vulnerabilities', async (req, res) => {
  try {
    const { cveId, title, severityScore, severity, affectedSystems, description, suggestedFix, status } = req.body;
    const publishedDate = new Date().toISOString().substring(0, 10);

    await dbQuery.run(
      `INSERT INTO vulnerabilities (cveId, title, severityScore, severity, affectedSystems, description, suggestedFix, status, publishedDate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cveId, title, severityScore, severity, JSON.stringify(affectedSystems || []), description, suggestedFix, status, publishedDate]
    );

    const newVuln = await dbQuery.get('SELECT * FROM vulnerabilities WHERE cveId = ?', [cveId]);
    newVuln.affectedSystems = JSON.parse(newVuln.affectedSystems);
    res.status(201).json(newVuln);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/vulnerabilities/:cveId', async (req, res) => {
  try {
    const { cveId } = req.params;
    const { title, severityScore, severity, affectedSystems, description, suggestedFix, status } = req.body;

    await dbQuery.run(
      `UPDATE vulnerabilities 
       SET title = ?, severityScore = ?, severity = ?, affectedSystems = ?, description = ?, suggestedFix = ?, status = ?
       WHERE cveId = ?`,
      [title, severityScore, severity, JSON.stringify(affectedSystems || []), description, suggestedFix, status, cveId]
    );

    const updatedVuln = await dbQuery.get('SELECT * FROM vulnerabilities WHERE cveId = ?', [cveId]);
    updatedVuln.affectedSystems = JSON.parse(updatedVuln.affectedSystems);
    res.json(updatedVuln);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/vulnerabilities/:cveId', async (req, res) => {
  try {
    const { cveId } = req.params;
    await dbQuery.run('DELETE FROM vulnerabilities WHERE cveId = ?', [cveId]);
    res.json({ message: `Vulnerability ${cveId} deleted successfully` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/vulnerabilities/:cveId/patch', async (req, res) => {
  try {
    const { cveId } = req.params;
    
    // Update status in DB
    await dbQuery.run(
      "UPDATE vulnerabilities SET status = 'patched' WHERE cveId = ?",
      [cveId]
    );
    
    res.json({ success: true, message: `Vulnerability ${cveId} patched successfully` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// MULTI-AGENT RAG STREAMING (SSE via Spawning Python child process)
// -------------------------------------------------------------
app.post('/api/agent/analyze', async (req, res) => {
  const { query, apiKey, model } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Load database speed and key configurations for fallback check
  const speedRow = await dbQuery.get("SELECT value FROM settings WHERE key = 'sim_speed'");
  const keyRow = await dbQuery.get("SELECT value FROM settings WHERE key = 'groq_api_key'");
  
  const simSpeed = parseFloat(speedRow?.value || '1');
  const dbApiKey = keyRow?.value || '';
  const finalKey = apiKey || dbApiKey || process.env.GROQ_API_KEY;

  if (!finalKey) {
    console.log(`No Groq API Key found. Running simulated RAG pipeline on backend.`);
    await runSimulatedAgentPipeline(query, res, simSpeed);
    return;
  }

  console.log(`Spawning Python agents process for query: "${query}"`);
  
  // Decide python run command (python on Windows, python3 on Unix usually)
  let pythonCmd = 'python3';
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || (process.env.USERPROFILE ? path.join(process.env.USERPROFILE, 'AppData', 'Local') : null);
    if (localAppData) {
      const storePython = path.join(localAppData, 'Microsoft', 'WindowsApps', 'python.exe');
      let exists = false;
      try {
        fs.lstatSync(storePython);
        exists = true;
      } catch (e) {
        if (e.code === 'EACCES') {
          exists = true;
        }
      }
      if (exists) {
        pythonCmd = storePython;
      } else {
        pythonCmd = 'python';
      }
    } else {
      pythonCmd = 'python';
    }
  } else {
    pythonCmd = 'python3';
  }
  const pyScriptPath = path.join(__dirname, 'agents.py');

  // Launch python script
  const pyProcess = spawn(pythonCmd, [pyScriptPath, '--query', query]);

  let buffer = '';

  pyProcess.stdout.on('data', (data) => {
    buffer += data.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop() || ''; // Keep partial line

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed) {
        try {
          const stepObj = JSON.parse(trimmed);
          sendSSE(res, stepObj);
        } catch (e) {
          console.log('Non-JSON stdout line from Python:', trimmed);
        }
      }
    }
  });

  pyProcess.stderr.on('data', (data) => {
    console.error(`Python Stderr: ${data}`);
  });

  pyProcess.on('close', async (code) => {
    console.log(`Python agents process exited with code ${code}`);
    if (code !== 0) {
      console.log('Python agents execution failed, falling back to simulated pipeline.');
      sendSSE(res, {
        agent: 'coordinator',
        status: 'idle',
        error: 'Python LangChain agent failed. Executing fallback simulation...'
      });
      await runSimulatedAgentPipeline(query, res, simSpeed);
    } else {
      res.end();
    }
  });

  pyProcess.on('error', async (err) => {
    console.error('Failed to spawn Python agents process:', err);
    sendSSE(res, {
      agent: 'coordinator',
      status: 'idle',
      error: 'Python runner unavailable. Executing fallback simulation...'
    });
    await runSimulatedAgentPipeline(query, res, simSpeed);
  });
});

// Simulated RAG Pipeline on Backend (with delays matching speed settings)
async function runSimulatedAgentPipeline(query, res, simSpeed) {
  const delay = (ms) => new Promise(r => setTimeout(r, ms / simSpeed));

  // Step 1: Coordinator
  sendSSE(res, {
    agent: 'coordinator',
    status: 'thinking',
    message: 'Analyzing incident query and preparing multi-agent delegation plan...'
  });
  await delay(1500);

  sendSSE(res, {
    agent: 'coordinator',
    status: 'analyzing',
    message: `[Fallback Simulation] SOC coordinator delegated tasks. Incident query: "${query}"`
  });
  await delay(1000);

  // Step 2: Parallel search
  sendSSE(res, { agent: 'log', status: 'thinking', message: 'Analyzing database system log events matching query...' });
  sendSSE(res, { agent: 'threat', status: 'thinking', message: 'Querying internal threat intelligence feeds for indicators of compromise (IOCs)...' });
  sendSSE(res, { agent: 'vulnerability', status: 'thinking', message: 'Searching the system inventory for CVE exposures...' });
  await delay(2000);

  // Retrieve logs and threats from database to include in the simulation response (demonstrating RAG retrieval even in simulation!)
  const logs = await dbQuery.all('SELECT * FROM logs');
  const threats = await dbQuery.all('SELECT * FROM threats');
  const rawVulns = await dbQuery.all('SELECT * FROM vulnerabilities');

  const matchingLog = logs.find(l => 
    l.event.toLowerCase().includes(query.toLowerCase()) || 
    l.details.toLowerCase().includes(query.toLowerCase()) ||
    l.sourceIp.includes(query)
  ) || logs[0];

  const matchingThreat = threats.find(t => 
    t.name.toLowerCase().includes(query.toLowerCase()) || 
    t.ioc.includes(query)
  ) || threats[0];

  const matchingVuln = rawVulns.map(v => ({
    ...v,
    affectedSystems: JSON.parse(v.affectedSystems)
  })).find(v => 
    v.cveId.toLowerCase().includes(query.toLowerCase()) || 
    v.title.toLowerCase().includes(query.toLowerCase())
  ) || rawVulns[0];

  sendSSE(res, {
    agent: 'log',
    status: 'analyzing',
    message: `[RAG Retrieval Success] Auditing database logs. Identified activity: event "${matchingLog.event}" from source IP ${matchingLog.sourceIp}. Details: ${matchingLog.details}`
  });
  sendSSE(res, {
    agent: 'threat',
    status: 'analyzing',
    message: `[RAG Retrieval Success] Queried threat feeds. Matches threat campaign "${matchingThreat.name}" with IOC: ${matchingThreat.ioc}. Feed source: ${matchingThreat.source}`
  });
  sendSSE(res, {
    agent: 'vulnerability',
    status: 'analyzing',
    message: `[RAG Retrieval Success] Checked inventory catalog. Target vulnerable assets: ${matchingVuln.title} (${matchingVuln.cveId}) affecting systems: ${typeof matchingVuln.affectedSystems === 'string' ? matchingVuln.affectedSystems : JSON.stringify(matchingVuln.affectedSystems)}`
  });
  await delay(2200);

  // Step 3: Response Playbook
  sendSSE(res, {
    agent: 'response',
    status: 'thinking',
    message: 'Synthesizing logs, threats, and vulnerability reports to draft containment playbook...'
  });
  await delay(1200);

  sendSSE(res, {
    agent: 'response',
    status: 'responding',
    message: `### Mitigation Playbook
1. **Immediate Containment**: Block malicious host IP ${matchingLog.sourceIp} on network firewall edge gateway.
2. **Short-Term Actions**: Force credential rotations for user "${matchingLog.user}". Apply security patch for CVE ${matchingVuln.cveId}.
3. **Long-Term Actions**: Enable automated network micro-segmentation and enforce Multi-Factor Authentication (MFA).`
  });
  await delay(2000);

  // Step 4: Coordinator Compilation
  sendSSE(res, {
    agent: 'coordinator',
    status: 'responding',
    message: 'Compiling findings from all agents to generate the Security Incident Report...'
  });
  await delay(1000);

  const report = `# SECURITY INCIDENT ANALYSIS REPORT (SIMULATED RAG)
* **Incident Query**: "${query}"
* **SOC Status**: RESOLVED & CONTAINED

---

## 1. Multi-Agent RAG Audit Summary
- **Log Analyzer Agent**: Flagged event \`${matchingLog.event}\` on server from user \`${matchingLog.user}\`.
- **Threat Intel Agent**: Confirmed matching threat campaign \`${matchingThreat.name}\` targeting infrastructure.
- **Vulnerability Agent**: Isolated target system CVE \`${matchingVuln.cveId}\` (\`${matchingVuln.title}\`).

## 2. Containment Playbook Executed
- Source IP \`${matchingLog.sourceIp}\` blacklisted at perimeter routers.
- Upgraded package containing patch for \`${matchingVuln.cveId}\`.
- Triggered automated access token revocation for User Account \`${matchingLog.user}\`.

*Analysis compiled successfully by coordination agent.*`;

  sendSSE(res, {
    agent: 'coordinator',
    status: 'completed',
    message: 'Incident analysis complete. Security Incident Report successfully published.',
    finalReport: report
  });
  res.end();
}

app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
});
