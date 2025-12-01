import React, { useState, useEffect } from 'react'
import { display, value } from '../utils/fields.js'

export default function UpcomingRenewals({ pipeline, service, onRefresh }) {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30')
  const [filterTier, setFilterTier] = useState('all')
  const [filterRegion, setFilterRegion] = useState('all')
  const [sortBy, setSortBy] = useState('priority')

  const getTimeframeData = () => {
    switch (selectedTimeframe) {
      case '30':
        return pipeline.thirtyDay || []
      case '60':
        return pipeline.sixtyDay || []
      case '90':
        return pipeline.ninetyDay || []
      default:
        return [...(pipeline.thirtyDay || []), ...(pipeline.sixtyDay || []), ...(pipeline.ninetyDay || [])]
    }
  }

  const filterAndSortOpportunities = () => {
    let opportunities = getTimeframeData()

    // Apply tier filter
    if (filterTier !== 'all') {
      opportunities = opportunities.filter(opp => display(opp.tier) === filterTier)
    }

    // Apply region filter
    if (filterRegion !== 'all') {
      opportunities = opportunities.filter(opp => display(opp.region) === filterRegion)
    }

    // Sort opportunities
    opportunities.sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          return (parseFloat(display(b.priority_score)) || 0) - (parseFloat(display(a.priority_score)) || 0)
        case 'value':
          return (parseFloat(display(b.predicted_value)) || 0) - (parseFloat(display(a.predicted_value)) || 0)
        case 'risk':
          return (parseFloat(display(b.churn_risk_score)) || 0) - (parseFloat(display(a.churn_risk_score)) || 0)
        case 'date':
          return (parseInt(display(a.days_to_renewal)) || 999) - (parseInt(display(b.days_to_renewal)) || 999)
        default:
          return 0
      }
    })

    return opportunities
  }

  const getPriorityClass = (score) => {
    const priorityScore = parseFloat(score) || 0
    if (priorityScore > 80) return 'priority-critical'
    if (priorityScore > 60) return 'priority-high'
    if (priorityScore > 40) return 'priority-medium'
    return 'priority-low'
  }

  const getRiskLevel = (score) => {
    const riskScore = parseFloat(score) || 0
    if (riskScore > 70) return 'critical'
    if (riskScore > 50) return 'high'
    if (riskScore > 30) return 'medium'
    return 'low'
  }

  const calculateConversionProbability = (churnRisk, engagement, tier) => {
    let baseProbability = 70
    
    // Adjust for churn risk
    baseProbability -= (parseFloat(churnRisk) || 0) * 0.8
    
    // Adjust for engagement
    baseProbability += (parseFloat(engagement) || 50) * 0.3
    
    // Adjust for tier
    const tierMultipliers = { enterprise: 1.2, premium: 1.1, standard: 1.0, basic: 0.9 }
    baseProbability *= tierMultipliers[tier] || 1.0
    
    return Math.max(10, Math.min(95, Math.round(baseProbability)))
  }

  const filteredOpportunities = filterAndSortOpportunities()
  const totalValue = filteredOpportunities.reduce((sum, opp) => sum + (parseFloat(display(opp.predicted_value)) || 0), 0)
  const avgConversionProb = filteredOpportunities.length > 0 ? 
    filteredOpportunities.reduce((sum, opp) => sum + (parseFloat(display(opp.renewal_probability)) || 0), 0) / filteredOpportunities.length : 0

  return (
    <div className="upcoming-renewals">
      
      {/* 90-Day Renewal Pipeline Widget */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            🔄 90-Day Renewal Pipeline
          </div>
          <div className="widget-actions">
            <select value={selectedTimeframe} onChange={(e) => setSelectedTimeframe(e.target.value)}>
              <option value="30">30 Days</option>
              <option value="60">60 Days</option>
              <option value="90">90 Days</option>
              <option value="all">All</option>
            </select>
            <button className="widget-btn" onClick={onRefresh}>Refresh</button>
          </div>
        </div>
        
        <div className="pipeline-summary">
          <div className="pipeline-metrics">
            <div className="metric-item">
              <span className="metric-label">Total Opportunities</span>
              <span className="metric-value">{filteredOpportunities.length}</span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Pipeline Value</span>
              <span className="metric-value">
                {totalValue.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Avg. Conversion</span>
              <span className="metric-value">{avgConversionProb.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="pipeline-visualization">
          <div className="pipeline-columns">
            <div className="pipeline-column">
              <div className="column-header">
                <div className="column-title">30 Days</div>
                <div className="column-count">{(pipeline.thirtyDay || []).length}</div>
                <div className="column-value">
                  ${(pipeline.thirtyDay || []).reduce((sum, opp) => sum + (parseFloat(display(opp.predicted_value)) || 0), 0).toLocaleString()}
                </div>
              </div>
              <div className="column-items">
                {(pipeline.thirtyDay || []).slice(0, 3).map(opp => (
                  <div key={value(opp.sys_id)} className="pipeline-item">
                    <div className="item-name">{display(opp.customer_account)}</div>
                    <div className="item-value">${parseFloat(display(opp.predicted_value) || 0).toLocaleString()}</div>
                    <div className="item-probability">{display(opp.renewal_probability)}%</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="pipeline-column">
              <div className="column-header">
                <div className="column-title">60 Days</div>
                <div className="column-count">{(pipeline.sixtyDay || []).length}</div>
                <div className="column-value">
                  ${(pipeline.sixtyDay || []).reduce((sum, opp) => sum + (parseFloat(display(opp.predicted_value)) || 0), 0).toLocaleString()}
                </div>
              </div>
              <div className="column-items">
                {(pipeline.sixtyDay || []).slice(0, 3).map(opp => (
                  <div key={value(opp.sys_id)} className="pipeline-item">
                    <div className="item-name">{display(opp.customer_account)}</div>
                    <div className="item-value">${parseFloat(display(opp.predicted_value) || 0).toLocaleString()}</div>
                    <div className="item-probability">{display(opp.renewal_probability)}%</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="pipeline-column">
              <div className="column-header">
                <div className="column-title">90 Days</div>
                <div className="column-count">{(pipeline.ninetyDay || []).length}</div>
                <div className="column-value">
                  ${(pipeline.ninetyDay || []).reduce((sum, opp) => sum + (parseFloat(display(opp.predicted_value)) || 0), 0).toLocaleString()}
                </div>
              </div>
              <div className="column-items">
                {(pipeline.ninetyDay || []).slice(0, 3).map(opp => (
                  <div key={value(opp.sys_id)} className="pipeline-item">
                    <div className="item-name">{display(opp.customer_account)}</div>
                    <div className="item-value">${parseFloat(display(opp.predicted_value) || 0).toLocaleString()}</div>
                    <div className="item-probability">{display(opp.renewal_probability)}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Risk-Based Prioritization Widget */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            🎯 Risk-Based Prioritization
          </div>
          <div className="widget-actions">
            <select value={filterTier} onChange={(e) => setFilterTier(e.target.value)}>
              <option value="all">All Tiers</option>
              <option value="enterprise">Enterprise</option>
              <option value="premium">Premium</option>
              <option value="standard">Standard</option>
              <option value="basic">Basic</option>
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="priority">Priority Score</option>
              <option value="value">Contract Value</option>
              <option value="risk">Churn Risk</option>
              <option value="date">Renewal Date</option>
            </select>
          </div>
        </div>
        
        <div className="prioritized-opportunities">
          {filteredOpportunities.slice(0, 10).map(opportunity => (
            <div key={value(opportunity.sys_id)} className={`opportunity-card ${getPriorityClass(display(opportunity.priority_score))}`}>
              <div className="opportunity-header">
                <div className="customer-name">{display(opportunity.customer_account)}</div>
                <div className="opportunity-badges">
                  <span className={`status-badge status-${display(opportunity.tier)}`}>
                    {display(opportunity.tier)}
                  </span>
                  <span className={`status-badge risk-${getRiskLevel(display(opportunity.churn_risk_score))}`}>
                    {display(opportunity.churn_risk_score)}% Risk
                  </span>
                </div>
              </div>
              
              <div className="opportunity-details">
                <div className="detail-item">
                  <span className="detail-label">Contract Value</span>
                  <span className="detail-value">
                    ${parseFloat(display(opportunity.predicted_value) || 0).toLocaleString()}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Days to Renewal</span>
                  <span className="detail-value">{display(opportunity.days_to_renewal)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Conversion Prob.</span>
                  <span className="detail-value">
                    {calculateConversionProbability(
                      display(opportunity.churn_risk_score),
                      display(opportunity.engagement_score),
                      display(opportunity.tier)
                    )}%
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Priority Score</span>
                  <span className="detail-value">{parseFloat(display(opportunity.priority_score) || 0).toFixed(1)}</span>
                </div>
              </div>

              <div className="action-buttons">
                <button className="action-btn">Contact Customer</button>
                <button className="action-btn outline">View Details</button>
                <button className="action-btn outline">Create Campaign</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CLV-Weighted Opportunity Identification Widget */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            💰 CLV-Weighted Opportunities
          </div>
          <div className="widget-actions">
            <span>High-value retention targets</span>
          </div>
        </div>
        
        <div className="clv-opportunities">
          {filteredOpportunities
            .sort((a, b) => (parseFloat(display(b.clv_score)) || 0) - (parseFloat(display(a.clv_score)) || 0))
            .slice(0, 8)
            .map(opportunity => {
              const clvScore = parseFloat(display(opportunity.clv_score)) || 0
              const contractValue = parseFloat(display(opportunity.predicted_value)) || 0
              const clvImpact = clvScore * (contractValue / 1000) // Simplified CLV impact calculation
              
              return (
                <div key={value(opportunity.sys_id)} className="clv-opportunity-item">
                  <div className="clv-header">
                    <div className="customer-info">
                      <div className="customer-name">{display(opportunity.customer_account)}</div>
                      <span className={`status-badge status-${display(opportunity.tier)}`}>
                        {display(opportunity.tier)}
                      </span>
                    </div>
                    <div className="clv-impact-score">
                      CLV Impact: {clvImpact.toFixed(0)}
                    </div>
                  </div>
                  
                  <div className="clv-metrics">
                    <div className="clv-metric">
                      <span className="metric-label">CLV Score</span>
                      <span className="metric-value">{clvScore.toFixed(1)}</span>
                    </div>
                    <div className="clv-metric">
                      <span className="metric-label">Contract Value</span>
                      <span className="metric-value">
                        ${contractValue.toLocaleString()}
                      </span>
                    </div>
                    <div className="clv-metric">
                      <span className="metric-label">Renewal Prob.</span>
                      <span className="metric-value">{display(opportunity.renewal_probability)}%</span>
                    </div>
                  </div>

                  <div className="clv-indicators">
                    <div className="retention-priority">
                      {clvImpact > 500 ? '🚨 Critical Retention' : 
                       clvImpact > 200 ? '⚠️ High Value' : '📋 Standard'}
                    </div>
                  </div>
                </div>
              )
            })}
        </div>
      </div>
    </div>
  )
}