import React, { useState, useEffect } from 'react'
import { display, value } from '../utils/fields.js'

export default function CampaignScripts({ opportunities, service, onRefresh }) {
  const [selectedCustomer, setSelectedCustomer] = useState('')
  const [selectedChannel, setSelectedChannel] = useState('email')
  const [generatedScript, setGeneratedScript] = useState('')
  const [campaignTemplates, setCampaignTemplates] = useState({})
  const [loading, setLoading] = useState(false)

  const channels = [
    { id: 'email', name: 'Email', icon: '📧' },
    { id: 'phone', name: 'Phone Call', icon: '📞' },
    { id: 'app', name: 'In-App Notification', icon: '📱' },
    { id: 'advisor', name: 'Account Advisor', icon: '👤' }
  ]

  const campaignTypes = [
    { id: 'early_renewal', name: 'Early Renewal Incentive' },
    { id: 'loyalty_reward', name: 'Loyalty Reward' },
    { id: 'upsell_cross_sell', name: 'Upsell/Cross-sell' },
    { id: 'retention_offer', name: 'Retention Offer' },
    { id: 'win_back', name: 'Win-back Campaign' }
  ]

  const generateScript = async () => {
    if (!selectedCustomer) return

    const customer = opportunities.find(opp => value(opp.sys_id) === selectedCustomer)
    if (!customer) return

    setLoading(true)
    try {
      const script = await service.generateCampaignScript(customer, selectedChannel)
      setGeneratedScript(script)
      
      // Save to templates
      setCampaignTemplates(prev => ({
        ...prev,
        [`${selectedCustomer}-${selectedChannel}`]: script
      }))
    } catch (error) {
      console.error('Error generating script:', error)
    }
    setLoading(false)
  }

  const saveCampaign = async () => {
    if (!selectedCustomer || !generatedScript) return

    const customer = opportunities.find(opp => value(opp.sys_id) === selectedCustomer)
    if (!customer) return

    try {
      const campaignData = {
        renewal_opportunity: selectedCustomer,
        campaign_type: 'retention_offer',
        channel: selectedChannel,
        script_content: generatedScript,
        subject_line: getSubjectLine(customer, selectedChannel),
        status: 'draft'
      }

      await service.createCampaign(campaignData)
      alert('Campaign saved successfully!')
      onRefresh()
    } catch (error) {
      console.error('Error saving campaign:', error)
      alert('Error saving campaign')
    }
  }

  const getSubjectLine = (customer, channel) => {
    const customerName = display(customer.customer_account)
    const tier = display(customer.tier)
    
    const subjects = {
      email: {
        enterprise: `${customerName} - Exclusive Enterprise Renewal Opportunity`,
        premium: `${customerName} - Your Premium Renewal Benefits`,
        standard: `${customerName} - Renewal Time: Let's Continue Your Success`,
        basic: `${customerName} - Your Renewal is Coming Up`
      },
      app: {
        enterprise: 'Exclusive Enterprise Renewal Benefits Available',
        premium: 'Premium Renewal: Enhanced Features Await',
        standard: 'Your Renewal: Continue Your Journey',
        basic: 'Renewal Notice: Keep Your Access Active'
      }
    }

    return subjects[channel] ? subjects[channel][tier] || subjects[channel]['standard'] : 'Renewal Notice'
  }

  const getPersonalizationTokens = (customer) => {
    return {
      customer_name: display(customer.customer_account),
      tier: display(customer.tier),
      renewal_date: display(customer.renewal_date),
      contract_value: display(customer.current_value),
      clv_score: display(customer.clv_score),
      account_manager: display(customer.assigned_to) || 'Your Account Manager',
      engagement_score: display(customer.engagement_score),
      days_to_renewal: display(customer.days_to_renewal)
    }
  }

  const selectedCustomerData = opportunities.find(opp => value(opp.sys_id) === selectedCustomer)

  return (
    <div className="campaign-scripts">
      
      {/* Script Generator Widget */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            🤖 AI Campaign Script Generator
          </div>
          <div className="widget-actions">
            <button className="widget-btn" onClick={generateScript} disabled={!selectedCustomer || loading}>
              {loading ? 'Generating...' : 'Generate Script'}
            </button>
          </div>
        </div>
        
        <div className="script-generator">
          <div className="generator-controls">
            <div className="control-group">
              <label className="form-label">Select Customer</label>
              <select 
                value={selectedCustomer} 
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="form-select"
              >
                <option value="">Choose customer...</option>
                {opportunities.slice(0, 20).map(opp => (
                  <option key={value(opp.sys_id)} value={value(opp.sys_id)}>
                    {display(opp.customer_account)} - {display(opp.tier)} (Risk: {display(opp.churn_risk_score)}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="control-group">
              <label className="form-label">Communication Channel</label>
              <div className="channel-selector">
                {channels.map(channel => (
                  <button
                    key={channel.id}
                    className={`channel-btn ${selectedChannel === channel.id ? 'active' : ''}`}
                    onClick={() => setSelectedChannel(channel.id)}
                  >
                    <span className="channel-icon">{channel.icon}</span>
                    <span className="channel-name">{channel.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {selectedCustomerData && (
            <div className="customer-context">
              <div className="context-header">
                <h4>Customer Context for {display(selectedCustomerData.customer_account)}</h4>
              </div>
              <div className="context-details">
                <div className="context-item">
                  <span className="context-label">Tier:</span>
                  <span className={`status-badge status-${display(selectedCustomerData.tier)}`}>
                    {display(selectedCustomerData.tier)}
                  </span>
                </div>
                <div className="context-item">
                  <span className="context-label">Churn Risk:</span>
                  <span className="context-value">{display(selectedCustomerData.churn_risk_score)}%</span>
                </div>
                <div className="context-item">
                  <span className="context-label">CLV Score:</span>
                  <span className="context-value">{display(selectedCustomerData.clv_score)}</span>
                </div>
                <div className="context-item">
                  <span className="context-label">Days to Renewal:</span>
                  <span className="context-value">{display(selectedCustomerData.days_to_renewal)}</span>
                </div>
              </div>
            </div>
          )}

          {generatedScript && (
            <div className="generated-script">
              <div className="script-header">
                <h4>Generated {selectedChannel.charAt(0).toUpperCase() + selectedChannel.slice(1)} Script</h4>
                <div className="script-actions">
                  <button className="action-btn" onClick={saveCampaign}>Save Campaign</button>
                  <button className="action-btn outline">Copy Script</button>
                  <button className="action-btn outline">Edit</button>
                </div>
              </div>
              
              <div className="script-content">
                <div className="script-meta">
                  <div className="meta-item">
                    <span className="meta-label">Subject/Title:</span>
                    <span className="meta-value">{getSubjectLine(selectedCustomerData, selectedChannel)}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Channel:</span>
                    <span className="meta-value">{selectedChannel}</span>
                  </div>
                </div>
                
                <textarea 
                  value={generatedScript}
                  onChange={(e) => setGeneratedScript(e.target.value)}
                  className="script-textarea"
                  rows="12"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Personalization Tokens Widget */}
      {selectedCustomerData && (
        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              🏷️ Personalization Tokens
            </div>
          </div>
          
          <div className="personalization-tokens">
            <p>Available tokens for {display(selectedCustomerData.customer_account)}:</p>
            <div className="tokens-grid">
              {Object.entries(getPersonalizationTokens(selectedCustomerData)).map(([key, value]) => (
                <div key={key} className="token-item">
                  <div className="token-key">[{key.replace(/_/g, ' ').toUpperCase()}]</div>
                  <div className="token-value">{value || 'N/A'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Campaign Templates Widget */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            📋 Campaign Templates by Channel
          </div>
        </div>
        
        <div className="campaign-templates">
          {channels.map(channel => (
            <div key={channel.id} className="template-section">
              <div className="template-header">
                <span className="channel-icon">{channel.icon}</span>
                <h4>{channel.name} Templates</h4>
              </div>
              
              <div className="templates-list">
                {campaignTypes.map(type => (
                  <div key={type.id} className="template-item">
                    <div className="template-info">
                      <span className="template-name">{type.name}</span>
                      <span className="template-description">
                        {channel.name}-optimized {type.name.toLowerCase()} template
                      </span>
                    </div>
                    <div className="template-actions">
                      <button className="action-btn outline">Preview</button>
                      <button className="action-btn outline">Use Template</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Campaign Performance Metrics Widget */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            📊 Campaign Performance Metrics
          </div>
        </div>
        
        <div className="performance-metrics">
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-icon">📧</span>
                <span className="metric-title">Email Campaigns</span>
              </div>
              <div className="metric-stats">
                <div className="stat-item">
                  <span className="stat-label">Response Rate</span>
                  <span className="stat-value">24.5%</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Conversion Rate</span>
                  <span className="stat-value">18.2%</span>
                </div>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-icon">📞</span>
                <span className="metric-title">Phone Campaigns</span>
              </div>
              <div className="metric-stats">
                <div className="stat-item">
                  <span className="stat-label">Response Rate</span>
                  <span className="stat-value">68.3%</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Conversion Rate</span>
                  <span className="stat-value">45.7%</span>
                </div>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-icon">📱</span>
                <span className="metric-title">In-App Campaigns</span>
              </div>
              <div className="metric-stats">
                <div className="stat-item">
                  <span className="stat-label">Response Rate</span>
                  <span className="stat-value">41.2%</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Conversion Rate</span>
                  <span className="stat-value">32.8%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}