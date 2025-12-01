import React, { useState, useEffect } from 'react';
import { CampaignService } from '../../services/CampaignService.js';
import './RenewalSnapshots.css';

export default function RenewalSnapshots({ renewalData, onActionTaken }) {
  const [campaignService] = useState(() => new CampaignService());
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [campaignScripts, setCampaignScripts] = useState({});
  const [recommendations, setRecommendations] = useState({});
  const [upsellSuggestions, setUpsellSuggestions] = useState({});
  const [optimalChannels, setOptimalChannels] = useState({});
  const [loading, setLoading] = useState(false);

  const generateCampaignScript = async (customer, type = 'renewal', channel = 'email') => {
    try {
      setLoading(true);
      const script = await campaignService.generateCampaignScript(customer, type, channel);
      setCampaignScripts(prev => ({
        ...prev,
        [`${customer.id}_${type}_${channel}`]: script
      }));
    } catch (error) {
      console.error('Error generating campaign script:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCustomerRecommendations = async (customer) => {
    try {
      const [actions, channels, upsells] = await Promise.all([
        campaignService.getRecommendedActions(customer),
        campaignService.getOptimalChannels(customer),
        campaignService.getUpsellSuggestions(customer)
      ]);

      setRecommendations(prev => ({ ...prev, [customer.id]: actions }));
      setOptimalChannels(prev => ({ ...prev, [customer.id]: channels }));
      setUpsellSuggestions(prev => ({ ...prev, [customer.id]: upsells }));
    } catch (error) {
      console.error('Error loading customer recommendations:', error);
    }
  };

  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer);
    loadCustomerRecommendations(customer);
  };

  const getRiskBadgeClass = (riskScore) => {
    if (riskScore >= 70) return 'risk-critical';
    if (riskScore >= 50) return 'risk-high';
    if (riskScore >= 30) return 'risk-medium';
    return 'risk-low';
  };

  const getTierBadgeClass = (tier) => {
    const tierClasses = {
      enterprise: 'tier-enterprise',
      premium: 'tier-premium',
      standard: 'tier-standard',
      basic: 'tier-basic'
    };
    return tierClasses[tier] || 'tier-standard';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get high-priority customers for snapshots
  const highPriorityCustomers = renewalData
    .filter(customer => customer.churnRiskScore >= 40 || customer.tier === 'enterprise')
    .sort((a, b) => b.churnRiskScore - a.churnRiskScore)
    .slice(0, 5);

  return (
    <div className="renewal-snapshots">
      <div className="snapshots-header">
        <h2>🔍 Renewal Review Snapshots</h2>
        <p>Customer-specific actions and personalized campaign recommendations</p>
      </div>

      <div className="snapshots-grid">
        {/* Customer Priority List */}
        <div className="snapshot-widget customer-priority">
          <h3>⚠️ High-Priority Customers</h3>
          <div className="customer-list">
            {highPriorityCustomers.map(customer => (
              <div 
                key={customer.id} 
                className={`customer-card ${selectedCustomer?.id === customer.id ? 'selected' : ''}`}
                onClick={() => handleCustomerSelect(customer)}
              >
                <div className="customer-header">
                  <span className="customer-name">{customer.customerName}</span>
                  <div className="badges">
                    <span className={`tier-badge ${getTierBadgeClass(customer.tier)}`}>
                      {customer.tier}
                    </span>
                    <span className={`risk-badge ${getRiskBadgeClass(customer.churnRiskScore)}`}>
                      {customer.churnRiskScore}% risk
                    </span>
                  </div>
                </div>
                <div className="customer-metrics">
                  <div className="metric">
                    <span className="metric-label">CLV:</span>
                    <span className="metric-value">{Math.round(customer.clvScore)}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Value:</span>
                    <span className="metric-value">{formatCurrency(customer.currentValue)}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Days:</span>
                    <span className="metric-value">{customer.daysToRenewal}</span>
                  </div>
                </div>
                <div className="quick-actions">
                  <button 
                    className="action-btn primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onActionTaken?.('contact', customer);
                    }}
                  >
                    Contact
                  </button>
                  <button 
                    className="action-btn secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onActionTaken?.('escalate', customer);
                    }}
                  >
                    Escalate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Campaign Scripts */}
        <div className="snapshot-widget campaign-scripts">
          <h3>🤖 AI-Powered Campaign Scripts</h3>
          {selectedCustomer ? (
            <div className="script-generator">
              <div className="customer-context">
                <h4>{selectedCustomer.customerName}</h4>
                <p>Generate personalized scripts based on {selectedCustomer.tier} tier, {selectedCustomer.churnRiskScore}% risk score</p>
              </div>
              
              <div className="script-controls">
                <div className="control-group">
                  <label>Campaign Type:</label>
                  <select id="campaignType">
                    <option value="renewal">Renewal</option>
                    <option value="upsell">Upsell</option>
                    <option value="winback">Win-back</option>
                  </select>
                </div>
                
                <div className="control-group">
                  <label>Channel:</label>
                  <select id="channel">
                    <option value="email">Email</option>
                    <option value="phone">Phone Call</option>
                    <option value="sms">SMS</option>
                    <option value="advisor">Account Advisor</option>
                  </select>
                </div>
                
                <button 
                  className="generate-btn"
                  onClick={() => {
                    const type = document.getElementById('campaignType').value;
                    const channel = document.getElementById('channel').value;
                    generateCampaignScript(selectedCustomer, type, channel);
                  }}
                  disabled={loading}
                >
                  {loading ? 'Generating...' : 'Generate Script'}
                </button>
              </div>

              {Object.entries(campaignScripts)
                .filter(([key]) => key.startsWith(selectedCustomer.id))
                .map(([key, script]) => (
                  <div key={key} className="generated-script">
                    <div className="script-meta">
                      <span>Generated for {script.metadata.channel} - {script.metadata.campaignType}</span>
                      <div className="performance-estimate">
                        Open: {script.metadata.estimatedPerformance.openRate}% | 
                        Click: {script.metadata.estimatedPerformance.clickRate}% |
                        Convert: {script.metadata.estimatedPerformance.conversionRate}%
                      </div>
                    </div>
                    <div className="script-content">
                      <pre>{script.script}</pre>
                    </div>
                    <div className="script-actions">
                      <button className="action-btn">Use Script</button>
                      <button className="action-btn secondary">Edit</button>
                      <button className="action-btn secondary">Save Template</button>
                    </div>
                  </div>
                ))
              }
            </div>
          ) : (
            <div className="no-selection">
              <p>Select a customer from the priority list to generate personalized campaign scripts</p>
            </div>
          )}
        </div>

        {/* Churn Mitigation Actions */}
        <div className="snapshot-widget churn-mitigation">
          <h3>🛡️ Churn Mitigation Actions</h3>
          {selectedCustomer && recommendations[selectedCustomer.id] ? (
            <div className="recommendation-list">
              {recommendations[selectedCustomer.id]
                .filter(rec => rec.type === 'churn_mitigation')
                .map((rec, index) => (
                  <div key={index} className={`recommendation-card priority-${rec.priority}`}>
                    <div className="rec-header">
                      <span className="rec-title">{rec.action}</span>
                      <span className={`priority-badge priority-${rec.priority}`}>{rec.priority}</span>
                    </div>
                    <p className="rec-description">{rec.description}</p>
                    <div className="rec-details">
                      <span className="rec-timeline">Timeline: {rec.timeline}</span>
                      <span className="rec-impact">Impact: {rec.expectedImpact}</span>
                    </div>
                    <div className="rec-actions">
                      <button 
                        className="action-btn primary"
                        onClick={() => onActionTaken?.('implement', selectedCustomer, rec)}
                      >
                        Implement
                      </button>
                      <button className="action-btn secondary">Schedule</button>
                    </div>
                  </div>
                ))
              }
            </div>
          ) : (
            <div className="no-selection">
              <p>Select a high-risk customer to view mitigation recommendations</p>
            </div>
          )}
        </div>

        {/* Cross-Sell/Upsell Suggestions */}
        <div className="snapshot-widget upsell-suggestions">
          <h3>📈 Cross-Sell/Upsell Opportunities</h3>
          {selectedCustomer && upsellSuggestions[selectedCustomer.id] ? (
            <div className="upsell-list">
              {upsellSuggestions[selectedCustomer.id].map((suggestion, index) => (
                <div key={index} className="upsell-card">
                  <div className="upsell-header">
                    <span className="upsell-product">{suggestion.product}</span>
                    <span className="upsell-value">{formatCurrency(suggestion.estimatedValue)}</span>
                  </div>
                  <div className="upsell-scores">
                    <div className="score">
                      <span className="score-label">Affinity:</span>
                      <div className="score-bar">
                        <div 
                          className="score-fill" 
                          style={{ width: `${suggestion.affinityScore}%` }}
                        ></div>
                      </div>
                      <span className="score-value">{suggestion.affinityScore}%</span>
                    </div>
                    <div className="score">
                      <span className="score-label">Conversion:</span>
                      <div className="score-bar">
                        <div 
                          className="score-fill" 
                          style={{ width: `${suggestion.conversionLikelihood}%` }}
                        ></div>
                      </div>
                      <span className="score-value">{suggestion.conversionLikelihood}%</span>
                    </div>
                  </div>
                  <p className="upsell-reasoning">{suggestion.reasoning}</p>
                  <div className="upsell-actions">
                    <button 
                      className="action-btn primary"
                      onClick={() => onActionTaken?.('add_to_campaign', selectedCustomer, suggestion)}
                    >
                      Add to Campaign
                    </button>
                    <button className="action-btn secondary">Learn More</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-selection">
              <p>Select a customer to view personalized upsell opportunities</p>
            </div>
          )}
        </div>

        {/* Multi-Channel Outreach Strategy */}
        <div className="snapshot-widget outreach-strategy">
          <h3>📱 Multi-Channel Outreach Strategy</h3>
          {selectedCustomer && optimalChannels[selectedCustomer.id] ? (
            <div className="channel-recommendations">
              <div className="strategy-header">
                <h4>Recommended for {selectedCustomer.customerName}</h4>
                <p>Optimized based on engagement history and tier preferences</p>
              </div>
              
              {optimalChannels[selectedCustomer.id].map((channel, index) => (
                <div key={index} className={`channel-card rank-${index + 1}`}>
                  <div className="channel-header">
                    <span className="channel-name">{channel.label}</span>
                    <span className="channel-rank">#{index + 1}</span>
                  </div>
                  <div className="channel-metrics">
                    <div className="metric">
                      <span>Effectiveness: {channel.effectiveness}%</span>
                    </div>
                    <div className="metric">
                      <span>Preference: {channel.preferenceScore}%</span>
                    </div>
                  </div>
                  <p className="channel-reason">{channel.reason}</p>
                  <div className="channel-details">
                    <span className="best-time">Best time: {channel.bestTime}</span>
                  </div>
                  <div className="channel-actions">
                    <button 
                      className="action-btn primary"
                      onClick={() => generateCampaignScript(selectedCustomer, 'renewal', channel.name)}
                    >
                      Create {channel.label} Campaign
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-selection">
              <p>Select a customer to view optimal outreach channels and timing</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}