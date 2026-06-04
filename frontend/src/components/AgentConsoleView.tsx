import React, { useState, useEffect } from 'react';
import { AgentCanvas } from './AgentCanvas';
import { Cpu, Terminal, Shield, RefreshCw } from 'lucide-react';

export const AgentConsoleView: React.FC = () => {
  const [activeLogs, setActiveLogs] = useState<string[]>([
    "[14:50:00] [SYSTEM] Aegis Multi-Agent Daemon v1.2.0 initialized.",
    "[14:50:02] [COORDINATOR] HEARTBEAT: LogAgent, ThreatAgent, VulnAgent, ResponseAgent online.",
    "[14:50:05] [THREAT] Syncing external feeds from CrowdStrike Falcon... OK.",
    "[14:50:10] [LOG] Sweeping auth table - No anomalies detected (0.04s)."
  ]);

  // Periodic log simulator for dynamic dashboard effect
  useEffect(() => {
    const mockMsgs = [
      "[THREAT] Cron trigger: Syncing AlienVault OTX feeds...",
      "[LOG] Auditing edge proxy connection pools - Safe.",
      "[VULNERABILITY] DB Sync: CVSS vulnerability list updated.",
      "[COORDINATOR] Running background diagnostic - Nodes active.",
      "[RESPONSE] Port scan containment policy updated.",
      "[LOG] Sudo monitor daemon: no privilege escalation found.",
      "[THREAT] Indicators of compromise database: 1,482 records indexed.",
      "[COORDINATOR] System risk audit cycle: Risk score at 34%."
    ];

    const interval = setInterval(() => {
      const time = new Date().toLocaleTimeString();
      const randMsg = mockMsgs[Math.floor(Math.random() * mockMsgs.length)];
      setActiveLogs(prev => [...prev.slice(-15), `[${time}] ${randMsg}`]);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Static/mock agent system parameters
  const agentDetails = [
    { name: "Coordinator", status: "Active", load: "14%", ping: "2ms", memory: "1.2GB", color: "text-purple-400" },
    { name: "Threat Intel", status: "Active", load: "28%", ping: "15ms", memory: "2.4GB", color: "text-pink-400" },
    { name: "Log Analyzer", status: "Active", load: "42%", ping: "8ms", memory: "3.1GB", color: "text-orange-400" },
    { name: "Vulnerability", status: "Active", load: "18%", ping: "12ms", memory: "1.8GB", color: "text-cyan-400" },
    { name: "Responder", status: "Active", load: "8%", ping: "4ms", memory: "850MB", color: "text-green-400" }
  ];

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white m-0">MULTI-AGENT COORDINATION CONSOLE</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">REAL-TIME DAEMON LOGS & CPU/RAM NODE METRICS</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* AGENTS DIAGNOSTIC CARDS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-cyber-card border border-slate-850 rounded-2xl p-5 space-y-4 text-left font-mono text-xs">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-2.5">
              <Cpu className="w-4.5 h-4.5 text-cyan-400" />
              <span className="font-bold text-white uppercase tracking-wider text-xs">Agent Nodes Status</span>
            </div>

            <div className="space-y-3.5">
              {agentDetails.map((agent, idx) => (
                <div key={idx} className="bg-slate-950/60 p-3 rounded-xl border border-slate-900 flex justify-between items-center">
                  <div>
                    <span className={`font-bold text-xs uppercase ${agent.color}`}>{agent.name} Node</span>
                    <div className="flex items-center gap-2 mt-1 text-[9px] text-slate-500">
                      <span>LOAD: {agent.load}</span>
                      <span>•</span>
                      <span>PING: {agent.ping}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-green-400 bg-green-950/20 px-2 py-0.5 rounded border border-green-500/20 uppercase">
                      {agent.status}
                    </span>
                    <div className="text-[9px] text-slate-500 mt-1">RAM: {agent.memory}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* INTER-AGENT TTY CONSOLE */}
          <div className="bg-cyber-card border border-slate-850 rounded-2xl p-5 space-y-4 text-left font-mono text-xs h-[230px] flex flex-col">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-2.5">
              <Terminal className="w-4.5 h-4.5 text-orange-400" />
              <span className="font-bold text-white uppercase tracking-wider text-xs">Aegis Background Heartbeats</span>
            </div>

            <div className="flex-1 overflow-y-auto bg-black/50 p-3 rounded-xl border border-slate-900 text-[9px] text-slate-400 leading-normal space-y-1">
              {activeLogs.map((log, idx) => (
                <div key={idx} className="truncate select-text">{log}</div>
              ))}
              <div className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 bg-green-400 rounded-full animate-ping" />
                <span className="text-slate-600">Active telemetry connection...</span>
              </div>
            </div>
          </div>

        </div>

        {/* AGENTS CANVAS VISUAL HUB */}
        <div className="lg:col-span-2">
          <AgentCanvas
            activeAgent={null}
            agentStates={{
              coordinator: 'completed',
              threat: 'completed',
              log: 'completed',
              vulnerability: 'completed',
              response: 'completed'
            }}
            agentLogs={{
              coordinator: 'Monitoring active threats telemetry loops...',
              threat: 'Correlating threat vectors, 0 critical alerts active.',
              log: 'Auditing secure shell nodes...',
              vulnerability: 'Indexing host CVEs registers.',
              response: 'Containment actions standby.'
            }}
          />
        </div>

      </div>

    </div>
  );
};
