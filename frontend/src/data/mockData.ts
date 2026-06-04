export interface ThreatFeedItem {
  id: string;
  name: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  source: string;
  type: string;
  ioc: string;
  detectionTime: string;
  status: 'active' | 'mitigated' | 'monitoring';
  description: string;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  event: string;
  sourceIp: string;
  destinationIp: string;
  user: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: 'auth' | 'network' | 'api' | 'system';
  details: string;
}

export interface Vulnerability {
  cveId: string;
  title: string;
  severityScore: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  affectedSystems: string[];
  description: string;
  suggestedFix: string;
  status: 'vulnerable' | 'patched' | 'in-progress';
  publishedDate: string;
}

export interface SimulationStep {
  agent: 'coordinator' | 'threat' | 'log' | 'vulnerability' | 'response';
  status: 'thinking' | 'analyzing' | 'responding' | 'completed';
  message: string;
  data?: any;
}

export interface PresetScenario {
  id: string;
  title: string;
  query: string;
  steps: SimulationStep[];
}

export const mockThreatFeed: ThreatFeedItem[] = [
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

export const mockSecurityLogs: SecurityLog[] = [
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

export const mockVulnerabilities: Vulnerability[] = [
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

export const presetScenarios: PresetScenario[] = [
  {
    id: "scen-01",
    title: "Brute Force Attack Investigation",
    query: "Multiple failed login attempts were detected from foreign IP addresses. What should be done?",
    steps: [
      {
        agent: "coordinator",
        status: "thinking",
        message: "Triggering investigation. Parsing query: 'Multiple failed login attempts from foreign IP addresses.' I am delegating logs audit to Log Agent, threat feed matching to Threat Agent, asset vulnerability lookup to Vulnerability Agent, and mitigation steps drafting to Response Agent."
      },
      {
        agent: "log",
        status: "analyzing",
        message: "Scanning security logs in real-time. Located security incident logs: `LOG-1001` and `LOG-1002` targeting `prod-vpn-gateway` (`10.0.1.254`). Source IP `198.51.100.42` executed 142 failed login attempts within 3 minutes targeting user accounts 'admin' and 'root'."
      },
      {
        agent: "threat",
        status: "analyzing",
        message: "Cross-referencing IOCs. Correlated source IP `198.51.100.42` with intelligence feed `TI-001` (CozyBear APT C2 Active Beaconing). This IP has a reputational risk index of 98% and is associated with known brute-force campaigns and botnet command channels."
      },
      {
        agent: "vulnerability",
        status: "analyzing",
        message: "Assessing system vulnerabilities. Checked asset catalog for `prod-vpn-gateway`. The gateway runs firmware v3.4.1 which exhibits medium severity exposure (CVE-2023-4567). Rate-limiting is currently disabled, and Multi-Factor Authentication is not enforced on the administrator portal."
      },
      {
        agent: "response",
        status: "responding",
        message: "Drafting containment actions. Action plan prepared:\n1. **Immediate**: Block source IP `198.51.100.42` on edge firewall rules.\n2. **Immediate**: Temporarily lock username accounts 'admin' and 'root' to prevent further brute-force dictionary permutations.\n3. **Short-term**: Force enable rate-limiting (max 5 failed login attempts per minute per IP) on `prod-vpn-gateway` portal.\n4. **Long-term**: Implement active SAML SSO and enforce mandatory Multi-Factor Authentication (MFA) for all VPN profiles."
      },
      {
        agent: "coordinator",
        status: "completed",
        message: "Consolidating final threat assessment report: Brute-Force Botnet Campaign successfully identified. Target: `prod-vpn-gateway`. Attacker: CozyBear APT IP (`198.51.100.42`). Containment commands transmitted to network edge firewall. Incident mitigated."
      }
    ]
  },
  {
    id: "scen-02",
    title: "XZ Utils Backdoor Exposure Audit",
    query: "Check if CVE-2024-3094 (xz backdoor) is present in our infrastructure.",
    steps: [
      {
        agent: "coordinator",
        status: "thinking",
        message: "Initiating emergency audit for CVE-2024-3094 (xz-utils backdoor). Assigning Vulnerability Agent to sweep asset library, Log Agent to audit sshd access histories, and Response Agent to draft patch scripts."
      },
      {
        agent: "vulnerability",
        status: "analyzing",
        message: "Sweeping system library database. Matching against CVE-2024-3094 indices. Vulnerability detected! Systems `prod-build-srv-02` and `jenkins-worker-01` are operating xz-utils version 5.6.0 (vulnerable build containing the malicious backdoor signature)."
      },
      {
        agent: "log",
        status: "analyzing",
        message: "Analyzing network logs. Audited SSH connections to `prod-build-srv-02` and `jenkins-worker-01` for the past 7 days. Identified 3 inbound SSH connections originating from non-standard developers VPN pool. No remote code execution patterns or anomalous outbound payloads detected."
      },
      {
        agent: "threat",
        status: "analyzing",
        message: "Analyzing threat intelligence reports. Checked CISA and Palo Alto threat feeds. High-priority indicator files and payload patterns mapped. Confirming that the vulnerability (CVE-2024-3094) is highly critical (CVSS 10.0) and could lead to full machine takeover."
      },
      {
        agent: "response",
        status: "responding",
        message: "Creating response playbook:\n1. **Immediate**: Isolate `prod-build-srv-02` and `jenkins-worker-01` from the main network (VM quarantine mode).\n2. **Short-term**: Downgrade the `xz-utils` package on both systems to stable version `5.4.6`, or compile version `5.6.1-patch1` which removes the upstream backdoor code.\n3. **Long-term**: Rotate all SSH server keys, deploy container builds using minimal distroless base images, and verify pipeline checksum integrity."
      },
      {
        agent: "coordinator",
        status: "completed",
        message: "XZ Utils Backdoor Audit completed. Identified two exposed build system servers. VMs have been successfully moved to quarantine VLAN. Mitigation instructions (pkg downgrade) deployed to active Ansible playbooks."
      }
    ]
  },
  {
    id: "scen-03",
    title: "Data Exfiltration and Tor Access",
    query: "Detecting unusual sudo actions and potential privilege escalation on our database servers.",
    steps: [
      {
        agent: "coordinator",
        status: "thinking",
        message: "Scanning system logs for privilege escalation indicators. Assigning Log Agent to audit database shell activities, Threat Agent to inspect IP traffic history, and Response Agent to create an identity containment ticket."
      },
      {
        agent: "log",
        status: "analyzing",
        message: "Reviewing operating system syslogs. Found logs `LOG-1004` (Sudo shell modifications on developer workstation `10.0.3.56`) and `LOG-1007` (SSH tunnel to Tor Exit node `185.220.101.5` from server `10.0.2.45`). Sudo modifications on `developer-01` were blocked by SELinux, but the network spike on `10.0.2.45` shows 4.8 GB transferred."
      },
      {
        agent: "threat",
        status: "analyzing",
        message: "Cross-referencing network indicators. Dest IP `185.220.101.5` is active in AlienVault OTX (Mirai Botnet Scanner Wave & Tor router). Threat category: Anonymizer / Data Exfiltration. Confirmed high probability of active exfiltration session routing database backups."
      },
      {
        agent: "vulnerability",
        status: "analyzing",
        message: "Checking database servers. Database host `10.0.2.45` is vulnerable to a secondary local privilege escalation flaw. It appears the attacker bypassed authentication via a leaked session token in Jenkins console logs, then established a persistent SSH tunnel."
      },
      {
        agent: "response",
        status: "responding",
        message: "Triggering incident containment:\n1. **Immediate**: Revoke developer credential tokens and Jenkins runner keys.\n2. **Immediate**: Terminate active network sockets to IP `185.220.101.5` and block the IP at edge routers.\n3. **Short-term**: Re-image server `10.0.2.45` and restore databases from known clean backups.\n4. **Long-term**: Restrict outbound database server traffic. Databases should only talk to frontend app subnets and never resolve raw external internet domains."
      },
      {
        agent: "coordinator",
        status: "completed",
        message: "Data Exfiltration event resolved. Active outbound connection killed. Affected host has been shut down for forensic analysis. Firewall rules updated to block all Tor nodes. Incident response team notified."
      }
    ]
  }
];
