import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Terminal, 
  FileCheck, 
  FolderGit, 
  TrendingUp,
  Globe,
  Server
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { mockThreatFeed, mockSecurityLogs, mockVulnerabilities, ThreatFeedItem, SecurityLog, Vulnerability } from '../data/mockData';
import { getThreats, getLogs, getVulnerabilities } from '../services/api';

interface DashboardOverviewProps {
  threatLevel: 'critical' | 'high' | 'elevated' | 'normal';
  systemRiskScore: number;
  setActiveTab: (tab: string) => void;
  isDbOnline?: boolean;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  threatLevel,
  systemRiskScore,
  setActiveTab,
  isDbOnline = false
}) => {
  const [threats, setThreats] = useState<ThreatFeedItem[]>(mockThreatFeed);
  const [logs, setLogs] = useState<SecurityLog[]>(mockSecurityLogs);
  const [vulns, setVulns] = useState<Vulnerability[]>(mockVulnerabilities);

  useEffect(() => {
    const fetchStats = async () => {
      if (isDbOnline) {
        try {
          const [tData, lData, vData] = await Promise.all([
            getThreats(),
            getLogs(),
            getVulnerabilities()
          ]);
          setThreats(tData);
          setLogs(lData);
          setVulns(vData);
        } catch (err) {
          console.error("Failed to load dashboard statistics from DB:", err);
        }
      } else {
        setThreats(mockThreatFeed);
        setLogs(mockSecurityLogs);
        setVulns(mockVulnerabilities);
      }
    };
    fetchStats();
  }, [isDbOnline]);

  // Stats derivations
  const activeThreats = threats.filter(t => t.status === 'active').length;
  const criticalVulns = vulns.filter(v => v.severity === 'critical').length;
  const suspiciousLogs = logs.filter(l => l.severity === 'high' || l.severity === 'critical').length;
  const openIncidents = 3;

  // Metric cards config
  const statCards = [
    {
      title: "ACTIVE THREATS",
      value: activeThreats,
      change: "+2 new this hour",
      icon: ShieldAlert,
      themeColor: "pink",
      tab: "threats"
    },
    {
      title: "CRITICAL CVEs",
      value: criticalVulns,
      change: "3 systems exposed",
      icon: AlertTriangle,
      themeColor: "cyan",
      tab: "vulnerabilities"
    },
    {
      title: "SUSPICIOUS LOGS",
      value: suspiciousLogs,
      change: "Last 15 minutes",
      icon: Terminal,
      themeColor: "orange",
      tab: "logs"
    },
    {
      title: "OPEN INCIDENTS",
      value: openIncidents,
      change: "2 under AI review",
      icon: FileCheck,
      themeColor: "green",
      tab: "incidents"
    }
  ];

  // Recharts mock data
  const trendData = [
    { name: '08:00', volume: 12 },
    { name: '10:00', volume: 18 },
    { name: '12:00', volume: 34 },
    { name: '14:00', volume: 55 },
    { name: '16:00', volume: 40 },
    { name: '18:00', volume: 48 },
    { name: '20:00', volume: 62 },
  ];

  const vulnSummaryData = [
    { name: 'Patched', count: vulns.filter(v => v.status === 'patched').length, color: '#39ff14' },
    { name: 'In-Progress', count: vulns.filter(v => v.status === 'in-progress').length, color: '#00f0ff' },
    { name: 'Vulnerable', count: vulns.filter(v => v.status === 'vulnerable').length, color: '#ff2e5c' },
  ];

  // Gauge angle calculations
  // Gauge spans 270 degrees, from -225 to 45
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (systemRiskScore / 100) * circumference * 0.75;

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white m-0">SECURITY OPERATIONS OVERVIEW</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">REAL-TIME MULTI-AGENT THREAT ASSESSMENT PLATFORM</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-mono text-slate-400">
          <Globe className="w-4 h-4 text-cyan-400 animate-spin-slow" />
          <span>GLOBAL INSTANCE ACTIVE // ORG_ID: EG-901</span>
        </div>
      </div>

      {/* RISK SCORE GAUGE & ATTACK SUMMARY HERO PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RISK GAUGE */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-3 left-4 text-[10px] font-mono text-slate-500 tracking-wider">SYSTEM_RISK_SHIELD</div>
          
          <div className="relative w-48 h-48 flex items-center justify-center">
            {/* SVG GAUGE CIRCLE */}
            <svg className="w-full h-full transform -rotate-225" viewBox="0 0 120 120">
              {/* Background Arc */}
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#111528"
                strokeWidth="8"
                strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
                strokeLinecap="round"
              />
              {/* Progress Arc with glow gradient */}
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={`url(#gaugeGrad-${threatLevel})`}
                strokeWidth="8"
                strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
                style={{
                  filter: `drop-shadow(0 0 4px ${
                    threatLevel === 'critical' ? '#ff2e5c' :
                    threatLevel === 'high' ? '#ff8c00' :
                    threatLevel === 'elevated' ? '#00f0ff' : '#39ff14'
                  })`
                }}
              />
              
              <defs>
                <linearGradient id="gaugeGrad-critical" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff8c00" />
                  <stop offset="100%" stopColor="#ff2e5c" />
                </linearGradient>
                <linearGradient id="gaugeGrad-high" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffd700" />
                  <stop offset="100%" stopColor="#ff8c00" />
                </linearGradient>
                <linearGradient id="gaugeGrad-elevated" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00f0ff" />
                  <stop offset="100%" stopColor="#8a2be2" />
                </linearGradient>
                <linearGradient id="gaugeGrad-normal" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00f0ff" />
                  <stop offset="100%" stopColor="#39ff14" />
                </linearGradient>
              </defs>
            </svg>

            {/* Inner text indicators */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`text-5xl font-extrabold tracking-tight ${
                threatLevel === 'critical' ? 'text-red-500 text-glow-red' :
                threatLevel === 'high' ? 'text-orange-500 text-glow-orange' :
                threatLevel === 'elevated' ? 'text-cyan-400 text-glow-cyan' : 'text-green-400 text-glow-green'
              }`}>
                {systemRiskScore}
              </span>
              <span className="text-[10px] font-bold font-mono tracking-widest text-slate-400 mt-1 uppercase">RISK SCORE</span>
              <span className="text-[9px] font-mono text-slate-500 mt-0.5">STATUS: SECURE</span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1.5 text-xs font-mono text-slate-400 text-center">
            <span>SOC STATUS STATE:</span>
            <span className={`font-bold ${
              threatLevel === 'critical' ? 'text-red-500' :
              threatLevel === 'high' ? 'text-orange-500' :
              threatLevel === 'elevated' ? 'text-cyan-400' : 'text-green-400'
            }`}>
              {threatLevel.toUpperCase()} OPERATION
            </span>
          </div>
        </div>

        {/* ATTACK TREND CHART */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden lg:col-span-2">
          <div className="absolute top-3 left-4 text-[10px] font-mono text-slate-500 tracking-wider">ATTACK_VOLUME_24H</div>
          
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Real-Time Threat Detection Trends</h3>
            <span className="flex items-center gap-1 text-[10px] text-green-400 bg-green-950/30 px-2 py-0.5 rounded font-mono border border-green-500/20">
              <TrendingUp className="w-3.5 h-3.5" />
              +14% VS YESTERDAY
            </span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#00f0ff" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#00f0ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  stroke="#475569" 
                  fontSize={9} 
                  fontFamily="Fira Code" 
                  tickLine={false}
                />
                <YAxis 
                  stroke="#475569" 
                  fontSize={9} 
                  fontFamily="Fira Code" 
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0f1e',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontFamily: 'Fira Code',
                    color: '#fff'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="volume" 
                  stroke="#00f0ff" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#areaGrad)" 
                  style={{ filter: 'drop-shadow(0 0 5px rgba(0, 240, 255, 0.4))' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* METRIC STATISTICS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          const bgGlowClass = 
            card.themeColor === 'pink' ? 'border-cyber-pink hover:shadow-[0_0_15px_rgba(255,46,92,0.15)]' :
            card.themeColor === 'cyan' ? 'border-cyber-cyan hover:shadow-[0_0_15px_rgba(0,240,255,0.15)]' :
            card.themeColor === 'orange' ? 'border-cyber-orange hover:shadow-[0_0_15px_rgba(255,140,0,0.15)]' :
            'border-cyber-green hover:shadow-[0_0_15px_rgba(57,255,20,0.15)]';

          const textGlowClass = 
            card.themeColor === 'pink' ? 'text-pink-400 text-glow-pink' :
            card.themeColor === 'cyan' ? 'text-cyan-400 text-glow-cyan' :
            card.themeColor === 'orange' ? 'text-orange-400 text-glow-orange' :
            'text-green-400 text-glow-green';

          return (
            <button
              key={idx}
              onClick={() => setActiveTab(card.tab)}
              className={`text-left bg-cyber-card border rounded-2xl p-5 cursor-pointer transition-all duration-300 transform hover:-translate-y-1 ${bgGlowClass}`}
            >
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400">{card.title}</span>
                <Icon className={`w-5 h-5 ${textGlowClass}`} />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-white">{card.value}</span>
                <span className="text-[10px] font-mono text-slate-500 font-semibold">{card.change}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* LOWER GRID: RECENT ALERTS vs VULNERABILITY CHART */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* RECENT LOG LOGS MINI WINDOW */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl p-6 relative overflow-hidden flex flex-col">
          <div className="absolute top-3 left-4 text-[10px] font-mono text-slate-500 tracking-wider">CRITICAL_EVENT_TICKER</div>
          
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Suspicious Logs Log</h3>
            <button 
              onClick={() => setActiveTab('logs')}
              className="text-[10px] text-cyan-400 hover:underline font-mono"
            >
              Inspect Logs Console &gt;
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[220px] flex-1 pr-1">
            {logs.slice(0, 4).map((log) => (
              <div 
                key={log.id} 
                className="bg-black/40 border border-slate-900/60 rounded-xl p-3 flex gap-3 hover:border-slate-800 transition"
              >
                <div className="flex-shrink-0 mt-0.5">
                  <span className={`flex h-2 w-2 rounded-full ${
                    log.severity === 'critical' ? 'bg-red-500' :
                    log.severity === 'high' ? 'bg-orange-500' :
                    log.severity === 'medium' ? 'bg-cyan-400' : 'bg-green-400'
                  }`} />
                </div>
                <div className="flex-grow min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <span className="text-xs font-bold text-white truncate">{log.event}</span>
                    <span className="text-[9px] font-mono text-slate-500 flex-shrink-0">{log.timestamp.split(' ')[1]}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate">{log.details}</p>
                  <div className="mt-1 flex items-center justify-between text-[8px] font-mono text-slate-500">
                    <span>SRC: {log.sourceIp}</span>
                    <span>DEST: {log.destinationIp}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* VULNERABILITY CENTER SUMMARY CHART */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-3 left-4 text-[10px] font-mono text-slate-500 tracking-wider">CVE_SEVERITY_OVERVIEW</div>
          
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Vulnerabilities Mitigation Status</h3>
            <button 
              onClick={() => setActiveTab('vulnerabilities')}
              className="text-[10px] text-cyan-400 hover:underline font-mono"
            >
              Open Vuln Center &gt;
            </button>
          </div>

          <div className="flex items-center gap-4 flex-1">
            <div className="h-44 w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vulnSummaryData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <XAxis 
                    dataKey="name" 
                    stroke="#475569" 
                    fontSize={9} 
                    fontFamily="Fira Code"
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#475569" 
                    fontSize={9} 
                    fontFamily="Fira Code"
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={30}>
                    {vulnSummaryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="w-1/2 space-y-3 font-mono text-xs">
              {vulnSummaryData.map((entry, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 bg-slate-950/40 rounded border border-slate-900/60">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded" style={{ backgroundColor: entry.color }} />
                    <span className="text-slate-400">{entry.name}</span>
                  </div>
                  <span className="font-bold text-white">{entry.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
