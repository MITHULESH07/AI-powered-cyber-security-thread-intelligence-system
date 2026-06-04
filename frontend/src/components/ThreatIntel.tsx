import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Search, 
  Filter, 
  Copy, 
  Check, 
  ExternalLink, 
  Eye, 
  RefreshCw,
  X,
  Plus,
  Trash2,
  Edit
} from 'lucide-react';
import { mockThreatFeed, ThreatFeedItem } from '../data/mockData';
import { getThreats, createThreat, updateThreat, deleteThreat, syncThreats } from '../services/api';

interface ThreatIntelProps {
  isDbOnline?: boolean;
}

export const ThreatIntel: React.FC<ThreatIntelProps> = ({ isDbOnline = false }) => {
  const [threats, setThreats] = useState<ThreatFeedItem[]>(mockThreatFeed);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');
  const [selectedThreat, setSelectedThreat] = useState<ThreatFeedItem | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingThreatId, setEditingThreatId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    severity: 'medium' as 'critical' | 'high' | 'medium' | 'low',
    source: '',
    type: '',
    ioc: '',
    status: 'active' as 'active' | 'mitigated' | 'monitoring',
    description: ''
  });

  const fetchThreatsData = async () => {
    if (isDbOnline) {
      setLoading(true);
      try {
        const data = await getThreats();
        setThreats(data);
      } catch (err) {
        console.error('Failed to fetch threats from DB, falling back to mock:', err);
        setThreats(mockThreatFeed);
      } finally {
        setLoading(false);
      }
    } else {
      setThreats(mockThreatFeed);
    }
  };

  useEffect(() => {
    fetchThreatsData();
  }, [isDbOnline]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleSync = async () => {
    if (isDbOnline) {
      setLoading(true);
      try {
        const synced = await syncThreats();
        setThreats(synced);
        alert('Threat feeds synchronized successfully with backend database.');
      } catch (err: any) {
        alert('Failed to sync threat feeds: ' + err.message);
      } finally {
        setLoading(false);
      }
    } else {
      alert('Database is offline. Using default mock threats.');
    }
  };

  const openCreateModal = () => {
    setEditingThreatId(null);
    setFormData({
      name: '',
      severity: 'medium',
      source: '',
      type: '',
      ioc: '',
      status: 'active',
      description: ''
    });
    setShowFormModal(true);
  };

  const openEditModal = (threat: ThreatFeedItem) => {
    setEditingThreatId(threat.id);
    setFormData({
      name: threat.name,
      severity: threat.severity,
      source: threat.source,
      type: threat.type,
      ioc: threat.ioc,
      status: threat.status,
      description: threat.description
    });
    setShowFormModal(true);
    setSelectedThreat(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!isDbOnline) {
      alert('Database is offline. CRUD operations are disabled.');
      return;
    }
    if (window.confirm(`Are you sure you want to delete campaign "${name}" (${id})?`)) {
      try {
        await deleteThreat(id);
        fetchThreatsData();
        setSelectedThreat(null);
      } catch (err: any) {
        alert('Error deleting campaign: ' + err.message);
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
      if (editingThreatId) {
        await updateThreat(editingThreatId, formData);
      } else {
        await createThreat(formData);
      }
      fetchThreatsData();
      setShowFormModal(false);
      setEditingThreatId(null);
    } catch (err: any) {
      alert('Error saving threat campaign: ' + err.message);
    }
  };

  const filteredThreats = threats.filter((threat) => {
    const matchesSearch = 
      threat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      threat.ioc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      threat.source.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSeverity = severityFilter === 'all' || threat.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-400 bg-red-950/40 border-red-500/30';
      case 'high':
        return 'text-orange-400 bg-orange-950/40 border-orange-500/30';
      case 'medium':
        return 'text-cyan-400 bg-cyan-950/40 border-cyan-500/30';
      default:
        return 'text-green-400 bg-green-950/40 border-green-500/30';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white m-0">THREAT INTELLIGENCE FEED</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">IOC CATALOGUE & APT TRACKING SYSTEM</p>
        </div>
        <div className="flex items-center gap-2">
          {isDbOnline && (
            <button 
              onClick={openCreateModal}
              className="flex items-center gap-2 bg-cyan-950/50 hover:bg-cyan-900/40 border border-cyan-500/30 text-cyan-400 rounded-lg px-3 py-2 text-xs font-mono font-bold transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>ADD THREAT</span>
            </button>
          )}
          <button 
            onClick={handleSync}
            disabled={loading}
            className="flex items-center gap-2 bg-slate-950/80 hover:bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-300 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
            <span>SYNC THREAT FEEDS</span>
          </button>
        </div>
      </div>

      {/* FILTER & SEARCH PANEL */}
      <div className="bg-cyber-card border border-slate-850 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search threats, IP addresses, file hashes, campaigns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition font-mono"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1"><Filter className="w-3.5 h-3.5" /> SEVERITY:</span>
          {(['all', 'critical', 'high', 'medium', 'low'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition uppercase ${
                severityFilter === sev
                  ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/30 text-glow-cyan'
                  : 'bg-slate-950/40 text-slate-400 border border-transparent hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

      </div>

      {/* THREAT FEED TABLE */}
      <div className="bg-cyber-card border border-slate-850 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-850 text-slate-400 font-bold uppercase tracking-wider">
                <th className="p-4 w-24">FEED ID</th>
                <th className="p-4">THREAT CAMPAIGN</th>
                <th className="p-4">SEVERITY</th>
                <th className="p-4">INDICATOR OF COMPROMISE (IOC)</th>
                <th className="p-4">SOURCE FEED</th>
                <th className="p-4">DETECTION TIME</th>
                <th className="p-4 text-center w-36">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 bg-slate-950/20">
              {filteredThreats.length > 0 ? (
                filteredThreats.map((threat) => (
                  <tr key={threat.id} className="hover:bg-slate-900/40 transition">
                    <td className="p-4 font-bold text-slate-500">{threat.id}</td>
                    <td className="p-4">
                      <span className="text-white font-bold block">{threat.name}</span>
                      <span className="text-[10px] text-slate-400">{threat.type}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${getSeverityBadge(threat.severity)}`}>
                        {threat.severity}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 max-w-[200px] md:max-w-none">
                        <span className="truncate text-slate-300 font-mono select-all bg-black/40 px-2 py-0.5 rounded border border-slate-900">{threat.ioc}</span>
                        <button 
                          onClick={() => handleCopy(threat.ioc)}
                          className="text-slate-500 hover:text-white p-1 hover:bg-slate-900 rounded"
                          title="Copy IOC"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="p-4 text-slate-400">{threat.source}</td>
                    <td className="p-4 text-slate-500 text-[11px]">{threat.detectionTime}</td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedThreat(threat)}
                          className="p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-400 hover:text-cyan-400 transition cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {isDbOnline && (
                          <>
                            <button
                              onClick={() => openEditModal(threat)}
                              className="p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-450 hover:text-cyan-400 transition cursor-pointer"
                              title="Edit Threat"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(threat.id, threat.name)}
                              className="p-1.5 rounded bg-slate-900 border border-slate-800 hover:border-red-500/50 text-slate-450 hover:text-red-400 transition cursor-pointer"
                              title="Delete Threat"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    {loading ? 'Fetching threat records...' : 'No threat intelligence records matched search criteria.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAIL MODAL PANEL */}
      {selectedThreat && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a0f1e] border border-slate-800 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <ShieldAlert className={`w-5 h-5 ${
                  selectedThreat.severity === 'critical' ? 'text-red-500' :
                  selectedThreat.severity === 'high' ? 'text-orange-500' :
                  selectedThreat.severity === 'medium' ? 'text-cyan-400' : 'text-green-400'
                }`} />
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-white">THREAT INTEL DIRECTORY INSPECT</h3>
              </div>
              <button 
                onClick={() => setSelectedThreat(null)}
                className="text-slate-500 hover:text-white p-1 hover:bg-slate-900 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 font-mono text-xs text-left">
              
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 block uppercase">Threat Campaign Name</span>
                <span className="text-white text-base font-extrabold">{selectedThreat.name}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase">Severity Status</span>
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase inline-block ${getSeverityBadge(selectedThreat.severity)}`}>
                    {selectedThreat.severity}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase">Monitoring Status</span>
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase inline-block ${
                    selectedThreat.status === 'active' ? 'text-red-400 bg-red-950/20 border-red-500/20' :
                    selectedThreat.status === 'monitoring' ? 'text-orange-400 bg-orange-950/20 border-orange-500/20' :
                    'text-green-400 bg-green-950/20 border-green-500/20'
                  }`}>
                    {selectedThreat.status}
                  </span>
                </div>
              </div>

              <div className="space-y-1 bg-black/60 rounded-xl p-3 border border-slate-900">
                <span className="text-[10px] text-slate-500 block uppercase">Indicator of Compromise (IOC)</span>
                <div className="flex items-center justify-between mt-1">
                  <code className="text-cyan-400 text-xs font-semibold select-all break-all">{selectedThreat.ioc}</code>
                  <button 
                    onClick={() => handleCopy(selectedThreat.ioc)}
                    className="text-slate-500 hover:text-white p-1 hover:bg-slate-900 rounded ml-2 cursor-pointer"
                  >
                    {copiedText ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 block uppercase">Detailed Threat Profile</span>
                <p className="text-slate-350 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-900/60">
                  {selectedThreat.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-850 pt-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase">Reporting Agency</span>
                  <span className="text-slate-300 font-semibold">{selectedThreat.source}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 block uppercase">Ingestion Timestamp</span>
                  <span className="text-slate-300 font-semibold">{selectedThreat.detectionTime}</span>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950/60 border-t border-slate-850 flex justify-between gap-3">
              <button 
                onClick={() => openEditModal(selectedThreat)}
                className="w-1/2 flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 hover:border-cyan-500/50 hover:text-cyan-400 text-slate-300 font-mono py-2 rounded-lg text-xs transition cursor-pointer"
              >
                <Edit className="w-4 h-4" /> Edit Campaign
              </button>
              <button 
                onClick={() => handleDelete(selectedThreat.id, selectedThreat.name)}
                className="w-1/2 flex items-center justify-center gap-2 bg-red-950/40 border border-red-500/30 text-red-400 font-mono py-2 rounded-lg text-xs hover:bg-red-900/30 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" /> Delete Campaign
              </button>
            </div>

          </div>
        </div>
      )}

      {/* CREATE & EDIT FORM MODAL */}
      {showFormModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a0f1e] border border-slate-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-850 bg-slate-950/40">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-white">
                  {editingThreatId ? 'EDIT THREAT CAMPAIGN' : 'ADD NEW THREAT CAMPAIGN'}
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
                <label className="text-[10px] text-slate-400 block uppercase">Campaign Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. CozyBear APT C2 Active Beaconing"
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 block uppercase">Severity Status</label>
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
                  <label className="text-[10px] text-slate-400 block uppercase">Monitoring Status</label>
                  <select
                    value={formData.status}
                    onChange={(e: any) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                  >
                    <option value="active">Active</option>
                    <option value="monitoring">Monitoring</option>
                    <option value="mitigated">Mitigated</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 block uppercase">Reporting Agency / Source</label>
                  <input
                    type="text"
                    required
                    value={formData.source}
                    onChange={(e) => setFormData(prev => ({ ...prev, source: e.target.value }))}
                    placeholder="e.g. CrowdStrike Falcon"
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 block uppercase">Threat Type</label>
                  <input
                    type="text"
                    required
                    value={formData.type}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                    placeholder="e.g. IP Reputation, File Hash"
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 block uppercase">Indicator of Compromise (IOC)</label>
                <input
                  type="text"
                  required
                  value={formData.ioc}
                  onChange={(e) => setFormData(prev => ({ ...prev, ioc: e.target.value }))}
                  placeholder="e.g. 198.51.100.42 or SHA256"
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 block uppercase">Detailed Threat Description</label>
                <textarea
                  value={formData.description}
                  required
                  rows={3}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Provide technical background, details of suspicious commands or network beacon payloads..."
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
                  {editingThreatId ? 'Save Changes' : 'Create Campaign'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
