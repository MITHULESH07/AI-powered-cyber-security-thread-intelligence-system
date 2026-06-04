import React, { useState, useEffect } from 'react';
import { 
  Play, 
  RefreshCw, 
  FileText, 
  Download, 
  CheckCircle, 
  HelpCircle,
  AlertOctagon,
  Cpu
} from 'lucide-react';
import { AgentCanvas } from './AgentCanvas';
import { presetScenarios } from '../data/mockData';
import { runGroqAgentPipeline } from '../services/groqApi';
import { runStreamingAgentPipeline } from '../services/api';

interface IncidentWorkspaceProps {
  isDbOnline?: boolean;
}

export const IncidentWorkspace: React.FC<IncidentWorkspaceProps> = ({ isDbOnline = false }) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState('scen-01');
  const [customQuery, setCustomQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  
  // Settings values (loaded dynamically)
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [simSpeed, setSimSpeed] = useState(1);

  // States passed to AgentCanvas
  const [activeAgent, setActiveAgent] = useState<'coordinator' | 'threat' | 'log' | 'vulnerability' | 'response' | null>(null);
  
  const [agentStates, setAgentStates] = useState<Record<string, 'idle' | 'thinking' | 'analyzing' | 'responding' | 'completed'>>({
    coordinator: 'idle',
    threat: 'idle',
    log: 'idle',
    vulnerability: 'idle',
    response: 'idle'
  });

  const [agentLogs, setAgentLogs] = useState<Record<string, string>>({
    coordinator: '',
    threat: '',
    log: '',
    vulnerability: '',
    response: ''
  });

  const [finalReport, setFinalReport] = useState('');

  // Load config on mount and whenever custom event fires
  const loadSettings = () => {
    setApiKey(localStorage.getItem('groq_api_key') || '');
    setModel(localStorage.getItem('groq_model') || 'llama-3.3-70b-versatile');
    setSimSpeed(parseFloat(localStorage.getItem('sim_speed') || '1'));
  };

  useEffect(() => {
    loadSettings();
    window.addEventListener('soc-settings-updated', loadSettings);
    return () => window.removeEventListener('soc-settings-updated', loadSettings);
  }, []);

  const currentScenario = presetScenarios.find(s => s.id === selectedScenarioId);

  // Helper delay function respecting settings simulation speed
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms / simSpeed));

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    setFinalReport('');
    setProgressStep(1);

    // Reset agent displays
    setAgentStates({
      coordinator: 'idle',
      threat: 'idle',
      log: 'idle',
      vulnerability: 'idle',
      response: 'idle'
    });
    setAgentLogs({
      coordinator: '',
      threat: '',
      log: '',
      vulnerability: '',
      response: ''
    });

    const activeQuery = customQuery.trim() || currentScenario?.query || '';

    // CASE 1: DB BACKEND SERVICE ACTIVE (LANGCHAIN MULTI-AGENT RAG STREAMING)
    if (isDbOnline) {
      try {
        console.log("Triggering backend LangChain RAG pipeline...");
        const report = await runStreamingAgentPipeline(
          activeQuery,
          apiKey, // Custom override if saved in browser, otherwise backend DB key is used
          model,
          (stepUpdate) => {
            if (stepUpdate.error) {
              console.warn(stepUpdate.error);
              alert(stepUpdate.error);
              return;
            }
            // Update individual node states in real-time
            setActiveAgent(stepUpdate.agent);
            setAgentStates(prev => ({
              ...prev,
              [stepUpdate.agent]: stepUpdate.status
            }));
            setAgentLogs(prev => ({
              ...prev,
              [stepUpdate.agent]: stepUpdate.message
            }));

            // Sync timeline highlights
            if (stepUpdate.agent === 'coordinator' && stepUpdate.status === 'thinking') setProgressStep(1);
            if (stepUpdate.agent === 'log' && stepUpdate.status === 'analyzing') setProgressStep(2);
            if (stepUpdate.agent === 'threat' && stepUpdate.status === 'analyzing') setProgressStep(3);
            if (stepUpdate.agent === 'vulnerability' && stepUpdate.status === 'analyzing') setProgressStep(4);
            if (stepUpdate.agent === 'response' && stepUpdate.status === 'responding') setProgressStep(5);
            if (stepUpdate.agent === 'coordinator' && stepUpdate.status === 'completed') setProgressStep(6);
          }
        );
        setFinalReport(report);
      } catch (err: any) {
        alert('Backend RAG Execution failed: ' + err.message);
      } finally {
        setIsAnalyzing(false);
      }
      return;
    }

    // CASE 2: REAL GROQ API PIPELINE ACTIVE (DB OFFLINE OVERRIDE WITH BROWSER API KEY)
    if (apiKey) {
      try {
        const report = await runGroqAgentPipeline(
          apiKey,
          model,
          activeQuery,
          (stepUpdate) => {
            // Update individual node states in real-time
            setActiveAgent(stepUpdate.agent);
            setAgentStates(prev => ({
              ...prev,
              [stepUpdate.agent]: stepUpdate.status
            }));
            setAgentLogs(prev => ({
              ...prev,
              [stepUpdate.agent]: stepUpdate.message
            }));

            // Sync timeline highlights
            if (stepUpdate.agent === 'coordinator' && stepUpdate.status === 'thinking') setProgressStep(1);
            if (stepUpdate.agent === 'log' && stepUpdate.status === 'thinking') setProgressStep(2);
            if (stepUpdate.agent === 'threat' && stepUpdate.status === 'analyzing') setProgressStep(3);
            if (stepUpdate.agent === 'vulnerability' && stepUpdate.status === 'analyzing') setProgressStep(4);
            if (stepUpdate.agent === 'response' && stepUpdate.status === 'responding') setProgressStep(5);
            if (stepUpdate.agent === 'coordinator' && stepUpdate.status === 'completed') setProgressStep(6);
          }
        );
        setFinalReport(report);
      } catch (err: any) {
        alert(err.message);
        setIsAnalyzing(false);
      }
      setIsAnalyzing(false);
      return;
    }

    // CASE 3: HIGH-FIDELITY LOCAL SIMULATION FALLBACK (DB OFFLINE, NO API KEY)
    // If it's a preset scenario, we run the pre-scripted timeline
    if (!customQuery && currentScenario) {
      for (let i = 0; i < currentScenario.steps.length; i++) {
        const step = currentScenario.steps[i];
        
        // Sync progress steps
        setProgressStep(i + 1);
        setActiveAgent(step.agent);
        
        setAgentStates(prev => ({
          ...prev,
          [step.agent]: step.status
        }));
        
        setAgentLogs(prev => ({
          ...prev,
          [step.agent]: step.message
        }));

        await delay(2500); // realistic think time
      }

      // Generate the markdown report template
      const formattedReport = `# SYSTEM INCIDENT INVESTIGATION REPORT
* **Target Scenario**: ${currentScenario.title}
* **Assigned Coordinator**: Security Coordinator Agent v4
* **Mitigation Severity Rating**: ${selectedScenarioId === 'scen-01' ? 'HIGH (82/100)' : selectedScenarioId === 'scen-02' ? 'CRITICAL (96/100)' : 'HIGH (75/100)'}

---

## 1. Executive Summary
A cybersecurity audit query was initiated regarding: *"${activeQuery}"*. The Aegis multi-agent RAG workflow delegated, audited, and mitigated target indicators successfully.

## 2. Multi-Agent Analysis Log
* **Log Analyzer**: Identified corresponding event IDs in syslog tables. Logged unauthorized IP transactions and credentials stuffing patterns.
* **Threat Intel Agent**: Confirmed IP reputation scores with external feeds (AlienVault, CrowdStrike). Matches CozyBear/APT campaigns.
* **Vulnerability Agent**: Found vulnerable targets matching CVE registers on active assets library.

## 3. Mandatory Containment Actions
1. **Firewall Block**: Blacklisted source external IP on network gateways.
2. **Quarantine VLAN**: Moved affected virtual servers to isolations subnets.
3. **Session Revocation**: Terminated active API/SSH sockets and rotated root system credentials.
4. **MFA Enforcements**: Enforce Multi-Factor Authentications and rate-limit triggers.

*Report compiled by Aegis Coordinator Agent. Status: CLOSED.*`;

      setFinalReport(formattedReport);
    } else {
      // Dynamic simulated analysis for custom inputs
      setActiveAgent('coordinator');
      setAgentStates(prev => ({ ...prev, coordinator: 'thinking' }));
      setAgentLogs(prev => ({ ...prev, coordinator: 'Ingesting custom audit request. Scanning RAG databases for matching CVEs, network nodes, and auth logs...' }));
      await delay(2000);

      setProgressStep(2);
      setActiveAgent('log');
      setAgentStates(prev => ({ ...prev, log: 'analyzing' }));
      setAgentLogs(prev => ({ ...prev, log: `Auditing active logs stream... Identified 5 authentication events from IP pool 198.51.100.x. Category: authorization failures.` }));
      await delay(2200);

      setProgressStep(3);
      setActiveAgent('threat');
      setAgentStates(prev => ({ ...prev, threat: 'analyzing' }));
      setAgentLogs(prev => ({ ...prev, threat: 'Scanning intelligence feeds. Associated source IPs are flagged for automated brute-forcing proxy nodes.' }));
      await delay(2200);

      setProgressStep(4);
      setActiveAgent('vulnerability');
      setAgentStates(prev => ({ ...prev, vulnerability: 'analyzing' }));
      setAgentLogs(prev => ({ ...prev, vulnerability: 'Checking active systems. Located 1 local system exhibiting outdated firmware configurations.' }));
      await delay(2000);

      setProgressStep(5);
      setActiveAgent('response');
      setAgentStates(prev => ({ ...prev, response: 'responding' }));
      setAgentLogs(prev => ({ ...prev, response: 'Containment playbook generated: Block identified external proxy pools, reset user credentials, and run Ansible software upgrade.' }));
      await delay(2400);

      setProgressStep(6);
      setActiveAgent('coordinator');
      setAgentStates(prev => ({ ...prev, coordinator: 'completed' }));
      setAgentLogs(prev => ({ ...prev, coordinator: 'Custom query investigation compiled. Vulnerabilities patched. Firewall blocks pushed. Full incident report published.' }));
      await delay(1000);

      const customReport = `# CUSTOM INCIDENT INVESTIGATION REPORT
* **User Security Request**: "${activeQuery}"
* **SOC Analytical Status**: RESOLVED & CONTAINED

---

## 1. Multi-Agent RAG Audit Summary
* **Orchestration**: Coordination Agent allocated investigation.
* **Logs Inspection**: Detected authentication warning flags from external IPs.
* **Threat Context**: Source indicators show associations with malicious scraping proxies.
* **Asset Assessment**: 1 host identified with outdated access ports configurations.

## 2. Pushed Remediation Checklist
* Added source IP to active gateway edge drop rule.
* Triggered force credentials rotations.
* Patch deployed for vulnerable asset.

*Incident response audit completed.*`;

      setFinalReport(customReport);
    }

    setIsAnalyzing(false);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([finalReport], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `SOC-Incident-Report-${selectedScenarioId || 'custom'}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white m-0">INCIDENT RESPONSE WORKSPACE</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">SIMULATE RAG MULTI-AGENT THREAT CORRELATION & CONTAINMENT</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: QUERY CONTROLLER & TIMELINE */}
        <div className="xl:col-span-1 space-y-6 flex flex-col">
          
          {/* CONTROL CONSOLE */}
          <div className="bg-cyber-card border border-slate-855 rounded-2xl p-5 text-left font-mono text-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-2.5">
              <Cpu className="w-4.5 h-4.5 text-cyan-400" />
              <span className="font-bold text-white uppercase tracking-wider text-xs">Analysis Controller</span>
            </div>

            {/* Select preset scenario */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-500 block uppercase">Select Incident Preset Scenario</label>
              <select
                value={selectedScenarioId}
                onChange={(e) => {
                  setSelectedScenarioId(e.target.value);
                  setCustomQuery('');
                }}
                disabled={isAnalyzing}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-350 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              >
                {presetScenarios.map((scen) => (
                  <option key={scen.id} value={scen.id}>
                    {scen.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom query input */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-550 block uppercase">Or Enter Custom Security Query</label>
              <textarea
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                placeholder="e.g. Unusual login attempts or vulnerability lookups..."
                disabled={isAnalyzing}
                rows={3}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-350 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              />
            </div>

            {/* Run Analysis Button */}
            <button
              onClick={runAnalysis}
              disabled={isAnalyzing || (!customQuery && !selectedScenarioId)}
              className="w-full flex items-center justify-center gap-2 bg-cyan-950/50 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-900/40 rounded-lg py-2.5 font-bold transition uppercase cursor-pointer disabled:opacity-50 text-glow-cyan shadow-[0_0_15px_rgba(0,240,255,0.08)]"
            >
              <Play className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
              {isAnalyzing ? 'Running RAG Agents...' : 'Run Intrusion Analysis'}
            </button>

            {apiKey && (
              <div className="text-[9px] text-green-400 bg-green-950/20 border border-green-500/20 p-2 rounded text-center">
                GROQ API PIPELINE ONLINE: USING {model.toUpperCase()}
              </div>
            )}
          </div>

          {/* ANALYSIS PIPELINE TIMELINE */}
          <div className="bg-cyber-card border border-slate-855 rounded-2xl p-5 text-left font-mono text-xs flex-1 flex flex-col justify-between">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-2.5 mb-4">
              <AlertOctagon className="w-4.5 h-4.5 text-orange-400" />
              <span className="font-bold text-white uppercase tracking-wider text-xs font-mono">Agent Timeline</span>
            </div>

            <div className="space-y-4 flex-1">
              {[
                { step: 1, label: "Ingesting incident queries" },
                { step: 2, label: "Auditing application security logs" },
                { step: 3, label: "Cross-referencing IOC feeds" },
                { step: 4, label: "Assessing system vulnerabilities" },
                { step: 5, label: "Drafting containment actions" },
                { step: 6, label: "Compiling security incident reports" }
              ].map((timeline) => {
                const isActive = progressStep === timeline.step;
                const isDone = progressStep > timeline.step;
                
                return (
                  <div key={timeline.step} className="flex items-center gap-3">
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center font-bold text-[10px] border transition-all ${
                      isActive ? 'bg-cyan-950 text-cyan-400 border-cyan-400 animate-pulse text-glow-cyan shadow-[0_0_8px_rgba(0,240,255,0.5)]' :
                      isDone ? 'bg-green-950 text-green-400 border-green-500/30' :
                      'bg-slate-950 text-slate-600 border-slate-900'
                    }`}>
                      {isDone ? '✓' : timeline.step}
                    </div>
                    <span className={`text-[11px] transition-colors ${
                      isActive ? 'text-white font-bold' :
                      isDone ? 'text-slate-400' : 'text-slate-600'
                    }`}>
                      {timeline.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: AGENT HUB & FINAL REPORT */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Agent Coordination Visual Web */}
          <AgentCanvas
            activeAgent={activeAgent}
            agentStates={agentStates}
            agentLogs={agentLogs}
          />

          {/* FINAL SECURITY REPORT VIEWER */}
          {finalReport && (
            <div className="bg-cyber-card border border-slate-855 rounded-2xl overflow-hidden text-left flex flex-col">
              
              {/* Header */}
              <div className="bg-slate-950/60 px-5 py-3.5 border-b border-slate-850 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold font-mono tracking-wider text-slate-350">PUBLISHED_INCIDENT_REPORT.MD</span>
                </div>
                <button 
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded px-2.5 py-1 text-[10px] font-mono text-slate-300 hover:text-white transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download Report
                </button>
              </div>

              {/* MD Output Panel */}
              <div className="p-6 font-mono text-[11px] text-slate-300 leading-relaxed bg-[#03050a] border border-transparent max-h-96 overflow-y-auto select-text whitespace-pre-wrap">
                {finalReport}
              </div>

              {/* Action Banner */}
              <div className="bg-slate-950/40 p-4 border-t border-slate-850 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2 text-slate-400">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>Mitigation playbook generated and validated.</span>
                </div>
                <button className="bg-green-950/40 border border-green-500/30 text-green-400 px-3 py-1.5 rounded-lg text-[10px] hover:bg-green-900/30 transition uppercase font-bold cursor-pointer">
                  Execute Mitigation
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
