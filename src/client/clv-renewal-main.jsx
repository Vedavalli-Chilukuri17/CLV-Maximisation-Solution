import React, { useState, useEffect, useMemo } from 'react';
import { RenewalService } from './services/RenewalService.js';
import RenewalSnapshots from './components/renewal/RenewalSnapshots.jsx';
import UpcomingRenewals from './components/renewal/UpcomingRenewals.jsx';
import CampaignDesigner from './components/campaign/CampaignDesigner.jsx';
import './clv-renewal-main.css';

export default function CLVRenewalWorkspace() {
  const [renewalService] = useState(() => new RenewalService());
  const [activeTab, setActiveTab] = useState('overview');
  const [renewalData, setRenewalData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    loadRenewalData();
  }, []);

  const loadRenewalData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const opportunities = await renewalService.getRenewalOpportunities();
      const transformedData = opportunities.map(opp => 
        renewalService.transformOpportunityData(opp)
      );
      
      setRenewalData(transformedData);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to load renewal data. Please try again.');
      console.error('Error loading renewal data:', err);
    } finally {
      setLoading(false);
    }
  };

  const pipelineMetrics = useMemo(() => {
    if (!renewalData.length) return null;
    return renewalService.calculatePipelineMetrics(
      renewalData.map(data => ({ 
        ...data, 
        sys_id: { value: data.id }
      }))
    );
  }, [renewalData, renewalService]);

  const handleCustomerSelect = (customer) => {
    console.log('Customer selected:', customer);
    // Could open a detailed modal or navigate to customer details
  };

  const handleActionTaken = (action, customer, context) => {
    console.log('Action taken:', { action, customer, context });
    
    // Handle different actions
    switch (action) {
      case 'contact':
        alert(`Initiating contact with ${customer.customerName}`);
        break;
      case 'escalate':
        alert(`Escalating ${customer.customerName} to senior management`);
        break;
      case 'implement':
        alert(`Implementing recommendation: ${context?.action}`);
        break;
      case 'add_to_campaign':
        alert(`Adding ${context?.product} to campaign for ${customer.customerName}`);
        break;
      default:
        console.log('Unhandled action:', action);
    }
  };

  const handleCampaignCreated = (campaign) => {
    console.log('Campaign created:', campaign);
    alert(`Campaign "${campaign.name}" launched successfully!`);
    setActiveTab('overview');
  };

  const refreshData = () => {
    loadRenewalData();
  };

  const exportData = () => {
    const csvData = renewalData.map(renewal => ({
      'Customer Name': renewal.customerName,
      'Tier': renewal.tier,
      'Renewal Date': renewal.renewalDate,
      'Contract Value': renewal.currentValue,
      'CLV Score': renewal.clvScore,
      'Churn Risk': renewal.churnRiskScore,
      'Days to Renewal': renewal.daysToRenewal,
      'Status': renewal.status
    }));
    
    const csv = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `renewal-pipeline-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="overview-content">
            <div className="overview-grid">
              {/* Key Metrics */}
              <div className="metric-cards">
                <div className="metric-card total">
                  <div className="metric-icon">📊</div>
                  <div className="metric-content">
                    <div className="metric-value">{pipelineMetrics?.total || 0}</div>
                    <div className="metric-label">Total Opportunities</div>
                    <div className="metric-sublabel">
                      ${(pipelineMetrics?.totalValue || 0).toLocaleString()}
                    </div>
                  </div>
                </div>
                
                <div className="metric-card high-risk">
                  <div className="metric-icon">⚠️</div>
                  <div className="metric-content">
                    <div className="metric-value">{pipelineMetrics?.highRisk || 0}</div>
                    <div className="metric-label">High Risk Customers</div>
                    <div className="metric-sublabel">Immediate attention needed</div>
                  </div>
                </div>
                
                <div className="metric-card thirty-days">
                  <div className="metric-icon">🚨</div>
                  <div className="metric-content">
                    <div className="metric-value">{pipelineMetrics?.thirtyDays?.count || 0}</div>
                    <div className="metric-label">30-Day Pipeline</div>
                    <div className="metric-sublabel">
                      ${(pipelineMetrics?.thirtyDays?.value || 0).toLocaleString()}
                    </div>
                  </div>
                </div>
                
                <div className="metric-card avg-clv">
                  <div className="metric-icon">💎</div>
                  <div className="metric-content">
                    <div className="metric-value">{Math.round(pipelineMetrics?.averageClv || 0)}</div>
                    <div className="metric-label">Average CLV Score</div>
                    <div className="metric-sublabel">Customer lifetime value</div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="quick-actions-panel">
                <h3>🚀 Quick Actions</h3>
                <div className="action-buttons">
                  <button 
                    className="action-btn primary"
                    onClick={() => setActiveTab('snapshots')}
                  >
                    📸 Review Customer Snapshots
                  </button>
                  <button 
                    className="action-btn primary"
                    onClick={() => setActiveTab('pipeline')}
                  >
                    🔄 View Full Pipeline
                  </button>
                  <button 
                    className="action-btn secondary"
                    onClick={() => setActiveTab('campaigns')}
                  >
                    🎨 Create Campaign
                  </button>
                  <button 
                    className="action-btn secondary"
                    onClick={exportData}
                  >
                    📊 Export Report
                  </button>
                </div>
              </div>

              {/* Recent Insights */}
              <div className="insights-panel">
                <h3>💡 Recent Insights</h3>
                <div className="insight-items">
                  <div className="insight-item">
                    <div className="insight-icon">🔍</div>
                    <div className="insight-content">
                      <h4>High-Value Customer Alert</h4>
                      <p>3 enterprise customers showing increased churn risk this week</p>
                      <span className="insight-time">2 hours ago</span>
                    </div>
                  </div>
                  
                  <div className="insight-item">
                    <div className="insight-icon">📈</div>
                    <div className="insight-content">
                      <h4>Campaign Performance</h4>
                      <p>Last renewal campaign achieved 34% higher conversion rate</p>
                      <span className="insight-time">1 day ago</span>
                    </div>
                  </div>
                  
                  <div className="insight-item">
                    <div className="insight-icon">🎯</div>
                    <div className="insight-content">
                      <h4>Upsell Opportunity</h4>
                      <p>15 customers showing high affinity for advanced analytics</p>
                      <span className="insight-time">3 days ago</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pipeline Breakdown */}
              <div className="pipeline-breakdown">
                <h3>📊 Pipeline Breakdown</h3>
                <div className="breakdown-chart">
                  <div className="breakdown-item">
                    <div className="breakdown-label">30 Days</div>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill thirty" 
                        style={{ 
                          width: pipelineMetrics ? 
                            `${(pipelineMetrics.thirtyDays.count / pipelineMetrics.total * 100)}%` : 
                            '0%' 
                        }}
                      ></div>
                    </div>
                    <div className="breakdown-value">
                      {pipelineMetrics?.thirtyDays?.count || 0}
                    </div>
                  </div>
                  
                  <div className="breakdown-item">
                    <div className="breakdown-label">60 Days</div>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill sixty" 
                        style={{ 
                          width: pipelineMetrics ? 
                            `${(pipelineMetrics.sixtyDays.count / pipelineMetrics.total * 100)}%` : 
                            '0%' 
                        }}
                      ></div>
                    </div>
                    <div className="breakdown-value">
                      {pipelineMetrics?.sixtyDays?.count || 0}
                    </div>
                  </div>
                  
                  <div className="breakdown-item">
                    <div className="breakdown-label">90 Days</div>
                    <div className="breakdown-bar">
                      <div 
                        className="breakdown-fill ninety" 
                        style={{ 
                          width: pipelineMetrics ? 
                            `${(pipelineMetrics.ninetyDays.count / pipelineMetrics.total * 100)}%` : 
                            '0%' 
                        }}
                      ></div>
                    </div>
                    <div className="breakdown-value">
                      {pipelineMetrics?.ninetyDays?.count || 0}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'snapshots':
        return (
          <RenewalSnapshots 
            renewalData={renewalData}
            onActionTaken={handleActionTaken}
          />
        );

      case 'pipeline':
        return (
          <UpcomingRenewals
            renewalData={renewalData}
            onCustomerSelect={handleCustomerSelect}
            onActionTaken={handleActionTaken}
          />
        );

      case 'campaigns':
        return (
          <CampaignDesigner
            onCampaignCreated={handleCampaignCreated}
          />
        );

      case 'insights':
        return (
          <div className="insights-content">
            <div className="insights-header">
              <h2>💡 Predictive Insights & Analytics</h2>
              <p>AI-powered recommendations and performance benchmarks</p>
            </div>
            
            <div className="insights-grid">
              <div className="insight-widget">
                <h3>🎯 Predictive Recommendations</h3>
                <p>AI-generated insights for optimizing renewal strategies</p>
                <button className="action-btn primary">View Insights</button>
              </div>
              
              <div className="insight-widget">
                <h3>📊 Performance Benchmarks</h3>
                <p>Compare your metrics against industry standards</p>
                <button className="action-btn primary">View Benchmarks</button>
              </div>
            </div>
          </div>
        );

      default:
        return <div>Content not found</div>;
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <h2>Loading Renewal Workspace...</h2>
        <p>Fetching the latest renewal data and analytics</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">⚠️</div>
        <h2>Unable to Load Workspace</h2>
        <p>{error}</p>
        <button className="action-btn primary" onClick={loadRenewalData}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="clv-renewal-workspace">
      <div className="workspace-header">
        <div className="header-content">
          <div className="title-section">
            <h1>🔄 Renewal Management Workspace</h1>
            <p>Predictive renewal tracking, personalized campaigns, and churn mitigation</p>
          </div>
          <div className="header-actions">
            <div className="user-info">
              <div className="user-name">Emma Thompson</div>
              <div className="timestamp">
                Last updated: {formatTime(lastUpdated)}
              </div>
            </div>
            <button className="refresh-btn" onClick={refreshData} title="Refresh Data">
              🔄
            </button>
          </div>
        </div>
      </div>

      <div className="workspace-navigation">
        <div className="nav-tabs">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'snapshots', label: 'Renewal Snapshots', icon: '📸' },
            { id: 'pipeline', label: 'Pipeline', icon: '🔄' },
            { id: 'campaigns', label: 'Campaign Designer', icon: '🎨' },
            { id: 'insights', label: 'Insights', icon: '💡' }
          ].map(tab => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="workspace-content">
        {renderTabContent()}
      </div>
    </div>
  );
}