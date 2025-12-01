import React, { useState, useEffect } from 'react'
import { display, value } from '../utils/fields.js'

export default function RenewalSnapshots({ opportunities, highRisk, service, onRefresh }) {
  const [selectedOpportunity, setSelectedOpportunity] = useState(null)
  const [campaignScripts, setCampaignScripts] = useState({})
  const [churnActions, setChurnActions] = useState({})
  const [loading, setLoading] = useState(false)

  const generateCampaignScript = async (opportunity, channel) => {
    try {
      const script = await service.generateCampaignScript(opportunity, channel)
      setCampaignScripts(prev => ({
        ...prev,
        [`${value(opportunity.sys_id)}-${channel}`]: script
      }))
    } catch (error) {
      console.error('Error generating script:', error)
    }
  }

  const getChurnMitigationActions = (riskScore, tier, engagement) => {
    const actions = []
    
    if (riskScore > 80) {
      actions.push({
        type: 'Executive Engagement',
        priority: 'Critical',
        description: 'Immediate C-level outreach required',
        impact: 'High Impact'
      })
    }
    
    if (riskScore > 60) {
      actions.push({
        type: 'Personalized Retention Offer',
        priority: 'High',
        description: `Tailored incentive based on ${tier} tier status`,
        impact: 'High Impact'
      })
    }
    
    if (engagement < 40) {
      actions.push({
        type: 'Product Training Workshop',
        priority: 'Medium',
        description: 'Enhance product adoption and engagement',
        impact: 'Medium Impact'
      })
    }

    actions.push({
      type: 'Account Health Review',
      priority: 'Medium',
      description: 'Comprehensive usage analysis and optimization',
      impact: 'Medium Impact'
    })

    return actions
  }

  const getCrossSellSuggestions = (tier, currentValue) => {
    const suggestions = []
    
    if (tier === 'enterprise') {
      suggestions.push(
        { product: 'Advanced Analytics Module', affinity: 85, likelihood: 70 },
        { product: 'Enterprise Security Package', affinity: 78, likelihood: 65 },
        { product: 'API Gateway Premium', affinity: 72, likelihood: 60 }
      )
    } else if (tier === 'premium') {
      suggestions.push(
        { product: 'Professional Services', affinity: 80, likelihood: 75 },
        { product: 'Advanced Reporting', affinity: 75, likelihood: 68 },
        { product: 'Mobile App Premium', affinity: 70, likelihood: 55 }
      )
    } else {
      suggestions.push(
        { product: 'Premium Support', affinity: 85, likelihood: 80 },
        { product: 'Training Bundle', affinity: 70, likelihood: 65 },
        { product: 'Integration Pack', affinity: 65, likelihood: 50 }
      )
    }

    return suggestions.slice(0, 3)
  }

  const getOptimalChannels = (tier, engagement, lastContact) => {
    const channels = []
    
    if (tier === 'enterprise') {
      channels.push(
        { channel: 'Account Advisor', effectiveness: 90, timing: 'Immediate' },
        { channel: 'Phone Call', effectiveness: 85, timing: 'Within 24h' },
        { channel: 'Email', effectiveness: 70, timing: 'Follow-up' }
      )
    } else if (engagement > 70) {
      channels.push(
        { channel: 'In-App Notification', effectiveness: 85, timing: 'Next login' },
        { channel: 'Email', effectiveness: 80, timing: 'Within 48h' },
        { channel: 'Phone Call', effectiveness: 75, timing: 'If no response' }
      )
    } else {
      channels.push(
        { channel: 'Email', effectiveness: 75, timing: 'Immediate' },
        { channel: 'Phone Call', effectiveness: 80, timing: 'Follow-up' },
        { channel: 'Account Advisor', effectiveness: 85, timing: 'Escalation' }
      )
    }

    return channels
  }

  return (
    <div className="renewal-snapshots">
      <div className="widgets-grid">
        
        {/* AI-Powered Campaign Scripts Widget */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              🤖 AI-Powered Campaign Scripts
            </div>
            <div className="widget-actions">
              <button className="widget-btn" onClick={() => onRefresh()}>
                Generate Scripts
              </button>
            </div>
          </div>
          <div className="widget-content">
            {selectedOpportunity ? (
              <div className="script-generator">
                <div className="selected-customer">
                  <strong>{display(selectedOpportunity.customer_account)}</strong>
                  <span className={`status-badge status-${display(selectedOpportunity.tier)}`}>
                    {display(selectedOpportunity.tier)}
                  </span>
                </div>
                
                <div className="channel-scripts">
                  {['email', 'phone', 'app', 'advisor'].map(channel => (
                    <div key={channel} className="channel-script">
                      <div className="channel-header">
                        <strong>{channel.charAt(0).toUpperCase() + channel.slice(1)} Script</strong>
                        <button 
                          className="action-btn"
                          onClick={() => generateCampaignScript(selectedOpportunity, channel)}
                        >
                          Generate
                        </button>
                      </div>
                      {campaignScripts[`${value(selectedOpportunity.sys_id)}-${channel}`] && (
                        <div className="script-content">
                          <textarea 
                            value={campaignScripts[`${value(selectedOpportunity.sys_id)}-${channel}`]}
                            readOnly
                            rows="6"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="select-customer">
                <p>Select a renewal opportunity to generate personalized scripts</p>
                <select 
                  onChange={(e) => {
                    const opp = opportunities.find(o => value(o.sys_id) === e.target.value)
                    setSelectedOpportunity(opp)
                  }}
                  defaultValue=""
                >
                  <option value="">Choose customer...</option>
                  {opportunities.slice(0, 10).map(opp => (
                    <option key={value(opp.sys_id)} value={value(opp.sys_id)}>
                      {display(opp.customer_account)} - {display(opp.tier)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* High-Risk Customer Prioritization Widget */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              ⚠️ High-Risk Customer Prioritization
            </div>
            <div className="widget-actions">
              <span className="risk-count">{highRisk.length} customers</span>
            </div>
          </div>
          <div className="widget-content">
            <div className="high-risk-list">
              {highRisk.slice(0, 5).map(customer => (
                <div key={value(customer.sys_id)} className="opportunity-card priority-critical">
                  <div className="opportunity-header">
                    <div className="customer-name">{display(customer.customer_account)}</div>
                    <div className="risk-score">
                      <span className="status-badge risk-high">
                        {display(customer.churn_risk_score)}% Risk
                      </span>
                    </div>
                  </div>
                  <div className="opportunity-details">
                    <div className="detail-item">
                      <span className="detail-label">CLV</span>
                      <span className="detail-value">
                        ${parseFloat(display(customer.clv_score) || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Days to Renewal</span>
                      <span className="detail-value">{display(customer.days_to_renewal)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Tier</span>
                      <span className={`status-badge status-${display(customer.tier)}`}>
                        {display(customer.tier)}
                      </span>
                    </div>
                  </div>
                  <div className="action-buttons">
                    <button className="action-btn">Immediate Outreach</button>
                    <button className="action-btn outline">Escalate</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Churn Mitigation Actions Widget */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              🛡️ Churn Mitigation Recommendations
            </div>
          </div>
          <div className="widget-content">
            {selectedOpportunity ? (
              <div className="mitigation-actions">
                {getChurnMitigationActions(
                  display(selectedOpportunity.churn_risk_score),
                  display(selectedOpportunity.tier),
                  display(selectedOpportunity.engagement_score)
                ).map((action, index) => (
                  <div key={index} className="action-recommendation">
                    <div className="action-header">
                      <strong>{action.type}</strong>
                      <span className={`status-badge risk-${action.priority.toLowerCase()}`}>
                        {action.priority}
                      </span>
                    </div>
                    <p>{action.description}</p>
                    <div className="action-meta">
                      <span className="impact-badge">{action.impact}</span>
                      <button className="action-btn">Implement</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Select a customer above to see churn mitigation recommendations</p>
            )}
          </div>
        </div>

        {/* Cross-Sell/Upsell Suggestions Widget */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              📈 Cross-Sell/Upsell Opportunities
            </div>
          </div>
          <div className="widget-content">
            {selectedOpportunity ? (
              <div className="upsell-suggestions">
                {getCrossSellSuggestions(
                  display(selectedOpportunity.tier),
                  display(selectedOpportunity.current_value)
                ).map((suggestion, index) => (
                  <div key={index} className="suggestion-item">
                    <div className="suggestion-header">
                      <strong>{suggestion.product}</strong>
                      <div className="suggestion-scores">
                        <span className="affinity-score">Affinity: {suggestion.affinity}%</span>
                        <span className="likelihood-score">Likelihood: {suggestion.likelihood}%</span>
                      </div>
                    </div>
                    <div className="suggestion-actions">
                      <button className="action-btn">Add to Campaign</button>
                      <button className="action-btn outline">Learn More</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Select a customer to see cross-sell and upsell opportunities</p>
            )}
          </div>
        </div>

        {/* Multi-Channel Outreach Strategy Widget */}
        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              📡 Multi-Channel Outreach Strategy
            </div>
          </div>
          <div className="widget-content">
            {selectedOpportunity ? (
              <div className="outreach-strategy">
                {getOptimalChannels(
                  display(selectedOpportunity.tier),
                  display(selectedOpportunity.engagement_score),
                  display(selectedOpportunity.last_contact_date)
                ).map((channel, index) => (
                  <div key={index} className="channel-recommendation">
                    <div className="channel-info">
                      <div className="channel-name">{channel.channel}</div>
                      <div className="channel-effectiveness">
                        Effectiveness: {channel.effectiveness}%
                      </div>
                      <div className="channel-timing">
                        Timing: {channel.timing}
                      </div>
                    </div>
                    <div className="channel-actions">
                      <button className="action-btn">Schedule</button>
                      <button className="action-btn outline">Preview</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Select a customer to see optimal outreach channels</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}