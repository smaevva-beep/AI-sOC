import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [severityData, setSeverityData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [playbook, setPlaybook] = useState(null);
  const [filterSeverity, setFilterSeverity] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    loadDashboardData();
    loadIncidents();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsRes, severityRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/dashboard/stats`),
        axios.get(`${BACKEND_URL}/api/dashboard/severity-distribution`)
      ]);
      setDashboardStats(statsRes.data);
      setSeverityData(severityRes.data.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  const loadIncidents = async () => {
    try {
      const params = {};
      if (filterSeverity) params.severity = filterSeverity;
      if (filterStatus) params.status = filterStatus;
      
      const response = await axios.get(`${BACKEND_URL}/api/incidents`, { params });
      setIncidents(response.data.incidents);
    } catch (error) {
      console.error('Error loading incidents:', error);
    }
  };

  useEffect(() => {
    if (currentView === 'incidents') {
      loadIncidents();
    }
  }, [filterSeverity, filterStatus]);

  const handleIncidentClick = async (incident) => {
    setSelectedIncident(incident);
    setCurrentView('incident-detail');
    setAiAnalysis(incident.ai_analysis || null);
    
    if (incident.playbook_id) {
      // Playbook already exists, but we need to fetch it
      // For now, we'll trigger generation which will return existing one
    }
  };

  const runAiAnalysis = async () => {
    if (!selectedIncident) return;
    setLoading(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/incidents/${selectedIncident.id}/analyze`);
      setAiAnalysis(response.data);
      
      // Update the incident in state
      const updatedIncident = { ...selectedIncident, ai_analysis: response.data };
      setSelectedIncident(updatedIncident);
    } catch (error) {
      console.error('Error running AI analysis:', error);
      alert('Failed to run AI analysis');
    } finally {
      setLoading(false);
    }
  };

  const generatePlaybook = async () => {
    if (!selectedIncident) return;
    setLoading(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/incidents/${selectedIncident.id}/playbook`);
      setPlaybook(response.data);
    } catch (error) {
      console.error('Error generating playbook:', error);
      alert('Failed to generate playbook');
    } finally {
      setLoading(false);
    }
  };

  const updateIncidentStatus = async (status) => {
    if (!selectedIncident) return;
    try {
      await axios.patch(`${BACKEND_URL}/api/incidents/${selectedIncident.id}`, { status });
      setSelectedIncident({ ...selectedIncident, status });
      loadIncidents();
      alert('Incident status updated');
    } catch (error) {
      console.error('Error updating incident:', error);
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: '#ef4444',
      high: '#f59e0b',
      medium: '#3b82f6',
      low: '#10b981'
    };
    return colors[severity] || '#6b7280';
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  // Dashboard View
  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white" data-testid="dashboard-title">Security Operations Dashboard</h1>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full pulse-animation"></div>
          <span className="text-sm text-gray-400">System Active</span>
        </div>
      </div>

      {/* Stats Cards */}
      {dashboardStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/30 rounded-lg p-6" data-testid="critical-incidents-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Critical Incidents</p>
                <p className="text-3xl font-bold text-red-400 mt-2">{dashboardStats.critical_incidents}</p>
              </div>
              <div className="text-red-400 text-4xl">⚠️</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/10 border border-orange-500/30 rounded-lg p-6" data-testid="open-incidents-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Open Incidents</p>
                <p className="text-3xl font-bold text-orange-400 mt-2">{dashboardStats.open_incidents}</p>
              </div>
              <div className="text-orange-400 text-4xl">🔓</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30 rounded-lg p-6" data-testid="in-progress-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">In Progress</p>
                <p className="text-3xl font-bold text-blue-400 mt-2">{dashboardStats.in_progress_incidents}</p>
              </div>
              <div className="text-blue-400 text-4xl">⚙️</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-500/30 rounded-lg p-6" data-testid="mttr-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">MTTR (hours)</p>
                <p className="text-3xl font-bold text-green-400 mt-2">{dashboardStats.mttr_hours}</p>
              </div>
              <div className="text-green-400 text-4xl">⏱️</div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Incidents by Severity</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={severityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {severityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Recent Activity</h2>
          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {incidents.slice(0, 5).map((incident) => (
              <div key={incident.id} className="flex items-start space-x-3 p-3 bg-gray-800/50 rounded-lg">
                <div className="w-2 h-2 mt-2 rounded-full" style={{ backgroundColor: getSeverityColor(incident.severity) }}></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{incident.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{formatTimestamp(incident.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4 text-white">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => setCurrentView('incidents')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition"
            data-testid="view-all-incidents-btn"
          >
            View All Incidents
          </button>
          <button className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition">
            Generate Report
          </button>
          <button className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition">
            System Health
          </button>
          <button className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition">
            Settings
          </button>
        </div>
      </div>
    </div>
  );

  // Incidents List View
  const renderIncidentsList = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white" data-testid="incidents-list-title">Incident Management</h1>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition"
          data-testid="back-to-dashboard-btn"
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Filters */}
      <div className="bg-soc-dark border border-gray-700 rounded-lg p-4">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Severity</label>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 outline-none"
              data-testid="filter-severity-select"
            >
              <option value="">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-600 focus:border-blue-500 outline-none"
              data-testid="filter-status-select"
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="false_positive">False Positive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Incidents Table */}
      <div className="bg-soc-dark border border-gray-700 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Incident</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Severity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {incidents.map((incident) => (
                <tr
                  key={incident.id}
                  className="hover:bg-gray-800/50 transition cursor-pointer"
                  onClick={() => handleIncidentClick(incident)}
                  data-testid={`incident-row-${incident.id}`}
                >
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-medium text-white">{incident.title}</p>
                      <p className="text-xs text-gray-400 mt-1">{incident.description.substring(0, 80)}...</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`severity-badge severity-${incident.severity}`}>
                      {incident.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`status-badge status-${incident.status}`}>
                      {incident.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                        {incident.priority}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {formatTimestamp(incident.created_at)}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleIncidentClick(incident);
                      }}
                      className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                      data-testid={`view-incident-btn-${incident.id}`}
                    >
                      View Details →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Incident Detail View
  const renderIncidentDetail = () => {
    if (!selectedIncident) return null;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-white" data-testid="incident-detail-title">Incident Details</h1>
          <button
            onClick={() => {
              setCurrentView('incidents');
              setSelectedIncident(null);
              setAiAnalysis(null);
              setPlaybook(null);
            }}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition"
            data-testid="back-to-incidents-btn"
          >
            ← Back to Incidents
          </button>
        </div>

        {/* Incident Header */}
        <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-2">{selectedIncident.title}</h2>
              <p className="text-gray-400">{selectedIncident.description}</p>
            </div>
            <span className={`severity-badge severity-${selectedIncident.severity} ml-4`}>
              {selectedIncident.severity}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div>
              <p className="text-xs text-gray-400 uppercase">Status</p>
              <span className={`status-badge status-${selectedIncident.status} mt-1`}>
                {selectedIncident.status.replace('_', ' ')}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase">Priority</p>
              <p className="text-lg font-bold text-white mt-1">{selectedIncident.priority}/10</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase">Risk Score</p>
              <p className="text-lg font-bold text-white mt-1">{selectedIncident.risk_score}/10</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase">Created</p>
              <p className="text-sm text-white mt-1">{formatTimestamp(selectedIncident.created_at)}</p>
            </div>
          </div>
        </div>

        {/* Triage Actions */}
        <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Triage Actions</h3>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => updateIncidentStatus('in_progress')}
              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition"
              data-testid="escalate-incident-btn"
            >
              Escalate to Tier-2
            </button>
            <button
              onClick={() => updateIncidentStatus('resolved')}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
              data-testid="resolve-incident-btn"
            >
              Mark Resolved
            </button>
            <button
              onClick={() => updateIncidentStatus('false_positive')}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition"
              data-testid="false-positive-btn"
            >
              False Positive
            </button>
          </div>
        </div>

        {/* MITRE ATT&CK */}
        <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">MITRE ATT&CK Framework</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-400 mb-2">Tactics</p>
              <div className="flex flex-wrap gap-2">
                {selectedIncident.mitre_tactics.map((tactic, idx) => (
                  <span key={idx} className="mitre-tag">{tactic}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-2">Techniques</p>
              <div className="flex flex-wrap gap-2">
                {selectedIncident.mitre_techniques.map((technique, idx) => (
                  <span key={idx} className="mitre-tag">{technique}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* AI Analysis Section */}
        <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">AI-Powered Analysis</h3>
            {!aiAnalysis && (
              <button
                onClick={runAiAnalysis}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 flex items-center space-x-2"
                data-testid="run-ai-analysis-btn"
              >
                {loading ? (
                  <>
                    <div className="loading-spinner w-4 h-4 border-2"></div>
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <span>🤖</span>
                    <span>Run AI Analysis</span>
                  </>
                )}
              </button>
            )}
          </div>
          {aiAnalysis ? (
            <div className="bg-gray-800/50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-gray-400">Model: {aiAnalysis.model} | Confidence: {(aiAnalysis.confidence * 100).toFixed(0)}%</span>
                <span className="text-xs text-gray-400">{new Date(aiAnalysis.generated_at).toLocaleString()}</span>
              </div>
              <div className="text-sm text-gray-300 whitespace-pre-wrap" data-testid="ai-analysis-content">
                {aiAnalysis.analysis_text}
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No AI analysis available. Click the button above to generate analysis.</p>
          )}
        </div>

        {/* Playbook Section */}
        <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Response Playbook</h3>
            {!playbook && (
              <button
                onClick={generatePlaybook}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 flex items-center space-x-2"
                data-testid="generate-playbook-btn"
              >
                {loading ? (
                  <>
                    <div className="loading-spinner w-4 h-4 border-2"></div>
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <span>📋</span>
                    <span>Generate Playbook</span>
                  </>
                )}
              </button>
            )}
          </div>
          {playbook ? (
            <div className="space-y-4">
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                <h4 className="font-semibold text-blue-400 mb-1">{playbook.title}</h4>
                <p className="text-xs text-gray-400">Confidence: {(playbook.confidence * 100).toFixed(0)}%</p>
              </div>
              
              {playbook.prerequisites && playbook.prerequisites.length > 0 && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                  <p className="text-sm font-medium text-yellow-400 mb-2">Prerequisites:</p>
                  <ul className="list-disc list-inside text-xs text-gray-300 space-y-1">
                    {playbook.prerequisites.map((prereq, idx) => (
                      <li key={idx}>{prereq}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-3">
                {playbook.steps.map((step, idx) => (
                  <div key={idx} className="bg-gray-800/50 rounded-lg p-4 border-l-4" style={{ borderColor: getSeverityColor('medium') }}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                          {step.step_number}
                        </div>
                        <div>
                          <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-400 rounded">{step.phase}</span>
                        </div>
                      </div>
                      <span className="text-xs text-gray-400">{step.duration_estimate}</span>
                    </div>
                    <p className="text-sm text-white font-medium mb-2 ml-11">{step.action}</p>
                    {step.commands && step.commands.length > 0 && (
                      <div className="ml-11 mt-2">
                        <p className="text-xs text-gray-400 mb-1">Commands:</p>
                        <div className="bg-gray-900 rounded p-2 text-xs text-green-400 font-mono">
                          {step.commands.map((cmd, cmdIdx) => (
                            <div key={cmdIdx}>• {cmd}</div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-sm">No playbook generated. Click the button above to create a response playbook.</p>
          )}
        </div>

        {/* Affected Assets & IOCs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Affected Assets</h3>
            <div className="space-y-2">
              {selectedIncident.affected_assets.map((asset, idx) => (
                <div key={idx} className="bg-gray-800/50 px-3 py-2 rounded text-sm text-gray-300 font-mono">
                  🖥️ {asset}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-soc-dark border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Indicators of Compromise</h3>
            <div className="space-y-3 text-sm">
              {Object.entries(selectedIncident.indicators).map(([type, values]) => (
                <div key={type}>
                  <p className="text-gray-400 uppercase text-xs mb-1">{type}</p>
                  {values.map((value, idx) => (
                    <div key={idx} className="bg-red-500/10 border border-red-500/30 px-3 py-1 rounded text-red-400 font-mono text-xs mb-1">
                      {value}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-soc-darker">
      {/* Navigation */}
      <nav className="bg-soc-dark border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">🛡️</div>
              <div>
                <h1 className="text-xl font-bold text-white">AI-SOC Analyst</h1>
                <p className="text-xs text-gray-400">Security Operations Center</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-4 py-2 rounded-lg transition ${
                  currentView === 'dashboard'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
                data-testid="nav-dashboard-btn"
              >
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('incidents')}
                className={`px-4 py-2 rounded-lg transition ${
                  currentView === 'incidents' || currentView === 'incident-detail'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
                data-testid="nav-incidents-btn"
              >
                Incidents
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'incidents' && renderIncidentsList()}
        {currentView === 'incident-detail' && renderIncidentDetail()}
      </main>
    </div>
  );
}

export default App;