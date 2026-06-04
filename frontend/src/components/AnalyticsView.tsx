import React from 'react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { BarChart3, TrendingUp, Shield, Activity, RefreshCw } from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  // Threat Trend Data (Weekly)
  const threatTrendsData = [
    { day: 'Mon', externalThreats: 42, internalThreats: 12 },
    { day: 'Tue', externalThreats: 58, internalThreats: 18 },
    { day: 'Wed', externalThreats: 85, internalThreats: 15 },
    { day: 'Thu', externalThreats: 56, internalThreats: 22 },
    { day: 'Fri', externalThreats: 90, internalThreats: 28 },
    { day: 'Sat', externalThreats: 45, internalThreats: 10 },
    { day: 'Sun', externalThreats: 38, internalThreats: 8 },
  ];

  // Attack Types Distribution
  const attackTypesData = [
    { name: 'Brute Force', count: 185, fill: '#ff8c00' },
    { name: 'Phishing', count: 120, fill: '#8a2be2' },
    { name: 'Exfiltration', count: 65, fill: '#ff2e5c' },
    { name: 'API Injection', count: 95, fill: '#00f0ff' },
    { name: 'DDoS Scans', count: 240, fill: '#39ff14' },
  ];

  // Vulnerability Distribution by System Layer
  const vulnLayerData = [
    { name: 'OS/Firmware', value: 35, color: '#ff2e5c' },
    { name: 'Database', value: 20, color: '#ff8c00' },
    { name: 'API/Web App', value: 30, color: '#00f0ff' },
    { name: 'CI/CD Pipelines', value: 15, color: '#39ff14' },
  ];

  // Incident Resolution Rate (Average mins to resolve)
  const resolutionRateData = [
    { month: 'Jan', manualMins: 140, aiMins: 35 },
    { month: 'Feb', manualMins: 130, aiMins: 28 },
    { month: 'Mar', manualMins: 155, aiMins: 22 },
    { month: 'Apr', manualMins: 120, aiMins: 18 },
    { month: 'May', manualMins: 145, aiMins: 12 },
    { month: 'Jun', manualMins: 135, aiMins: 9 },
  ];

  // Risk Score Over Time
  const riskHistoryData = [
    { date: '05/27', score: 32 },
    { date: '05/28', score: 45 },
    { date: '05/29', score: 88 }, // peak event day
    { date: '05/30', score: 55 },
    { date: '05/31', score: 40 },
    { date: '06/01', score: 28 },
    { date: '06/02', score: 48 },
    { date: '06/03', score: 68 }, // today
  ];

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white m-0">SOC ANALYTICS & INSIGHTS</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">HISTORICAL GRAPH REPORTS & AI MITIGATION VELOCITY</p>
        </div>
        <button className="flex items-center gap-2 bg-slate-950/80 hover:bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-300 transition">
          <RefreshCw className="w-4 h-4 text-cyan-400" />
          <span>RELOAD REPORT DATA</span>
        </button>
      </div>

      {/* TOP ROW: HISTORICAL TRENDS & RISK HISTORIES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Threat Volumes Area Chart */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-3 left-4 text-[10px] font-mono text-slate-500 tracking-wider">THREAT_INTENSITY_WEEK</div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Weekly Threat Ingestion Volumes</h3>
            <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5 text-cyan-400" /> Web vs Network</span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={threatTrendsData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid stroke="#161b33" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#475569" fontSize={9} fontFamily="Fira Code" tickLine={false} />
                <YAxis stroke="#475569" fontSize={9} fontFamily="Fira Code" tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0a0f1e', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'Fira Code', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'Fira Code', paddingTop: '10px' }} />
                <Area type="monotone" name="External (APT/Botnets)" dataKey="externalThreats" stroke="#ff2e5c" fillOpacity={0.15} fill="#ff2e5c" />
                <Area type="monotone" name="Internal (API/Auth)" dataKey="internalThreats" stroke="#00f0ff" fillOpacity={0.1} fill="#00f0ff" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Score Over Time Line Chart */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-3 left-4 text-[10px] font-mono text-slate-500 tracking-wider">SYSTEM_RISK_INDEX_30D</div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">System Risk Score Timeline</h3>
            <span className="text-[10px] font-mono text-red-400 bg-red-950/20 border border-red-500/20 px-2 py-0.5 rounded flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" /> PEAK ALERT: 05/29
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={riskHistoryData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid stroke="#161b33" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#475569" fontSize={9} fontFamily="Fira Code" tickLine={false} />
                <YAxis stroke="#475569" fontSize={9} fontFamily="Fira Code" tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0a0f1e', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'Fira Code', color: '#fff' }} />
                <Line type="monotone" name="Risk %" dataKey="score" stroke="#ff8c00" strokeWidth={3} activeDot={{ r: 6 }} style={{ filter: 'drop-shadow(0 0 4px rgba(255,140,0,0.5))' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* LOWER ROW: ATTACK TYPES, LAYER VULNS, AI EFFICIENCIES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Attack Types Bar Chart */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-3 left-4 text-[10px] font-mono text-slate-500 tracking-wider">ATTACK_VEC_STATS</div>
          <div className="mb-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Attack Types Breakdown</h3>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attackTypesData} layout="vertical" margin={{ top: 5, right: 5, left: -15, bottom: 5 }}>
                <XAxis type="number" stroke="#475569" fontSize={9} fontFamily="Fira Code" tickLine={false} />
                <YAxis type="category" dataKey="name" stroke="#475569" fontSize={9} fontFamily="Fira Code" tickLine={false} width={80} />
                <Tooltip contentStyle={{ backgroundColor: '#0a0f1e', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'Fira Code', color: '#fff' }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {attackTypesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Vulnerability Layer Donut Chart */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-3 left-4 text-[10px] font-mono text-slate-500 tracking-wider">LAYER_CVE_SHARE</div>
          <div className="mb-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">CVE Exposure by Layer</h3>
          </div>

          <div className="h-48 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={vulnLayerData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {vulnLayerData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0a0f1e', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'Fira Code', color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
              <span className="text-xs font-bold text-white uppercase">Asset</span>
              <span className="text-[10px] text-slate-550">Vulnerabilities</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[9px] text-slate-400">
            {vulnLayerData.map((layer, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: layer.color }} />
                <span>{layer.name}: {layer.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Agent Resolution Velocity */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-3 left-4 text-[10px] font-mono text-slate-500 tracking-wider">RESOL_VELOCITY_MTTR</div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">AI RAG Mitigations Velocity</h3>
            <span className="text-[9px] font-mono text-green-400 bg-green-950/20 border border-green-500/20 px-1.5 py-0.5 rounded flex items-center gap-1">
              <Activity className="w-3 h-3 animate-pulse" /> -93% MTTR
            </span>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={resolutionRateData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                <CartesianGrid stroke="#161b33" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#475569" fontSize={9} fontFamily="Fira Code" tickLine={false} />
                <YAxis stroke="#475569" fontSize={9} fontFamily="Fira Code" tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0a0f1e', borderColor: '#1e293b', fontSize: '11px', fontFamily: 'Fira Code', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '9px', fontFamily: 'Fira Code', paddingTop: '5px' }} />
                <Line type="monotone" name="Manual Response (Mins)" dataKey="manualMins" stroke="#ff2e5c" strokeWidth={1.5} dot={false} />
                <Line type="monotone" name="Multi-Agent RAG (Mins)" dataKey="aiMins" stroke="#39ff14" strokeWidth={2.5} dot={true} style={{ filter: 'drop-shadow(0 0 3px rgba(57,255,20,0.5))' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
