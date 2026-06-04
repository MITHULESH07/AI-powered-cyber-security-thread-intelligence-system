import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Terminal, ShieldAlert, AlertTriangle, ShieldCheck } from 'lucide-react';

interface AgentNodeProps {
  id: string;
  name: string;
  role: string;
  icon: React.ComponentType<any>;
  x: number;
  y: number;
  status: 'idle' | 'thinking' | 'analyzing' | 'responding' | 'completed';
  activeText: string;
  themeColor: 'cyan' | 'pink' | 'purple' | 'orange' | 'green';
}

const themeClasses = {
  purple: {
    border: 'border-cyber-purple',
    text: 'text-purple-400',
    bg: 'bg-purple-950/20',
    glow: 'text-glow-purple',
    bgSolid: 'bg-purple-500',
    packet: '#bf55ec'
  },
  pink: {
    border: 'border-cyber-pink',
    text: 'text-pink-400',
    bg: 'bg-pink-950/20',
    glow: 'text-glow-pink',
    bgSolid: 'bg-pink-500',
    packet: '#ff007f'
  },
  orange: {
    border: 'border-cyber-orange',
    text: 'text-orange-400',
    bg: 'bg-orange-950/20',
    glow: 'text-glow-orange',
    bgSolid: 'bg-orange-500',
    packet: '#ff8c00'
  },
  cyan: {
    border: 'border-cyber-cyan',
    text: 'text-cyan-400',
    bg: 'bg-cyan-950/20',
    glow: 'text-glow-cyan',
    bgSolid: 'bg-cyan-500',
    packet: '#00f0ff'
  },
  green: {
    border: 'border-cyber-green',
    text: 'text-green-400',
    bg: 'bg-green-950/20',
    glow: 'text-glow-green',
    bgSolid: 'bg-green-500',
    packet: '#39ff14'
  }
};

const AgentNode: React.FC<AgentNodeProps> = ({
  name,
  role,
  icon: Icon,
  status,
  activeText,
  themeColor
}) => {
  const cfg = themeClasses[themeColor];
  const [typedText, setTypedText] = useState('');

  // Typewriter effect for node logs
  useEffect(() => {
    if (!activeText) {
      setTypedText('');
      return;
    }

    setTypedText('');
    let i = 0;
    const interval = setInterval(() => {
      if (i < activeText.length) {
        setTypedText(prev => prev + activeText.charAt(i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 15);

    return () => clearInterval(interval);
  }, [activeText]);

  const isActive = status !== 'idle';

  return (
    <div className="flex flex-col items-center select-none w-64">
      {/* Node Card */}
      <div 
        className={`w-full bg-slate-950/95 rounded-xl p-4 border transition-all duration-300 relative ${
          isActive 
            ? `${cfg.border} shadow-[0_0_20px_rgba(255,255,255,0.05)] ring-1 ring-white/10` 
            : 'border-slate-800 opacity-60'
        }`}
      >
        {/* Glow halo */}
        {isActive && (
          <span className="absolute -top-1 -left-1 -bottom-1 -right-1 rounded-xl bg-transparent border border-white/5 animate-pulse" />
        )}

        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg border ${isActive ? cfg.border : 'border-slate-800'} ${cfg.bg}`}>
            <Icon className={`w-5 h-5 ${isActive ? cfg.text : 'text-slate-500'} ${isActive ? cfg.glow : ''}`} />
          </div>
          <div className="text-left overflow-hidden">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider truncate">{name}</h4>
            <p className="text-[10px] text-slate-500 font-mono truncate">{role}</p>
          </div>
        </div>

        {/* Status Badge */}
        <div className="mt-3 flex items-center justify-between border-t border-slate-900 pt-2.5">
          <span className="text-[9px] font-mono text-slate-500">STATUS</span>
          <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded uppercase flex items-center gap-1 ${
            status === 'thinking' ? 'text-purple-400 bg-purple-950/30' :
            status === 'analyzing' ? 'text-orange-400 bg-orange-950/30' :
            status === 'responding' ? 'text-green-400 bg-green-950/30' :
            status === 'completed' ? 'text-cyan-400 bg-cyan-950/30' :
            'text-slate-500 bg-slate-900'
          }`}>
            {status === 'thinking' && <span className="h-1.5 w-1.5 bg-purple-400 rounded-full animate-ping" />}
            {status === 'analyzing' && <span className="h-1.5 w-1.5 bg-orange-400 rounded-full animate-pulse" />}
            {status === 'responding' && <span className="h-1.5 w-1.5 bg-green-400 rounded-full animate-bounce" />}
            {status}
          </span>
        </div>

        {/* Console output snippet */}
        <div className="mt-2.5 bg-black/80 rounded border border-slate-900 p-2 h-16 overflow-y-auto text-left font-mono text-[9px] leading-tight text-slate-400 select-text">
          {isActive ? (
            <div>
              <span className={`${cfg.text} mr-1`}>$</span>
              {typedText}
              <span className="terminal-cursor text-cyan-400 font-bold" />
            </div>
          ) : (
            <span className="text-slate-700">// System Idle</span>
          )}
        </div>
      </div>
    </div>
  );
};

interface AgentCanvasProps {
  activeAgent: 'coordinator' | 'threat' | 'log' | 'vulnerability' | 'response' | null;
  agentStates: Record<string, 'idle' | 'thinking' | 'analyzing' | 'responding' | 'completed'>;
  agentLogs: Record<string, string>;
}

export const AgentCanvas: React.FC<AgentCanvasProps> = ({
  activeAgent,
  agentStates,
  agentLogs
}) => {
  // SVG coordinates mapping for connector lines (relative grid system)
  // Coordinator: x=300, y=50
  // Threat: x=100, y=200
  // Log: x=300, y=200
  // Vulnerability: x=500, y=200
  // Response: x=300, y=350

  const lines = [
    // Coordinator -> Threat
    { id: 'c-t', from: { x: 300, y: 75 }, to: { x: 130, y: 175 }, active: activeAgent === 'coordinator' || activeAgent === 'threat', color: themeClasses.pink.packet },
    // Coordinator -> Log
    { id: 'c-l', from: { x: 300, y: 75 }, to: { x: 300, y: 175 }, active: activeAgent === 'coordinator' || activeAgent === 'log', color: themeClasses.orange.packet },
    // Coordinator -> Vulnerability
    { id: 'c-v', from: { x: 300, y: 75 }, to: { x: 470, y: 175 }, active: activeAgent === 'coordinator' || activeAgent === 'vulnerability', color: themeClasses.cyan.packet },
    // Threat -> Response
    { id: 't-r', from: { x: 130, y: 245 }, to: { x: 300, y: 345 }, active: activeAgent === 'threat' || activeAgent === 'response', color: themeClasses.green.packet },
    // Log -> Response
    { id: 'l-r', from: { x: 300, y: 245 }, to: { x: 300, y: 345 }, active: activeAgent === 'log' || activeAgent === 'response', color: themeClasses.green.packet },
    // Vulnerability -> Response
    { id: 'v-r', from: { x: 470, y: 245 }, to: { x: 300, y: 345 }, active: activeAgent === 'vulnerability' || activeAgent === 'response', color: themeClasses.green.packet },
    // Response -> Coordinator
    { id: 'r-c', from: { x: 300, y: 345 }, to: { x: 300, y: 75 }, active: activeAgent === 'response' || activeAgent === 'coordinator', color: themeClasses.purple.packet },
  ];

  return (
    <div className="w-full bg-[#080b18]/40 border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden flex flex-col items-center">
      {/* Background grids and glowing grid effect */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* TOP HEADER */}
      <div className="w-full flex items-center justify-between border-b border-slate-900 pb-3 mb-6 relative z-10">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyan-400 text-glow-cyan animate-spin-slow" />
          <h3 className="text-sm font-bold font-mono tracking-wider">MULTI-AGENT COORDINATION HUB</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-mono text-slate-500">RAG ANALYTICAL FLOW ACTIVE</span>
        </div>
      </div>

      {/* CANVAS WEB MAP */}
      <div className="relative w-full max-w-4xl h-[480px] flex items-center justify-center">
        
        {/* SVG CONNECTIONS LAYOUT */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 600 450" preserveAspectRatio="xMidYMid meet">
          {lines.map((line) => (
            <g key={line.id}>
              {/* Underlay glow path */}
              <line
                x1={line.from.x}
                y1={line.from.y}
                x2={line.to.x}
                y2={line.to.y}
                stroke={line.active ? line.color : '#1e293b'}
                strokeWidth={line.active ? 3 : 1}
                strokeOpacity={line.active ? 0.3 : 0.4}
                className="transition-all duration-500"
              />
              {/* Foreground data dashed line */}
              <line
                x1={line.from.x}
                y1={line.from.y}
                x2={line.to.x}
                y2={line.to.y}
                stroke={line.active ? line.color : '#334155'}
                strokeWidth={line.active ? 2 : 1}
                strokeOpacity={line.active ? 0.8 : 0.2}
                className={`transition-all duration-500 ${line.active ? 'animate-flow-dash' : ''}`}
              />
              
              {/* Particle flow animation */}
              {line.active && (
                <motion.circle
                  r={3.5}
                  fill={line.color}
                  initial={{ offset: 0 }}
                  animate={{
                    cx: [line.from.x, line.to.x],
                    cy: [line.from.y, line.to.y],
                  }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  style={{ filter: `drop-shadow(0 0 4px ${line.color})` }}
                />
              )}
            </g>
          ))}
        </svg>

        {/* AGENTS ABSOLUTE POSITIONING */}
        
        {/* 1. COORDINATOR AGENT */}
        <div className="absolute top-[20px]" style={{ zIndex: 10 }}>
          <AgentNode
            id="coordinator"
            name="Security Coordinator"
            role="Orchestration & Reporting"
            icon={Cpu}
            x={300}
            y={50}
            status={agentStates.coordinator}
            activeText={agentLogs.coordinator}
            themeColor="purple"
          />
        </div>

        {/* 2. THREAT DETECTION AGENT */}
        <div className="absolute left-[20px] top-[160px]" style={{ zIndex: 10 }}>
          <AgentNode
            id="threat"
            name="Threat Intelligence"
            role="IOC & Campaign Analytics"
            icon={ShieldAlert}
            x={100}
            y={200}
            status={agentStates.threat}
            activeText={agentLogs.threat}
            themeColor="pink"
          />
        </div>

        {/* 3. LOG ANALYSIS AGENT */}
        <div className="absolute top-[160px]" style={{ zIndex: 10 }}>
          <AgentNode
            id="log"
            name="Log Analyzer"
            role="User & Network Audit"
            icon={Terminal}
            x={300}
            y={200}
            status={agentStates.log}
            activeText={agentLogs.log}
            themeColor="orange"
          />
        </div>

        {/* 4. VULNERABILITY AGENT */}
        <div className="absolute right-[20px] top-[160px]" style={{ zIndex: 10 }}>
          <AgentNode
            id="vulnerability"
            name="Vulnerability Center"
            role="CVE & Host Profiling"
            icon={AlertTriangle}
            x={500}
            y={200}
            status={agentStates.vulnerability}
            activeText={agentLogs.vulnerability}
            themeColor="cyan"
          />
        </div>

        {/* 5. RESPONSE AGENT */}
        <div className="absolute bottom-[20px]" style={{ zIndex: 10 }}>
          <AgentNode
            id="response"
            name="Incident Responder"
            role="Containment & Remediation"
            icon={ShieldCheck}
            x={300}
            y={350}
            status={agentStates.response}
            activeText={agentLogs.response}
            themeColor="green"
          />
        </div>

      </div>
    </div>
  );
};
