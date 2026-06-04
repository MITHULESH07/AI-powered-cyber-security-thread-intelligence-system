import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { DashboardOverview } from './components/DashboardOverview';
import { ThreatIntel } from './components/ThreatIntel';
import { LogViewer } from './components/LogViewer';
import { VulnerabilityCenter } from './components/VulnerabilityCenter';
import { IncidentWorkspace } from './components/IncidentWorkspace';
import { AgentConsoleView } from './components/AgentConsoleView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { checkDatabaseConnection } from './services/api';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [threatLevel, setThreatLevel] = useState<'critical' | 'high' | 'elevated' | 'normal'>('elevated');
  const [systemRiskScore, setSystemRiskScore] = useState(48);
  const [isDbOnline, setIsDbOnline] = useState(false);

  // Poll database connection
  useEffect(() => {
    const checkConn = async () => {
      const online = await checkDatabaseConnection();
      setIsDbOnline(online);
    };
    checkConn();
    const interval = setInterval(checkConn, 10000);
    return () => clearInterval(interval);
  }, []);

  // Synchronize risk score dynamically when threat level changes
  useEffect(() => {
    switch (threatLevel) {
      case 'critical':
        setSystemRiskScore(92);
        break;
      case 'high':
        setSystemRiskScore(78);
        break;
      case 'elevated':
        setSystemRiskScore(48);
        break;
      case 'normal':
        setSystemRiskScore(15);
        break;
      default:
        setSystemRiskScore(48);
    }
  }, [threatLevel]);

  // Tab router
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardOverview 
            threatLevel={threatLevel} 
            systemRiskScore={systemRiskScore} 
            setActiveTab={setActiveTab}
            isDbOnline={isDbOnline}
          />
        );
      case 'threats':
        return <ThreatIntel isDbOnline={isDbOnline} />;
      case 'logs':
        return <LogViewer isDbOnline={isDbOnline} />;
      case 'vulnerabilities':
        return <VulnerabilityCenter isDbOnline={isDbOnline} />;
      case 'incidents':
        return <IncidentWorkspace isDbOnline={isDbOnline} />;
      case 'agents':
        return <AgentConsoleView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'settings':
        return <SettingsView isDbOnline={isDbOnline} />;
      default:
        return (
          <DashboardOverview 
            threatLevel={threatLevel} 
            systemRiskScore={systemRiskScore} 
            setActiveTab={setActiveTab}
            isDbOnline={isDbOnline}
          />
        );
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      threatLevel={threatLevel} 
      setThreatLevel={setThreatLevel}
      systemRiskScore={systemRiskScore}
      isDbOnline={isDbOnline}
    >
      {renderTabContent()}
    </Layout>
  );
}

export default App;
