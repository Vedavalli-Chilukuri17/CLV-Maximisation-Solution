import React, { useState, useEffect, useMemo } from 'react';
import { RenewalService } from './services/renewal/RenewalService.js';
import { CampaignService } from './services/CampaignService.js';
import RenewalSnapshots from './components/renewal/RenewalSnapshots.jsx';
import UpcomingRenewals from './components/renewal/UpcomingRenewals.jsx';
import CampaignDesigner from './components/campaign/CampaignDesigner.jsx';
import './RenewalWorkspace.css';

export default function RenewalWorkspace() {
  const [activeTab, setActiveTab] = useState('overview');
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Initialize services
  const renewalService = useMemo(() => new RenewalService(), []);
  const campaignService = useMemo(() => new CampaignService(), []);

  // Update timestamp every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="overview-tab">
            <div className="overview-grid">
              <div className="overview-card">
                <div className="card-icon">🎯</div>
                <div className="card-content">
                  <h3>Renewal Pipeline</h3>
                  <p>Track and manage upcoming renewals with predictive analytics and risk assessment.</p>
                  <button 
                    className="card-action-btn"
                    onClick={() => setActiveTab('pipeline')}
                  >
                    View Pipeline →
                  </button>
                </div>
              </div>

              <div className="overview-card">
                <div className="card-icon">📸</div>
                <div className="card-content">
                  <h3>Renewal Snapshots</h3>
                  <p>Centralized interface for reviewing renewal readiness and customer-specific actions.</p>
                  <button 
                    className="card-action-btn"
                    onClick={() => setActiveTab('snapshots')}
                  >
                    View Snapshots →
                  </button>
                </div>
              </div>

              <div className="overview-card">
                <div className="card-icon">🤖</div>
                <div className="card-content">
                  <h3>Campaign Designer</h3>
                  <p>Create AI-powered, personalized campaigns with multi-channel delivery.</p>
                  <button 
                    className="card-action-btn"
                    onClick={() => setActiveTab('campaigns')}
                  >
                    Design Campaign →
                  </button>
                </div>
              </div>

              <div className="overview-card">
                <div className="card-icon">💡</div>
                <div className="card-content">
                  <h3>Insights & Analytics</h3>
                  <p>Predictive insights, performance metrics, and strategic recommendations.</p>
                  <button 
                    className="card-action-btn"
                    onClick={() => setActiveTab('insights')}
                  >
                    View Insights →
                  </button>
                </div>
              </div>
            </div>
            
            <div className="quick-stats">
              <h3>📊 Quick Stats</h3>
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-value">247</div>
                  <div className="stat-label">Active Opportunities</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">$2.4M</div>
                  <div className="stat-label">Pipeline Value</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">23</div>
                  <div className="stat-label">High Risk Customers</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">85%</div>
                  <div className="stat-label">Avg. Retention Rate</div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'snapshots':
        return <RenewalSnapshots renewalService={renewalService} />;

      case 'pipeline':
        return <UpcomingRenewals renewalService={renewalService} />;

      case 'campaigns':
        return <CampaignDesigner campaignService={campaignService} />;

      case 'insights':
        return (
          <div className="insights-tab">
            <div className="insights-header">
              <h2>💡 Predictive Insights & Analytics</h2>
              <p>Strategic recommendations and performance benchmarks</p>
            </div>
            
            <div className="insights-grid">
              <div className="insight-card">
                <h3>🔮 Predictive Analytics</h3>
                <div className="insight-content">
                  <div className="prediction-item">
                    <strong>Churn Prediction Accuracy:</strong>
                    <span className="prediction-value">92.4%</span>
                  </div>
                  <div className="prediction-item">
                    <strong>Revenue at Risk (Next 90 days):</strong>
                    <span className="prediction-value risk">$1.2M</span>
                  </div>
                  <div className="prediction-item">
                    <strong>Recommended Actions:</strong>
                    <span className="prediction-value">47 pending</span>
                  </div>
                </div>
              </div>

              <div className="insight-card">
                <h3>📈 Performance Trends</h3>
                <div className="trend-metrics">
                  <div className="trend-item">
                    <span className="trend-label">Campaign Effectiveness</span>
                    <div className="trend-bar">
                      <div className="trend-fill" style={{width: '78%'}}></div>
                    </div>
                    <span className="trend-value">78% ↑</span>
                  </div>
                  <div className="trend-item">
                    <span className="trend-label">Customer Engagement</span>
                    <div className="trend-bar">
                      <div className="trend-fill" style={{width: '65%'}}></div>
                    </div>
                    <span className="trend-value">65% ↓</span>
                  </div>
                  <div className="trend-item">
                    <span className="trend-label">Retention Rate</span>
                    <div className="trend-bar">
                      <div className="trend-fill" style={{width: '85%'}}></div>
                    </div>
                    <span className="trend-value">85% ↑</span>
                  </div>
                </div>
              </div>

              <div className="insight-card">
                <h3>🎯 Strategic Recommendations</h3>
                <div className="recommendations">
                  <div className="recommendation-item">
                    <div className="rec-priority high">HIGH</div>
                    <div className="rec-content">
                      <strong>Focus on Enterprise Tier</strong>
                      <p>17% higher churn risk detected in enterprise customers. Immediate executive outreach recommended.</p>
                    </div>
                  </div>
                  <div className="recommendation-item">
                    <div className="rec-priority medium">MED</div>
                    <div className="rec-content">
                      <strong>Optimize Email Campaigns</strong>
                      <p>Email campaigns show 23% higher engagement than phone outreach. Shift budget allocation.</p>
                    </div>
                  </div>
                  <div className="recommendation-item">
                    <div className="rec-priority low">LOW</div>
                    <div className="rec-content">
                      <strong>Expand Upsell Programs</strong>
                      <p>Gold tier customers show 68% propensity for analytics suite upgrade.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="settings-tab">
            <div className="settings-header">
              <h2>⚙️ Settings & Configuration</h2>
              <p>Configure system preferences and automation rules</p>
            </div>
            
            <div className="settings-grid">
              <div className="setting-group">
                <h3>🔔 Notification Settings</h3>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    High-risk customer alerts
                  </label>
                </div>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    Campaign performance updates
                  </label>
                </div>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" />
                    Weekly pipeline reports
                  </label>
                </div>
              </div>

              <div className="setting-group">
                <h3>🤖 AI Configuration</h3>
                <div className="setting-item">
                  <label>Default Campaign Tone:</label>
                  <select>
                    <option>Professional</option>
                    <option>Friendly</option>
                    <option>Urgent</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Risk Threshold (%):</label>
                  <input type="range" min="0" max="100" defaultValue="70" />
                </div>
              </div>

              <div className="setting-group">
                <h3>📊 Data Refresh</h3>
                <div className="setting-item">
                  <label>Auto-refresh interval:</label>
                  <select>
                    <option>5 minutes</option>
                    <option>15 minutes</option>
                    <option>30 minutes</option>
                    <option>1 hour</option>
                  </select>
                </div>
                <div className="setting-item">
                  <button className="refresh-btn">🔄 Refresh All Data</button>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <div>Tab not found</div>;
    }
  };

  return (
    <div className="renewal-workspace">
      {/* Header */}
      <div className="workspace-header">
        <div className="header-content">
          <div className="header-title">
            <h1>🔄 CLV Maximisation - Renewal Management</h1>
            <p>Predictive renewal tracking, personalized campaign scripting, and churn mitigation</p>
          </div>
          <div className="user-info">
            <div className="user-name">Emma Thompson</div>
            <div className="timestamp">Last updated: {formatTime(currentTime)}</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="tab-navigation">
        <button 
          className={`nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <span className="tab-icon">📊</span>
          <span className="tab-label">Overview</span>
        </button>
        <button 
          className={`nav-tab ${activeTab === 'snapshots' ? 'active' : ''}`}
          onClick={() => setActiveTab('snapshots')}
        >
          <span className="tab-icon">📸</span>
          <span className="tab-label">Renewal Snapshots</span>
        </button>
        <button 
          className={`nav-tab ${activeTab === 'pipeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('pipeline')}
        >
          <span className="tab-icon">🔄</span>
          <span className="tab-label">Pipeline</span>
        </button>
        <button 
          className={`nav-tab ${activeTab === 'campaigns' ? 'active' : ''}`}
          onClick={() => setActiveTab('campaigns')}
        >
          <span className="tab-icon">🎨</span>
          <span className="tab-label">Campaign Scripts</span>
        </button>
        <button 
          className={`nav-tab ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          <span className="tab-icon">💡</span>
          <span className="tab-label">Insights</span>
        </button>
        <button 
          className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <span className="tab-icon">⚙️</span>
          <span className="tab-label">Settings</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {renderTabContent()}
      </div>
    </div>
  );
}