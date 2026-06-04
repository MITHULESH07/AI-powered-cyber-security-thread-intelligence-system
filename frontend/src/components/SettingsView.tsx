import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Key, 
  Cpu, 
  Terminal, 
  Sliders, 
  Save, 
  RotateCcw,
  Building,
  Eye,
  EyeOff
} from 'lucide-react';
import { getBackendSettings, saveBackendSettings } from '../services/api';

interface SettingsViewProps {
  isDbOnline?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ isDbOnline = false }) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [selectedModel, setSelectedModel] = useState('llama-3.3-70b-versatile');
  const [orgName, setOrgName] = useState('AEGIS SHIELD');
  const [simSpeed, setSimSpeed] = useState(1); // 1 = 1x, 2 = 2x, 0.5 = 0.5x
  const [loading, setLoading] = useState(false);
  
  // Custom prompts for agents
  const [coordinatorPrompt, setCoordinatorPrompt] = useState('');
  const [logPrompt, setLogPrompt] = useState('');
  const [threatPrompt, setThreatPrompt] = useState('');
  const [vulnPrompt, setVulnPrompt] = useState('');
  const [responsePrompt, setResponsePrompt] = useState('');

  const loadSettingsData = async () => {
    if (isDbOnline) {
      setLoading(true);
      try {
        const config = await getBackendSettings();
        setApiKey(config['groq_api_key'] || '');
        setSelectedModel(config['groq_model'] || 'llama-3.3-70b-versatile');
        setOrgName(config['org_name'] || 'AEGIS SHIELD');
        setSimSpeed(parseFloat(config['sim_speed'] || '1'));
        setCoordinatorPrompt(config['prompt_coordinator'] || '');
        setLogPrompt(config['prompt_log'] || '');
        setThreatPrompt(config['prompt_threat'] || '');
        setVulnPrompt(config['prompt_vulnerability'] || '');
        setResponsePrompt(config['prompt_response'] || '');
      } catch (err) {
        console.error('Failed to load settings from database:', err);
        loadFromLocalStorage();
      } finally {
        setLoading(false);
      }
    } else {
      loadFromLocalStorage();
    }
  };

  const loadFromLocalStorage = () => {
    setApiKey(localStorage.getItem('groq_api_key') || '');
    setSelectedModel(localStorage.getItem('groq_model') || 'llama-3.3-70b-versatile');
    setOrgName(localStorage.getItem('org_name') || 'AEGIS SHIELD');
    setSimSpeed(parseFloat(localStorage.getItem('sim_speed') || '1'));
    
    // Prompts defaults
    setCoordinatorPrompt(
      `You are the Lead Security Coordinator Agent in a Security Operations Center (SOC). \nYour role is to orchestrate and delegate investigation tasks to specialized security agents: Log Analysis Agent, Threat Detection Agent, Vulnerability Agent, and Response Agent.\nBased on the analyst's request, provide a concise action plan showing who you are delegating what to. Keep it under 150 words.`
    );
    setLogPrompt(
      `You are the Log Analysis Agent.\nAnalyze these system logs: {logs}\nLook for events matching the analyst's query: "{query}"\nIdentify source IPs, destination IPs, users, failure frequencies, and event categories. Keep your summary professional, concise, and focused on security audit data. Limit to 150 words.`
    );
    setThreatPrompt(
      `You are the Threat Detection Agent.\nAnalyze these threat intelligence items: {threats}\nLook for malware campaigns, command & control (C2) servers, botnets, file hashes, and domain reputations matching: "{query}"\nOutput details about active attacker groups (like CozyBear APT) and malicious IOCs. Keep it concise, professional, and under 150 words.`
    );
    setVulnPrompt(
      `You are the Vulnerability Agent.\nAnalyze this vulnerability registry: {vulns}\nLook for systems, CVEs, severity scores, and status flags that might be exploited based on: "{query}"\nState affected systems and CVSS impact. Keep it concise, professional, and under 150 words.`
    );
    setResponsePrompt(
      `You are the Response Agent.\nYour job is to generate immediate containment and mitigation plans.\nReview the following agent findings for query: "{query}":\n- LOG AUDIT: {logReport}\n- THREAT INTEL: {threatReport}\n- VULNERABILITY CVE MATCH: {vulnReport}\n\nGenerate an actionable Response Playbook. Include:\n1. Immediate Containment (e.g. block IP, quarantine host, revoke user token)\n2. Short-Term Actions (e.g. software patches, rate-limiting)\n3. Long-Term Actions (e.g. enforce MFA, network isolation)\nKeep it concise, formatting with bullet points and bold headers. Keep it under 200 words.`
    );
  };

  useEffect(() => {
    loadSettingsData();
  }, [isDbOnline]);

  const handleSave = async () => {
    // If DB is online, save to database
    if (isDbOnline) {
      setLoading(true);
      try {
        const updates = {
          groq_api_key: apiKey,
          groq_model: selectedModel,
          org_name: orgName,
          sim_speed: simSpeed.toString(),
          prompt_coordinator: coordinatorPrompt,
          prompt_log: logPrompt,
          prompt_threat: threatPrompt,
          prompt_vulnerability: vulnPrompt,
          prompt_response: responsePrompt
        };
        await saveBackendSettings(updates);
        localStorage.setItem('org_name', orgName);
        localStorage.setItem('sim_speed', simSpeed.toString());
        window.dispatchEvent(new Event('soc-settings-updated'));
        alert('SOC Server settings saved successfully.');
      } catch (err: any) {
        alert('Failed to save settings: ' + err.message);
      } finally {
        setLoading(false);
      }
    } else {
      // Local fallback
      localStorage.setItem('groq_api_key', apiKey);
      localStorage.setItem('groq_model', selectedModel);
      localStorage.setItem('org_name', orgName);
      localStorage.setItem('sim_speed', simSpeed.toString());
      window.dispatchEvent(new Event('soc-settings-updated'));
      alert('SOC Local configuration saved successfully (DB Offline fallback).');
    }
  };

  const handleReset = async () => {
    if (window.confirm('Reset all values to factory SOC defaults?')) {
      if (isDbOnline) {
        setLoading(true);
        try {
          const defaults = {
            groq_api_key: '',
            groq_model: 'llama-3.3-70b-versatile',
            org_name: 'AEGIS SHIELD',
            sim_speed: '1',
            prompt_coordinator: `You are the Lead Security Coordinator Agent in a Security Operations Center (SOC). \nYour role is to orchestrate and delegate investigation tasks to specialized security agents: Log Analysis Agent, Threat Detection Agent, Vulnerability Agent, and Response Agent.\nBased on the analyst's request, provide a concise action plan showing who you are delegating what to. Keep it under 150 words.`,
            prompt_log: `You are the Log Analysis Agent.\nAnalyze these system logs: {logs}\nLook for events matching the analyst's query: "{query}"\nIdentify source IPs, destination IPs, users, failure frequencies, and event categories. Keep your summary professional, concise, and focused on security audit data. Limit to 150 words.`,
            prompt_threat: `You are the Threat Detection Agent.\nAnalyze these threat intelligence items: {threats}\nLook for malware campaigns, command & control (C2) servers, botnets, file hashes, and domain reputations matching: "{query}"\nOutput details about active attacker groups (like CozyBear APT) and malicious IOCs. Keep it concise, professional, and under 150 words.`,
            prompt_vulnerability: `You are the Vulnerability Agent.\nAnalyze this vulnerability registry: {vulns}\nLook for systems, CVEs, severity scores, and status flags that might be exploited based on: "{query}"\nState affected systems and CVSS impact. Keep it concise, professional, and under 150 words.`,
            prompt_response: `You are the Response Agent.\nYour job is to generate immediate containment and mitigation plans.\nReview the following agent findings for query: "{query}":\n- LOG AUDIT: {logReport}\n- THREAT INTEL: {threatReport}\n- VULNERABILITY CVE MATCH: {vulnReport}\n\nGenerate an actionable Response Playbook. Include:\n1. Immediate Containment (e.g. block IP, quarantine host, revoke user token)\n2. Short-Term Actions (e.g. software patches, rate-limiting)\n3. Long-Term Actions (e.g. enforce MFA, network isolation)\nKeep it concise, formatting with bullet points and bold headers. Keep it under 200 words.`
          };
          await saveBackendSettings(defaults);
          localStorage.removeItem('org_name');
          localStorage.removeItem('sim_speed');
          window.dispatchEvent(new Event('soc-settings-updated'));
          await loadSettingsData();
          alert('SOC factory defaults restored.');
        } catch (err: any) {
          alert('Failed to reset settings: ' + err.message);
        } finally {
          setLoading(false);
        }
      } else {
        setApiKey('');
        setSelectedModel('llama-3.3-70b-versatile');
        setOrgName('AEGIS SHIELD');
        setSimSpeed(1);
        
        localStorage.removeItem('groq_api_key');
        localStorage.removeItem('groq_model');
        localStorage.removeItem('org_name');
        localStorage.removeItem('sim_speed');

        window.dispatchEvent(new Event('soc-settings-updated'));
        loadFromLocalStorage();
        alert('Local factory defaults restored.');
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white m-0">SOC SYSTEM CONFIGURATION</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">LLM PIPELINE PARAMETERS & SIMULATION TUNER</p>
        </div>
        
        {/* Buttons */}
        <div className="flex items-center gap-2">
          <button 
            onClick={handleReset}
            disabled={loading}
            className="flex items-center gap-1.5 bg-slate-950/80 hover:bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2 text-xs font-mono text-slate-400 hover:text-white transition cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <button 
            onClick={handleSave}
            disabled={loading}
            className="flex items-center gap-1.5 bg-cyan-950/50 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-900/40 rounded-lg px-4 py-2 text-xs font-mono font-bold transition cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {loading ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* API CREDENTIALS & ORG PARAMETERS */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* GROQ CREDENTIALS */}
          <div className="bg-cyber-card border border-slate-850 rounded-2xl p-5 space-y-4 text-left font-mono text-xs">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-2.5">
              <Key className="w-4.5 h-4.5 text-cyan-400" />
              <span className="font-bold text-white uppercase tracking-wider text-xs">API Credentials</span>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-slate-500 block uppercase">Groq API Key (LPU Inference)</label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={isDbOnline ? "gsk_xxxxxxxxxxxxxxxxx" : "Enter API key..."}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg pl-3 pr-10 py-2 text-xs text-cyan-400 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50 transition font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-350"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[9px] text-slate-550 leading-relaxed">
                {isDbOnline 
                  ? 'API key is stored securely in the server SQLite database. To override, paste a new key and hit save.'
                  : 'Key is saved in browser cache. Setup backend to store keys securely.'}
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-slate-555 block uppercase">Groq LLM Model Selection</label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-855 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              >
                <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Recommended)</option>
                <option value="llama-3.1-70b-versatile">llama-3.1-70b-versatile</option>
                <option value="llama3-8b-8192">llama3-8b-8192 (Fast)</option>
                <option value="mixtral-8x7b-32768">mixtral-8x7b-32768</option>
              </select>
            </div>
          </div>

          {/* ORG SETTINGS */}
          <div className="bg-cyber-card border border-slate-850 rounded-2xl p-5 space-y-4 text-left font-mono text-xs">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-2.5">
              <Building className="w-4.5 h-4.5 text-orange-400" />
              <span className="font-bold text-white uppercase tracking-wider text-xs">SOC Organization Parameters</span>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-slate-500 block uppercase">Organization Branding Name</label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[10px] text-slate-500">
                <span className="uppercase">Simulation Animation Delay</span>
                <span>{simSpeed}x Speed</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.5"
                value={simSpeed}
                onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
                className="w-full bg-slate-950 border border-transparent rounded-lg accent-cyan-400"
              />
              <div className="flex justify-between text-[8px] text-slate-650">
                <span>0.5x (Thorough)</span>
                <span>1.0x (Normal)</span>
                <span>3.0x (Fast Audit)</span>
              </div>
            </div>
          </div>

        </div>

        {/* AGENTS SYSTEM PROMPTS CUSTOMIZATION */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-cyber-card border border-slate-855 rounded-2xl p-6 space-y-5 text-left font-mono text-xs">
            
            <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
              <Cpu className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Multi-Agent Prompt Settings</h3>
            </div>

            {/* Coordinator Prompt */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-purple-400 font-bold uppercase flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-500" /> Coordinator Agent Prompt
              </label>
              <textarea
                value={coordinatorPrompt}
                onChange={(e) => setCoordinatorPrompt(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-[10.5px] leading-relaxed text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              />
            </div>

            {/* Log Analyzer Prompt */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-orange-400 font-bold uppercase flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" /> Log Analyzer Agent Prompt
              </label>
              <textarea
                value={logPrompt}
                onChange={(e) => setLogPrompt(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-[10.5px] leading-relaxed text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              />
            </div>

            {/* Threat Intel Prompt */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-pink-400 font-bold uppercase flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-pink-500" /> Threat Intelligence Agent Prompt
              </label>
              <textarea
                value={threatPrompt}
                onChange={(e) => setThreatPrompt(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-[10.5px] leading-relaxed text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              />
            </div>

            {/* Vulnerability Center Prompt */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-cyan-400 font-bold uppercase flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" /> Vulnerability Agent Prompt
              </label>
              <textarea
                value={vulnPrompt}
                onChange={(e) => setVulnPrompt(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-[10.5px] leading-relaxed text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              />
            </div>

            {/* Response Agent Prompt */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-green-400 font-bold uppercase flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Response Agent Prompt
              </label>
              <textarea
                value={responsePrompt}
                onChange={(e) => setResponsePrompt(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-[10.5px] leading-relaxed text-slate-300 focus:outline-none focus:border-cyan-500/50 transition font-mono"
              />
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
