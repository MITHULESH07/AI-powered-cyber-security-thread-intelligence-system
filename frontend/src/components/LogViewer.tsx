import React, { useState, useEffect } from 'react';
import { 
  Terminal as TerminalIcon, 
  Search, 
  Filter, 
  Activity, 
  ShieldAlert, 
  MapPin, 
  Cpu, 
  ArrowRight,
  Globe,
  Plus,
  Trash2,
  Edit,
  X
} from 'lucide-react';
import { mockSecurityLogs, SecurityLog } from '../data/mockData';
import { getLogs, createLog, updateLog, deleteLog } from '../services/api';

interface LogViewerProps {
  isDbOnline?: boolean;
}

export const LogViewer: React.FC<LogViewerProps> = ({ isDbOnline = false }) => {
  const [logs, setLogs] = useState<SecurityLog[]>(mockSecurityLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'auth' | 'network' | 'api' | 'system'>('all');
  const [selectedLog, setSelectedLog] = useState<SecurityLog | null>(null);
  const [viewMode, setViewMode] = useState<'structured' | 'raw'>('structured');
  const [loading, setLoading] = useState(false);

  // Form modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    event: '',
    sourceIp: '',
    destinationIp: '',
    user: '',
    severity: 'medium' as 'critical' | 'high' | 'medium' | 'low',
    category: 'auth' as 'auth' | 'network' | 'api' | 'system',
    details: ''
  });

  const fetchLogsData = async () => {
    if (isDbOnline) {
      setLoading(true);
      try {
        const data = await getLogs();
        setLogs(data);
      } catch (err) {
        console.error('Failed to fetch logs from DB, falling back to mock:', err);
        setLogs(mockSecurityLogs);
      } finally {
        setLoading(false);
      }
    } else {
      setLogs(mockSecurityLogs);
    }
  };

  useEffect(() => {
    fetchLogsData();
  }, [isDbOnline]);

  const openCreateModal = () => {
    setEditingLogId(null);
    setFormData({
      event: '',
      sourceIp: '',
      destinationIp: '',
      user: '',
      severity: 'medium',
      category: 'auth',
      details: ''
    });
    setShowFormModal(true);
  };

  const openEditModal = (log: SecurityLog) => {
    setEditingLogId(log.id);
    setFormData({
      event: log.event,
      sourceIp: log.sourceIp,
      destinationIp: log.destinationIp,
      user: log.user,
      severity: log.severity,
      category: log.category,
      details: log.details
    });
    setShowFormModal(true);
  };

  const handleDelete = async (id: string, eventName: string) => {
    if (!isDbOnline) {
      alert('Database is offline. CRUD operations are disabled.');
      return;
    }
    if (window.confirm(`Are you sure you want to delete log entry "${eventName}" (${id})?`)) {
      try {
        await deleteLog(id);
        fetchLogsData();
        if (selectedLog?.id === id) {
          setSelectedLog(null);
        }
      } catch (err: any) {
        alert('Error deleting log: ' + err.message);
      }
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDbOnline) {
      alert('Database is offline. CRUD operations are disabled.');
      return;
    }

    try {
      if (editingLogId) {
        await updateLog(editingLogId, formData);
      } else {
        await createLog(formData);
      }
      fetchLogsData();
      setShowFormModal(false);
      setEditingLogId(null);
    } catch (err: any) {
      alert('Error saving log: ' + err.message);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.sourceIp.includes(searchTerm) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === 'all' || log.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-950/40 border-red-500/20';
      case 'high': return 'text-orange-400 bg-orange-950/40 border-orange-500/20';
      case 'medium': return 'text-cyan-400 bg-cyan-950/40 border-cyan-500/20';
      default: return 'text-green-400 bg-green-950/40 border-green-500/20';
    }
  };

  const toRawSyslog = (log: SecurityLog) => {
    const facilityMap = {
      auth: 'SEC-AUTH',
      network: 'NET-TRAFFIC',
      api: 'API-ROUTER',
      system: 'SYS-KERNEL'
    };
    const code = log.severity === 'critical' ? 'ERR' : log.severity === 'high' ? 'WRN' : 'INF';
    return `[${log.timestamp}] host=Aegis-Gateway-${log.category.toUpperCase()} severity=${code} svc=${facilityMap[log.category]}: Event="${log.event}" src=${log.sourceIp} dst=${log.destinationIp} user="${log.user}" details="${log.details}"`;
  };

  // Mock geo details for visual inspector
  const getGeoDetails = (ip: string) => {
    if (ip.startsWith('198.51.')) {
      return { country: 'Russia', city: 'St. Petersburg', isp: 'Petersburg Internet Network', reputation: '98% Malicious', type: 'APT CozyBear C2' };
    }
    if (ip.startsWith('203.0.')) {
      return { country: 'China', city: 'Shenzhen', isp: 'China Telecom', reputation: '85% Malicious', type: 'APT41 Proxy Node' };
    }
    if (ip.startsWith('192.0.')) {
      return { country: 'Netherlands', city: 'Amsterdam', isp: 'HostKey B.V.', reputation: '60% Suspicious', type: 'Tor Exit Node' };
    }
    return { country: 'Internal LAN', city: 'HQ Datacenter', isp: 'Corporate VLAN', reputation: 'Safe (Internal)', type: 'Intranet Host' };
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white m-0">SECURITY LOG AUDITOR</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">SOC LOG CONSOLE // INTRUSION DETECTION FORENSICS</p>
        </div>
        
        <div className="flex items-center gap-3">
          {isDbOnline && (
            <button 
              onClick={openCreateModal}
              className="flex items-center gap-2 bg-cyan-950/50 hover:bg-cyan-900/40 border border-cyan-500/30 text-cyan-400 rounded-lg px-3 py-1.5 text-xs font-mono font-bold transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>NEW LOG</span>
            </button>
          )}

          {/* Toggle structured vs raw syslog */}
          <div className="flex items-center border border-slate-800 bg-slate-950/80 rounded-lg p-0.5 font-mono text-[10px]">
            <button
              onClick={() => setViewMode('structured')}
              className={`px-2.5 py-1 rounded transition cursor-pointer ${
                viewMode === 'structured' ? 'bg-cyan-950 text-cyan-400 font-bold border border-cyan-500/20' : 'text-slate-400'
              }`}
            >
              STRUCTURED
            </button>
            <button
              onClick={() => setViewMode('raw')}
              className={`px-2.5 py-1 rounded transition cursor-pointer ${
                viewMode === 'raw' ? 'bg-cyan-950 text-cyan-400 font-bold border border-cyan-500/20' : 'text-slate-400'
              }`}
            >
              RAW SYSLOG
            </button>
          </div>
        </div>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-cyber-card border border-slate-850 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Filter logs by event name, details, user, or IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1"><Filter className="w-3.5 h-3.5" /> MODULE:</span>
          {(['all', 'auth', 'network', 'api', 'system'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition uppercase ${
                categoryFilter === cat
                  ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/30 text-glow-cyan'
                  : 'bg-slate-950/40 text-slate-400 border border-transparent hover:text-white'
              }`}
            >
              {cat === 'auth' ? 'AUTH' : cat === 'network' ? 'NETWORK' : cat === 'system' ? 'SYSTEM' : cat === 'api' ? 'API' : 'ALL'}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN LOGS WORKSPACE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LOG LIST CONSOLE */}
        <div className="lg:col-span-2 flex flex-col h-[520px] bg-cyber-card border border-slate-850 rounded-2xl overflow-hidden">
          <div className="bg-slate-950/60 p-3 border-b border-slate-850 flex items-center gap-2">
            <TerminalIcon className="w-4 h-4 text-cyan-400" />
            <span className="text-[10px] font-mono text-slate-400">LOG_CON_STREAM_TTY // {filteredLogs.length} EVENTS</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 font-mono text-xs text-left bg-black/30">
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log) => {
                const isSelected = selectedLog?.id === log.id;
                return viewMode === 'structured' ? (
                  /* STRUCTURED LOG CARD */
                  <div
                    key={log.id}
                    className={`w-full p-3 rounded-xl border transition flex gap-3 ${
                      isSelected
                        ? 'bg-cyan-950/30 border-cyan-500/40 shadow-[0_0_12px_rgba(0,240,255,0.08)]'
                        : 'bg-slate-950/40 border-slate-900 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      <span className={`flex h-2.5 w-2.5 rounded-full ${
                        log.severity === 'critical' ? 'bg-red-500 text-glow-red animate-ping' :
                        log.severity === 'high' ? 'bg-orange-500' :
                        log.severity === 'medium' ? 'bg-cyan-400' : 'bg-green-400'
                      }`} />
                    </div>
                    
                    <div className="flex-grow min-w-0">
                      <div className="flex justify-between items-baseline mb-1">
                        <span 
                          onClick={() => setSelectedLog(log)}
                          className="text-white font-bold text-xs hover:text-cyan-400 transition cursor-pointer"
                        >
                          {log.event}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-500">{log.timestamp}</span>
                          {isDbOnline && (
                            <div className="flex gap-1">
                              <button 
                                onClick={() => openEditModal(log)} 
                                className="text-slate-550 hover:text-cyan-400 p-0.5 transition cursor-pointer"
                                title="Edit log"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDelete(log.id, log.event)} 
                                className="text-slate-550 hover:text-red-400 p-0.5 transition cursor-pointer"
                                title="Delete log"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <p 
                        onClick={() => setSelectedLog(log)} 
                        className="text-[11px] text-slate-400 leading-normal line-clamp-1 cursor-pointer"
                      >
                        {log.details}
                      </p>
                      
                      <div className="mt-2 flex items-center justify-between text-[9px] text-slate-500">
                        <div className="flex items-center gap-2">
                          <span>SRC: <span className="text-slate-350">{log.sourceIp}</span></span>
                          <ArrowRight className="w-2.5 h-2.5 text-slate-600" />
                          <span>DST: <span className="text-slate-350">{log.destinationIp}</span></span>
                        </div>
                        <span>USER: <span className="text-slate-350 font-bold">{log.user}</span></span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* RAW SYSLOG VIEW */
                  <div
                    key={log.id}
                    className={`w-full p-2 rounded font-mono text-[10px] break-all border transition flex justify-between items-center ${
                      isSelected 
                        ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300' 
                        : 'bg-slate-950/20 border-transparent hover:bg-slate-900/40 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <span onClick={() => setSelectedLog(log)} className="cursor-pointer flex-grow">{toRawSyslog(log)}</span>
                    {isDbOnline && (
                      <div className="flex gap-1.5 ml-2">
                        <button 
                          onClick={() => openEditModal(log)} 
                          className="text-slate-550 hover:text-cyan-400 p-0.5 cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(log.id, log.event)} 
                          className="text-slate-550 hover:text-red-400 p-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-slate-500">
                {loading ? 'Streaming system logs...' : 'No system log records matched your query rules.'}
              </div>
            )}
          </div>
        </div>

        {/* IP FORENSIC INSPECTOR PANEL */}
        <div className="bg-cyber-card border border-slate-850 rounded-2xl overflow-hidden h-[520px] flex flex-col">
          <div className="bg-slate-950/60 p-3 border-b border-slate-850 flex items-center gap-2">
            <Activity className="w-4 h-4 text-orange-400" />
            <span className="text-[10px] font-mono text-slate-400 font-bold">FORENSIC_GEO_INSPECT_TTY</span>
          </div>

          {selectedLog ? (
            <div className="flex-1 overflow-y-auto p-5 text-left font-mono text-xs space-y-5">
              
              {/* Event Header */}
              <div className="border-b border-slate-900 pb-3 flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-slate-500 block">SELECTED LOG EVENT</span>
                  <h4 className="text-white font-extrabold text-sm uppercase mt-0.5">{selectedLog.event}</h4>
                  <div className="flex gap-2 mt-2">
                    <span className={`px-2 py-0.5 rounded border text-[9px] font-bold uppercase ${getSeverityColor(selectedLog.severity)}`}>
                      {selectedLog.severity} SEVERITY
                    </span>
                    <span className="px-2 py-0.5 rounded border border-slate-800 text-slate-400 text-[9px] uppercase">
                      {selectedLog.category} MODULE
                    </span>
                  </div>
                </div>
                {isDbOnline && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => openEditModal(selectedLog)}
                      className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 transition cursor-pointer"
                      title="Edit Log"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(selectedLog.id, selectedLog.event)}
                      className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-450 transition cursor-pointer"
                      title="Delete Log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Details explanation */}
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 block uppercase">LOG DESCRIPTION</span>
                <p className="bg-slate-950/40 p-3 rounded-xl border border-slate-900/60 text-slate-300 leading-normal">
                  {selectedLog.details}
                </p>
              </div>

              {/* IP Mapping */}
              <div className="space-y-3 bg-black/60 rounded-xl p-4 border border-slate-900">
                <span className="text-[9px] text-slate-500 block uppercase">SOCKET NETWORK MAP</span>
                
                <div className="flex items-center justify-between">
                  <div className="text-center flex-1">
                    <span className="text-[9px] text-slate-450 block uppercase">Source IP</span>
                    <span className="text-cyan-400 font-bold text-xs select-all">{selectedLog.sourceIp}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 animate-pulse flex-shrink-0 mx-2" />
                  <div className="text-center flex-1">
                    <span className="text-[9px] text-slate-450 block uppercase">Destination IP</span>
                    <span className="text-white font-bold text-xs select-all">{selectedLog.destinationIp}</span>
                  </div>
                </div>
              </div>

              {/* Geolocation Forensics */}
              {(() => {
                const geo = getGeoDetails(selectedLog.sourceIp);
                return (
                  <div className="space-y-3">
                    <span className="text-[9px] text-slate-500 block uppercase">GEOLOCATION & REPUTATION</span>
                    
                    <div className="divide-y divide-slate-900 border border-slate-900 rounded-xl overflow-hidden bg-slate-950/30">
                      <div className="p-2.5 flex justify-between">
                        <span className="text-slate-500 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-cyan-400" /> Location:</span>
                        <span className="text-slate-300 font-bold">{geo.city}, {geo.country}</span>
                      </div>
                      <div className="p-2.5 flex justify-between">
                        <span className="text-slate-500 flex items-center gap-1"><Globe className="w-3.5 h-3.5 text-cyan-400" /> Carrier/ISP:</span>
                        <span className="text-slate-355 truncate max-w-[160px]" title={geo.isp}>{geo.isp}</span>
                      </div>
                      <div className="p-2.5 flex justify-between">
                        <span className="text-slate-500 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5 text-red-400" /> Risk Level:</span>
                        <span className={`font-bold ${geo.reputation.includes('Malicious') ? 'text-red-400 text-glow-red animate-pulse' : 'text-slate-400'}`}>
                          {geo.reputation}
                        </span>
                      </div>
                      <div className="p-2.5 flex justify-between">
                        <span className="text-slate-500 flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-cyan-400" /> Threat Class:</span>
                        <span className="text-slate-350 font-bold">{geo.type}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Traceroute mockup */}
              <div className="space-y-2">
                <span className="text-[9px] text-slate-500 block uppercase">NETWORK HOP TRACEROUTE (SIMULATED)</span>
                <div className="bg-black/90 p-3 rounded-xl border border-slate-900 text-[9px] leading-tight space-y-1.5 font-mono text-slate-400 max-h-[110px] overflow-y-auto">
                  <div>1. 10.0.0.1 (Gate-VLAN) - <span className="text-green-400">0.8ms</span></div>
                  <div>2. 172.16.8.42 (Edge-Shield) - <span className="text-green-400">1.2ms</span></div>
                  <div>3. 195.12.88.9 (Carrier-GW) - <span className="text-cyan-400">8.4ms</span></div>
                  {selectedLog.sourceIp.startsWith('198.51.') ? (
                    <>
                      <div>4. 80.95.144.110 (M9-Transit) - <span className="text-yellow-400">32.6ms</span></div>
                      <div>5. {selectedLog.sourceIp} (Target Host) - <span className="text-red-400">48.2ms</span></div>
                    </>
                  ) : (
                    <div>4. {selectedLog.sourceIp} (Target Host) - <span className="text-cyan-400">12.5ms</span></div>
                  )}
                  <div className="text-[8px] text-slate-600">// TRACE COMPLETE</div>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-6 text-slate-500 font-mono">
              <Globe className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
              <p className="text-xs">No event selected.</p>
              <p className="text-[10px] text-slate-600 mt-1 max-w-[200px]">Click any event log card in the console stream to analyze network forensics.</p>
            </div>
          )}
        </div>

      </div>

      {/* CREATE & EDIT FORM MODAL */}
      {showFormModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a0f1e] border border-slate-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-850 bg-slate-950/40">
              <div className="flex items-center gap-2">
                <TerminalIcon className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-white">
                  {editingLogId ? 'EDIT SECURITY LOG ENTRY' : 'CREATE NEW SECURITY LOG ENTRY'}
                </h3>
              </div>
              <button 
                onClick={() => setShowFormModal(false)}
                className="text-slate-500 hover:text-white p-1 hover:bg-slate-900 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 font-mono text-xs text-left">
              
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 block uppercase">Event Name</label>
                <input
                  type="text"
                  required
                  value={formData.event}
                  onChange={(e) => setFormData(prev => ({ ...prev, event: e.target.value }))}
                  placeholder="e.g. Failed Login Attempt, Outbound Network Traffic Spike"
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 block uppercase">Severity</label>
                  <select
                    value={formData.severity}
                    onChange={(e: any) => setFormData(prev => ({ ...prev, severity: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 block uppercase">Category Module</label>
                  <select
                    value={formData.category}
                    onChange={(e: any) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                  >
                    <option value="auth">Auth (Authentication)</option>
                    <option value="network">Network (Gateway/VPN)</option>
                    <option value="api">API Routing</option>
                    <option value="system">System Kernel</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5 col-span-1">
                  <label className="text-[10px] text-slate-400 block uppercase">Target User</label>
                  <input
                    type="text"
                    required
                    value={formData.user}
                    onChange={(e) => setFormData(prev => ({ ...prev, user: e.target.value }))}
                    placeholder="e.g. admin, root"
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                  />
                </div>
                <div className="space-y-1.5 col-span-1">
                  <label className="text-[10px] text-slate-400 block uppercase">Source IP Address</label>
                  <input
                    type="text"
                    required
                    value={formData.sourceIp}
                    onChange={(e) => setFormData(prev => ({ ...prev, sourceIp: e.target.value }))}
                    placeholder="e.g. 198.51.100.42"
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                  />
                </div>
                <div className="space-y-1.5 col-span-1">
                  <label className="text-[10px] text-slate-400 block uppercase">Dest IP Address</label>
                  <input
                    type="text"
                    required
                    value={formData.destinationIp}
                    onChange={(e) => setFormData(prev => ({ ...prev, destinationIp: e.target.value }))}
                    placeholder="e.g. 10.0.1.254"
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 block uppercase">Technical Log Details</label>
                <textarea
                  value={formData.details}
                  required
                  rows={3}
                  onChange={(e) => setFormData(prev => ({ ...prev, details: e.target.value }))}
                  placeholder="Provide precise log details, VPN authentication statuses, specific port counts, payload descriptions..."
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 flex justify-end gap-2 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-xs text-slate-400 hover:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-cyan-950/50 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-900/40 rounded-lg px-4 py-2 text-xs font-bold transition cursor-pointer"
                >
                  {editingLogId ? 'Save Changes' : 'Create Log'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
