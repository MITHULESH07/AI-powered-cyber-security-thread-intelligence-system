import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbDir = path.join(__dirname, 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'soc.db');
const db = new sqlite3.Database(dbPath);

// Helper wrapper to use promises with sqlite3
export const dbQuery = {
  all: (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  }),
  get: (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  }),
  run: (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  })
};

export async function initDb() {
  // Create tables
  await dbQuery.run(`
    CREATE TABLE IF NOT EXISTS threats (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      severity TEXT NOT NULL,
      source TEXT NOT NULL,
      type TEXT NOT NULL,
      ioc TEXT NOT NULL,
      detectionTime TEXT NOT NULL,
      status TEXT NOT NULL,
      description TEXT NOT NULL
    )
  `);

  await dbQuery.run(`
    CREATE TABLE IF NOT EXISTS logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      event TEXT NOT NULL,
      sourceIp TEXT NOT NULL,
      destinationIp TEXT NOT NULL,
      user TEXT NOT NULL,
      severity TEXT NOT NULL,
      category TEXT NOT NULL,
      details TEXT NOT NULL
    )
  `);

  await dbQuery.run(`
    CREATE TABLE IF NOT EXISTS vulnerabilities (
      cveId TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      severityScore REAL NOT NULL,
      severity TEXT NOT NULL,
      affectedSystems TEXT NOT NULL, -- JSON string array
      description TEXT NOT NULL,
      suggestedFix TEXT NOT NULL,
      status TEXT NOT NULL,
      publishedDate TEXT NOT NULL
    )
  `);

  await dbQuery.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // Seed default data if empty
  const threatCount = await dbQuery.get('SELECT COUNT(*) as count FROM threats');
  if (threatCount.count === 0) {
    console.log('Seeding threats table...');
    const defaultThreats = [
      {
        id: "TI-001",
        name: "CozyBear APT C2 Active Beaconing",
        severity: "critical",
        source: "CrowdStrike Falcon",
        type: "IP Reputation",
        ioc: "198.51.100.42",
        detectionTime: "2026-06-03 14:15:32",
        status: "active",
        description: "Known Command & Control server for APT29 (CozyBear). Actively engaging in SSL handshakes on port 443 with anomalous payloads."
      },
      {
        id: "TI-002",
        name: "LockBit 3.0 Ransomware Hash Match",
        severity: "critical",
        source: "CISA Cyber Shield",
        type: "File Hash SHA256",
        ioc: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        detectionTime: "2026-06-03 13:42:10",
        status: "monitoring",
        description: "Malicious payload executing LockBit 3.0 file encryption modules. Identified in external threat dumps targeting aerospace sectors."
      },
      {
        id: "TI-003",
        name: "Mirai Botnet Scanner Wave",
        severity: "medium",
        source: "AlienVault OTX",
        type: "IP Ranges",
        ioc: "185.220.101.5",
        detectionTime: "2026-06-03 12:20:00",
        status: "mitigated",
        description: "Tor exit node routing automated Telnet and SSH credential scanners to internet-exposed IoT ports."
      },
      {
        id: "TI-004",
        name: "ShadowPad APT Domain Registry",
        severity: "high",
        source: "Mandiant Intel",
        type: "Domain Name",
        ioc: "update.microsoft-defender-security.com",
        detectionTime: "2026-06-03 11:05:14",
        status: "active",
        description: "Domain masquerading as official Microsoft updates, utilized by ShadowPad APT operators for secondary backdoor staging."
      },
      {
        id: "TI-005",
        name: "SQL Injection Probing Campaign",
        severity: "low",
        source: "Cloudflare Threat Network",
        type: "Payload Pattern",
        ioc: "UNION SELECT ALL FROM users",
        detectionTime: "2026-06-03 09:30:45",
        status: "mitigated",
        description: "Widespread HTTP probing targeting public search fields trying to extract system schemas."
      },
      {
        id: "TI-006",
        name: "Kevryx RAT Dropper",
        severity: "high",
        source: "Palo Alto Unit 42",
        type: "File Hash SHA256",
        ioc: "5f4dcc3b5aa765d61d8327deb882cf99",
        detectionTime: "2026-06-03 08:15:20",
        status: "active",
        description: "Trojanized downloader executing Kevryx remote access malware. Embeds inside legitimate utilities to bypass signature scanners."
      }
    ];

    for (const t of defaultThreats) {
      await dbQuery.run(
        `INSERT INTO threats (id, name, severity, source, type, ioc, detectionTime, status, description) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [t.id, t.name, t.severity, t.source, t.type, t.ioc, t.detectionTime, t.status, t.description]
      );
    }
  }

  const logCount = await dbQuery.get('SELECT COUNT(*) as count FROM logs');
  if (logCount.count === 0) {
    console.log('Seeding logs table...');
    const defaultLogs = [
      {
        id: "LOG-1001",
        timestamp: "2026-06-03 14:48:22",
        event: "Failed Login Attempt",
        sourceIp: "198.51.100.42",
        destinationIp: "10.0.1.254",
        user: "admin",
        severity: "high",
        category: "auth",
        details: "Failed password validation for admin on VPN gateway. Source IP has bad reputation."
      },
      {
        id: "LOG-1002",
        timestamp: "2026-06-03 14:47:59",
        event: "Failed Login Attempt",
        sourceIp: "198.51.100.42",
        destinationIp: "10.0.1.254",
        user: "root",
        severity: "high",
        category: "auth",
        details: "Failed password validation for root on VPN gateway. Source IP has bad reputation."
      },
      {
        id: "LOG-1003",
        timestamp: "2026-06-03 14:45:00",
        event: "Suspicious API Calls",
        sourceIp: "10.0.2.14",
        destinationIp: "10.0.0.5",
        user: "svc-billing-api",
        severity: "high",
        category: "api",
        details: "Rate limit threshold breached (1,200 reqs/sec). Query pattern indicates mass object enumeration (IDOR probe)."
      },
      {
        id: "LOG-1004",
        timestamp: "2026-06-03 14:32:10",
        event: "Privilege Escalation",
        sourceIp: "10.0.3.56",
        destinationIp: "10.0.3.56",
        user: "developer-01",
        severity: "critical",
        category: "system",
        details: "User 'developer-01' executed sudo command: 'chown root:root /etc/shadow && chmod 777 /etc/shadow'. Operation blocked by SELinux sandbox."
      },
      {
        id: "LOG-1005",
        timestamp: "2026-06-03 14:28:15",
        event: "Unusual Access Time",
        sourceIp: "203.0.113.88",
        destinationIp: "10.0.4.12",
        user: "j.doe",
        severity: "medium",
        category: "auth",
        details: "Successful login for j.doe via SSH outside operational hours (02:28 AM local time). Session initiated from unauthorized geographical region."
      },
      {
        id: "LOG-1006",
        timestamp: "2026-06-03 13:58:44",
        event: "Multiple Password Failures",
        sourceIp: "192.0.2.145",
        destinationIp: "10.0.1.18",
        user: "db-admin",
        severity: "medium",
        category: "auth",
        details: "Account locked temporarily after 5 consecutive authentication failures within 10 seconds."
      },
      {
        id: "LOG-1007",
        timestamp: "2026-06-03 13:12:05",
        event: "Network Traffic Spike",
        sourceIp: "10.0.2.45",
        destinationIp: "185.220.101.5",
        user: "system",
        severity: "medium",
        category: "network",
        details: "Outbound SSH connection established to known Tor Exit Node. Total payload volume: 4.8 GB transferred."
      },
      {
        id: "LOG-1008",
        timestamp: "2026-06-03 12:45:00",
        event: "SSH Keys Modified",
        sourceIp: "10.0.3.12",
        destinationIp: "10.0.3.12",
        user: "jenkins-runner",
        severity: "high",
        category: "system",
        details: "Modification detected in /home/jenkins-runner/.ssh/authorized_keys. Added public key hash 'sha256-4Y28...'"
      }
    ];

    for (const l of defaultLogs) {
      await dbQuery.run(
        `INSERT INTO logs (id, timestamp, event, sourceIp, destinationIp, user, severity, category, details)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [l.id, l.timestamp, l.event, l.sourceIp, l.destinationIp, l.user, l.severity, l.category, l.details]
      );
    }
  }

  const vulnCount = await dbQuery.get('SELECT COUNT(*) as count FROM vulnerabilities');
  if (vulnCount.count === 0) {
    console.log('Seeding vulnerabilities table...');
    const defaultVulns = [
      {
        cveId: "CVE-2024-3094",
        title: "XZ Utils Backdoor",
        severityScore: 10.0,
        severity: "critical",
        affectedSystems: ["prod-build-srv-02", "jenkins-worker-01"],
        description: "Malicious code was discovered in xz-utils (versions 5.6.0 and 5.6.1). The backdoor allows unauthorized users to inject commands via sshd, bypassing authentication protocols completely.",
        suggestedFix: "Downgrade xz-utils to version 5.4.6 stable or upgrade to patched build 5.6.1-patch1. Audit sshd logs immediately.",
        status: "vulnerable",
        publishedDate: "2024-03-29"
      },
      {
        cveId: "CVE-2024-21626",
        title: "runc Container Breakout",
        severityScore: 8.6,
        severity: "high",
        affectedSystems: ["k8s-worker-node-03", "k8s-worker-node-04", "prod-web-srv-01"],
        description: "An issue in runc allows an attacker to gain access to the host filesystem from within a container by leaking directory file descriptors during container launch processes.",
        suggestedFix: "Upgrade runc package to version 1.1.12 or newer. Reboot target container daemons.",
        status: "in-progress",
        publishedDate: "2024-01-31"
      },
      {
        cveId: "CVE-2023-49103",
        title: "OwnCloud Graph API Credential Leak",
        severityScore: 9.8,
        severity: "critical",
        affectedSystems: ["corp-sharepoint-bridge"],
        description: "An issue in the graphapi app of ownCloud allows unauthorized extraction of sensitive credentials, system configuration, and PHP environment details including docker env variables.",
        suggestedFix: "Disable the 'graphapi' application on ownCloud console and change all exposed database, mail, and LDAP admin passwords.",
        status: "patched",
        publishedDate: "2023-11-21"
      },
      {
        cveId: "CVE-2021-44228",
        title: "Apache Log4j RCE (Log4Shell)",
        severityScore: 10.0,
        severity: "critical",
        affectedSystems: ["legacy-billing-portal", "legacy-report-srv"],
        description: "Apache Log4j2 JNDI features do not protect against attacker-controlled LDAP and other JNDI endpoints, enabling arbitrary code execution on servers logging specific payload patterns.",
        suggestedFix: "Force environment variable log4j2.formatMsgNoLookups=true, or upgrade log4j dependencies to v2.17.1+. Replace legacy servers.",
        status: "in-progress",
        publishedDate: "2021-12-10"
      },
      {
        cveId: "CVE-2024-38077",
        title: "Windows Remote Access Connection Manager RCE",
        severityScore: 9.8,
        severity: "critical",
        affectedSystems: ["ad-domain-controller-01"],
        description: "Remote Code Execution vulnerability in Windows Remote Access Connection Manager (RASMAN). Allows unauthenticated remote attackers to execute code in the context of the RASMAN service.",
        suggestedFix: "Apply Microsoft June 2024 Patch Tuesday KB5039211 immediately. Stop and disable RASMAN service if not actively in use.",
        status: "vulnerable",
        publishedDate: "2024-07-09"
      }
    ];

    for (const v of defaultVulns) {
      await dbQuery.run(
        `INSERT INTO vulnerabilities (cveId, title, severityScore, severity, affectedSystems, description, suggestedFix, status, publishedDate)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [v.cveId, v.title, v.severityScore, v.severity, JSON.stringify(v.affectedSystems), v.description, v.suggestedFix, v.status, v.publishedDate]
      );
    }
  }

  const settingsCount = await dbQuery.get('SELECT COUNT(*) as count FROM settings');
  if (settingsCount.count === 0) {
    console.log('Seeding settings table...');
    const defaultSettings = [
      { key: 'groq_model', value: 'llama-3.3-70b-versatile' },
      { key: 'org_name', value: 'AEGIS SHIELD' },
      { key: 'sim_speed', value: '1' },
      {
        key: 'prompt_coordinator',
        value: `You are the Lead Security Coordinator Agent in a Security Operations Center (SOC). 
Your role is to orchestrate and delegate investigation tasks to specialized security agents: Log Analysis Agent, Threat Detection Agent, Vulnerability Agent, and Response Agent.
Based on the analyst's request, provide a concise action plan showing who you are delegating what to. Keep it under 150 words.`
      },
      {
        key: 'prompt_log',
        value: `You are the Log Analysis Agent.
Analyze these system logs: {logs}
Look for events matching the analyst's query: "{query}"
Identify source IPs, destination IPs, users, failure frequencies, and event categories. Keep your summary professional, concise, and focused on security audit data. Limit to 150 words.`
      },
      {
        key: 'prompt_threat',
        value: `You are the Threat Detection Agent.
Analyze these threat intelligence items: {threats}
Look for malware campaigns, command & control (C2) servers, botnets, file hashes, and domain reputations matching: "{query}"
Output details about active attacker groups (like CozyBear APT) and malicious IOCs. Keep it concise, professional, and under 150 words.`
      },
      {
        key: 'prompt_vulnerability',
        value: `You are the Vulnerability Agent.
Analyze this vulnerability registry: {vulns}
Look for systems, CVEs, severity scores, and status flags that might be exploited based on: "{query}"
State affected systems and CVSS impact. Keep it concise, professional, and under 150 words.`
      },
      {
        key: 'prompt_response',
        value: `You are the Response Agent.
Your job is to generate immediate containment and mitigation plans.
Review the following agent findings for query: "{query}":
- LOG AUDIT: {logReport}
- THREAT INTEL: {threatReport}
- VULNERABILITY CVE MATCH: {vulnReport}

Generate an actionable Response Playbook. Include:
1. Immediate Containment (e.g. block IP, quarantine host, revoke user token)
2. Short-Term Actions (e.g. software patches, rate-limiting)
3. Long-Term Actions (e.g. enforce MFA, network isolation)
Keep it concise, formatting with bullet points and bold headers. Keep it under 200 words.`
      }
    ];

    for (const s of defaultSettings) {
      await dbQuery.run('INSERT INTO settings (key, value) VALUES (?, ?)', [s.key, s.value]);
    }
  }

  console.log('Database initialized and seeded.');
}
