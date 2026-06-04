import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShieldAlert, 
  Terminal, 
  AlertTriangle, 
  FileText, 
  Cpu, 
  BarChart3, 
  Settings, 
  Search, 
  Bell, 
  User, 
  ChevronLeft, 
  ChevronRight,
  ShieldAlert as AlertIcon,
  Activity
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  threatLevel: 'critical' | 'high' | 'elevated' | 'normal';
  setThreatLevel: (level: 'critical' | 'high' | 'elevated' | 'normal') => void;
  systemRiskScore: number;
  isDbOnline?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeTab, 
  setActiveTab, 
  threatLevel, 
  setThreatLevel,
  systemRiskScore,
  isDbOnline = false
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showThreatDropdown, setShowThreatDropdown] = useState(false);
  const [orgName, setOrgName] = useState('AEGIS SHIELD');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'threats', label: 'Threat Intelligence', icon: ShieldAlert },
    { id: 'logs', label: 'Security Logs', icon: Terminal },
    { id: 'vulnerabilities', label: 'Vulnerability Center', icon: AlertTriangle },
    { id: 'incidents', label: 'Incident Workspace', icon: FileText },
    { id: 'agents', label: 'Multi-Agent Console', icon: Cpu },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const threatConfig = {
    critical: { label: 'CRITICAL', color: 'text-red-500 bg-red-950/40 border-red-500/30 glow-red' },
    high: { label: 'HIGH', color: 'text-orange-500 bg-orange-950/40 border-orange-500/30 glow-orange' },
    elevated: { label: 'ELEVATED', color: 'text-cyan-400 bg-cyan-950/40 border-cyan-500/30 glow-cyan' },
    normal: { label: 'NORMAL', color: 'text-green-500 bg-green-950/40 border-green-500/30 glow-green' }
  };

  const notificationList = [
    { id: 1, text: "High priority: C2 beaconing detected from VPN Gateway", time: "2 min ago", unread: true },
    { id: 2, text: "New CVE-2024-3094 vulnerability alert issued by CISA", time: "1 hour ago", unread: true },
    { id: 3, text: "Automatic database backup completed successfully", time: "4 hours ago", unread: false }
  ];

  const updateOrgName = () => {
    setOrgName(localStorage.getItem('org_name') || 'AEGIS SHIELD');
  };

  useEffect(() => {
    updateOrgName();
    window.addEventListener('soc-settings-updated', updateOrgName);
    return () => window.removeEventListener('soc-settings-updated', updateOrgName);
  }, []);


  return (
    <div className="flex h-screen bg-[#060813] text-[#e2e8f0] overflow-hidden font-sans bg-grid-pattern scanline-overlay">
      
      {/* LEFT SIDEBAR */}
      <aside 
        className={`flex flex-col bg-cyber-card border-r border-slate-800/80 transition-all duration-300 relative z-30 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* LOGO AREA */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800/80 h-16">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2">
              <div className="relative">
                <AlertIcon className="w-8 h-8 text-cyan-400 animate-cyber-pulse text-glow-cyan" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
                </span>
              </div>
              <div>
                <span className="font-extrabold text-sm tracking-wider text-white uppercase">{orgName}</span>
                <div className="text-[10px] text-cyan-400 font-mono tracking-widest font-semibold text-glow-cyan">SOC PLATFORM</div>
              </div>
            </div>
          ) : (
            <AlertIcon className="w-8 h-8 text-cyan-400 mx-auto text-glow-cyan animate-cyber-pulse" />
          )}

          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/50 hover:text-cyan-400 transition"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 py-4 space-y-1 overflow-y-auto px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
                  isActive 
                    ? 'bg-cyan-950/40 text-cyan-400 border border-cyan-500/30 text-glow-cyan shadow-[0_0_12px_rgba(0,240,255,0.1)]' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/60 border border-transparent'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/4 bottom-1/4 w-0.5 bg-cyan-400 rounded-r shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
                )}
                <Icon className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${
                  isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'
                }`} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* SIDEBAR FOOTER STATS */}
        {!sidebarCollapsed && (
          <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> RISK INDEX</span>
              <span className={`font-bold ${systemRiskScore > 75 ? 'text-red-500' : systemRiskScore > 40 ? 'text-orange-500' : 'text-green-400'}`}>
                {systemRiskScore}%
              </span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-1.5 border border-slate-800 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  systemRiskScore > 75 ? 'bg-red-500' : systemRiskScore > 40 ? 'bg-orange-500' : 'bg-green-400'
                }`}
                style={{ width: `${systemRiskScore}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-500 flex justify-between">
              <span>AGENTS: ACTIVE</span>
              <span>NODE: AMS-02</span>
            </div>
          </div>
        )}
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        
        {/* TOPBAR */}
        <header className="h-16 border-b border-slate-800/80 bg-cyber-card flex items-center justify-between px-6 z-20 relative">
          
          {/* SEARCH & TITLE */}
          <div className="flex items-center gap-6 flex-1 max-w-lg">
            <div className="hidden md:flex items-center text-sm font-semibold tracking-wider text-slate-400 font-mono">
              SEC_CORE // SECURE_ACCESS
            </div>
            <div className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold ${
              isDbOnline 
                ? 'text-green-400 bg-green-950/20 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.05)]' 
                : 'text-orange-400 bg-orange-950/20 border-orange-500/20'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${isDbOnline ? 'bg-green-400' : 'bg-orange-400 animate-ping'}`} />
              DB: {isDbOnline ? 'ONLINE' : 'OFFLINE (SIMULATION)'}
            </div>
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search IOCs, CVEs, logs..."
                className="w-full bg-slate-950/80 border border-slate-800 rounded-lg pl-10 pr-4 py-1.5 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              />
            </div>
          </div>

          {/* RIGHT TOOLS */}
          <div className="flex items-center gap-4">
            
            {/* THREAT LEVEL STATUS PANEL */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowThreatDropdown(!showThreatDropdown);
                  setShowNotifications(false);
                }}
                className={`flex items-center gap-2 border px-3 py-1.5 rounded-lg text-xs font-bold tracking-widest font-mono cursor-pointer transition ${
                  threatConfig[threatLevel].color
                }`}
              >
                <span>THREAT LEVEL:</span>
                <span className="underline decoration-dotted">{threatConfig[threatLevel].label}</span>
              </button>

              {showThreatDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-[#0a0f1e] border border-slate-800 rounded-lg shadow-2xl p-1 z-50">
                  <div className="px-3 py-1.5 text-[10px] font-mono text-slate-500 border-b border-slate-800 mb-1">SET SOC THREAT STATE</div>
                  {(['critical', 'high', 'elevated', 'normal'] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => {
                        setThreatLevel(level);
                        setShowThreatDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded text-xs font-bold tracking-wide font-mono transition-colors hover:bg-slate-900 ${
                        level === 'critical' ? 'text-red-500' :
                        level === 'high' ? 'text-orange-500' :
                        level === 'elevated' ? 'text-cyan-400' : 'text-green-500'
                      }`}
                    >
                      {level.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* NOTIFICATIONS */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowThreatDropdown(false);
                }}
                className="p-2 bg-slate-950/60 border border-slate-800 rounded-lg hover:border-cyan-500/50 hover:text-cyan-400 transition relative"
              >
                <Bell className="w-4.5 h-4.5 text-slate-300 hover:text-cyan-400" />
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-[#0a0f1e] border border-slate-800 rounded-lg shadow-2xl z-50">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800">
                    <span className="text-xs font-bold font-mono">SOC ALERT CENTER</span>
                    <button className="text-[10px] text-cyan-400 hover:underline">Clear all</button>
                  </div>
                  <div className="divide-y divide-slate-850 max-h-64 overflow-y-auto">
                    {notificationList.map((notif) => (
                      <div key={notif.id} className="p-3 hover:bg-slate-900/60 transition cursor-pointer">
                        <div className="flex justify-between items-start mb-1">
                          <p className={`text-xs font-medium ${notif.unread ? 'text-white' : 'text-slate-400'}`}>
                            {notif.text}
                          </p>
                          {notif.unread && (
                            <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full flex-shrink-0 mt-1" />
                          )}
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono">{notif.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* USER PROFILE */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
              <div className="p-1.5 bg-slate-950/60 border border-slate-800 rounded-lg text-cyan-400">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden xl:block text-left">
                <div className="text-xs font-bold text-white">Analyst_092</div>
                <div className="text-[9px] text-slate-500 font-mono uppercase">Level-3 SecOps</div>
              </div>
            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto p-6 bg-radial-gradient from-transparent to-[#030408]">
          {children}
        </main>
      </div>
    </div>
  );
};
