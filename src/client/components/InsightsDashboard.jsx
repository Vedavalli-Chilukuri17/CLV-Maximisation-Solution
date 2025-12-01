import React from 'react'
import { display, value } from '../utils/fields.js'

export default function InsightsDashboard({ opportunities, pipeline, highRisk }) {
  
  const calculateInsights = () => {
    const allOpportunities = opportunities || []
    
    // Performance metrics
    const totalValue = allOpportunities.reduce((sum, opp) => 
      sum + (parseFloat(display(opp.predicted_value)) || 0), 0
    )
    
    const avgRenewalProb = allOpportunities.length > 0 ? 
      allOpportunities.reduce((sum, opp) => sum + (parseFloat(display(opp.renewal_probability)) || 50), 0) / allOpportunities.length : 0
    
    const avgChurnRisk = allOpportunities.length > 0 ?
      allOpportunities.reduce((sum, opp) => sum + (parseFloat(display(opp.churn_risk_score)) || 0), 0) / allOpportunities.length : 0

    // Tier analysis
    const tierPerformance = allOpportunities.reduce((acc, opp) => {
      const tier = display(opp.tier) || 'unknown'
      if (!acc[tier]) {
        acc[tier] = { count: 0, totalValue: 0, avgRisk: 0, avgProb: 0 }
      }
      acc[tier].count += 1
      acc[tier].totalValue += parseFloat(display(opp.predicted_value)) || 0
      acc[tier].avgRisk += parseFloat(display(opp.churn_risk_score)) || 0
      acc[tier].avgProb += parseFloat(display(opp.renewal_probability)) || 0
      return acc
    }, {})

    // Calculate averages for tier performance
    Object.keys(tierPerformance).forEach(tier => {
      const data = tierPerformance[tier]
      data.avgRisk = data.count > 0 ? data.avgRisk / data.count : 0
      data.avgProb = data.count > 0 ? data.avgProb / data.count : 0
    })

    return {
      totalValue,
      avgRenewalProb,
      avgChurnRisk,
      tierPerformance,
      totalOpportunities: allOpportunities.length
    }
  }

  const getTopInsights = () => {
    const insights = []
    const data = calculateInsights()

    // High-value at-risk insight
    const highValueAtRisk = opportunities.filter(opp => 
      parseFloat(display(opp.predicted_value)) > 50000 && 
      parseFloat(display(opp.churn_risk_score)) > 60
    )
    
    if (highValueAtRisk.length > 0) {
      const atRiskValue = highValueAtRisk.reduce((sum, opp) => 
        sum + (parseFloat(display(opp.predicted_value)) || 0), 0
      )
      insights.push({
        type: 'warning',
        title: 'High-Value Customers at Risk',
        description: `${highValueAtRisk.length} high-value customers (${atRiskValue.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })} in revenue) have elevated churn risk.`,
        action: 'Review retention strategies',
        priority: 'high'
      })
    }

    // Enterprise tier performance
    if (data.tierPerformance.enterprise) {
      const entData = data.tierPerformance.enterprise
      if (entData.avgRisk > 40) {
        insights.push({
          type: 'alert',
          title: 'Enterprise Tier Risk Alert',
          description: `Enterprise customers showing ${entData.avgRisk.toFixed(1)}% average churn risk, above recommended threshold.`,
          action: 'Implement executive engagement program',
          priority: 'critical'
        })
      }
    }

    // Renewal probability trend
    if (data.avgRenewalProb < 70) {
      insights.push({
        type: 'warning',
        title: 'Below-Target Renewal Probability',
        description: `Overall renewal probability at ${data.avgRenewalProb.toFixed(1)}% is below the 70% target.`,
        action: 'Enhance customer engagement initiatives',
        priority: 'medium'
      })
    }

    // Positive insight
    const strongPerformers = opportunities.filter(opp => 
      parseFloat(display(opp.renewal_probability)) > 85 && 
      parseFloat(display(opp.churn_risk_score)) < 20
    )
    
    if (strongPerformers.length > 0) {
      insights.push({
        type: 'success',
        title: 'Strong Renewal Pipeline',
        description: `${strongPerformers.length} customers show excellent renewal potential with low risk profiles.`,
        action: 'Leverage for case studies and referrals',
        priority: 'low'
      })
    }

    return insights
  }

  const getChannelEffectiveness = () => {
    // Simulated channel effectiveness data
    return [
      { channel: 'Account Advisor', effectiveness: 92, responseRate: 78, conversionRate: 71 },
      { channel: 'Phone Call', effectiveness: 86, responseRate: 65, conversionRate: 58 },
      { channel: 'Email', effectiveness: 68, responseRate: 32, conversionRate: 22 },
      { channel: 'In-App Notification', effectiveness: 74, responseRate: 45, conversionRate: 34 }
    ]
  }

  const getBenchmarkComparison = () => {
    const data = calculateInsights()
    
    return {
      renewalRate: { current: data.avgRenewalProb, benchmark: 75, industry: 68 },
      churnRisk: { current: data.avgChurnRisk, benchmark: 35, industry: 42 },
      pipelineValue: { current: data.totalValue, benchmark: 2500000, industry: 1800000 }
    }
  }

  const insights = calculateInsights()
  const topInsights = getTopInsights()
  const channelData = getChannelEffectiveness()
  const benchmarks = getBenchmarkComparison()

  return (
    <div className="insights-dashboard">
      
      {/* Key Insights Widget */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            💡 AI-Powered Insights & Recommendations
          </div>
        </div>
        
        <div className="key-insights">
          {topInsights.map((insight, index) => (
            <div key={index} className={`insight-item insight-${insight.type}`}>
              <div className="insight-header">
                <div className="insight-title">{insight.title}</div>
                <span className={`priority-badge priority-${insight.priority}`}>
                  {insight.priority.charAt(0).toUpperCase() + insight.priority.slice(1)}
                </span>
              </div>
              <div className="insight-description">{insight.description}</div>
              <div className="insight-action">
                <strong>Recommended Action:</strong> {insight.action}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Analytics */}
      <div className="widgets-grid">
        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              📊 Tier Performance Analytics
            </div>
          </div>
          
          <div className="tier-analytics">
            {Object.entries(insights.tierPerformance).map(([tier, data]) => (
              <div key={tier} className="tier-performance-card">
                <div className="tier-header">
                  <span className={`status-badge status-${tier}`}>
                    {tier.charAt(0).toUpperCase() + tier.slice(1)}
                  </span>
                  <span className="tier-count">{data.count} customers</span>
                </div>
                <div className="tier-metrics">
                  <div className="tier-metric">
                    <span className="metric-label">Avg. Renewal Prob.</span>
                    <span className="metric-value">{data.avgProb.toFixed(1)}%</span>
                  </div>
                  <div className="tier-metric">
                    <span className="metric-label">Avg. Churn Risk</span>
                    <span className="metric-value">{data.avgRisk.toFixed(1)}%</span>
                  </div>
                  <div className="tier-metric">
                    <span className="metric-label">Total Value</span>
                    <span className="metric-value">
                      {data.totalValue.toLocaleString('en-US', { 
                        style: 'currency', 
                        currency: 'USD', 
                        maximumFractionDigits: 0 
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              📡 Channel Effectiveness Analysis
            </div>
          </div>
          
          <div className="channel-effectiveness">
            {channelData.map((channel, index) => (
              <div key={index} className="channel-performance-card">
                <div className="channel-header">
                  <div className="channel-name">{channel.channel}</div>
                  <div className="effectiveness-score">
                    {channel.effectiveness}% Effective
                  </div>
                </div>
                <div className="channel-metrics">
                  <div className="channel-metric">
                    <span className="metric-label">Response Rate</span>
                    <span className="metric-value">{channel.responseRate}%</span>
                  </div>
                  <div className="channel-metric">
                    <span className="metric-label">Conversion Rate</span>
                    <span className="metric-value">{channel.conversionRate}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Benchmark Comparison */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            🏆 Performance vs. Benchmarks
          </div>
        </div>
        
        <div className="benchmark-comparison">
          <div className="benchmark-item">
            <div className="benchmark-header">
              <div className="benchmark-title">Renewal Rate</div>
              <div className="benchmark-current">{benchmarks.renewalRate.current.toFixed(1)}%</div>
            </div>
            <div className="benchmark-bars">
              <div className="benchmark-bar">
                <span className="bar-label">Current</span>
                <div className="bar-container">
                  <div 
                    className="bar-fill current" 
                    style={{width: `${benchmarks.renewalRate.current}%`}}
                  ></div>
                </div>
                <span className="bar-value">{benchmarks.renewalRate.current.toFixed(1)}%</span>
              </div>
              <div className="benchmark-bar">
                <span className="bar-label">Target</span>
                <div className="bar-container">
                  <div 
                    className="bar-fill target" 
                    style={{width: `${benchmarks.renewalRate.benchmark}%`}}
                  ></div>
                </div>
                <span className="bar-value">{benchmarks.renewalRate.benchmark}%</span>
              </div>
              <div className="benchmark-bar">
                <span className="bar-label">Industry</span>
                <div className="bar-container">
                  <div 
                    className="bar-fill industry" 
                    style={{width: `${benchmarks.renewalRate.industry}%`}}
                  ></div>
                </div>
                <span className="bar-value">{benchmarks.renewalRate.industry}%</span>
              </div>
            </div>
          </div>

          <div className="benchmark-item">
            <div className="benchmark-header">
              <div className="benchmark-title">Avg. Churn Risk</div>
              <div className="benchmark-current">{benchmarks.churnRisk.current.toFixed(1)}%</div>
            </div>
            <div className="benchmark-bars">
              <div className="benchmark-bar">
                <span className="bar-label">Current</span>
                <div className="bar-container">
                  <div 
                    className="bar-fill current" 
                    style={{width: `${benchmarks.churnRisk.current}%`}}
                  ></div>
                </div>
                <span className="bar-value">{benchmarks.churnRisk.current.toFixed(1)}%</span>
              </div>
              <div className="benchmark-bar">
                <span className="bar-label">Target</span>
                <div className="bar-container">
                  <div 
                    className="bar-fill target" 
                    style={{width: `${benchmarks.churnRisk.benchmark}%`}}
                  ></div>
                </div>
                <span className="bar-value">{benchmarks.churnRisk.benchmark}%</span>
              </div>
              <div className="benchmark-bar">
                <span className="bar-label">Industry</span>
                <div className="bar-container">
                  <div 
                    className="bar-fill industry" 
                    style={{width: `${benchmarks.churnRisk.industry}%`}}
                  ></div>
                </div>
                <span className="bar-value">{benchmarks.churnRisk.industry}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Predictive Trends */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            🔮 Predictive Trends & Forecasts
          </div>
        </div>
        
        <div className="predictive-trends">
          <div className="trend-insights">
            <div className="trend-item">
              <div className="trend-icon">📈</div>
              <div className="trend-content">
                <div className="trend-title">Seasonal Renewal Pattern</div>
                <div className="trend-description">
                  Q4 shows 23% higher renewal rates. Current pipeline suggests strong Q4 performance.
                </div>
              </div>
            </div>
            
            <div className="trend-item">
              <div className="trend-icon">🎯</div>
              <div className="trend-content">
                <div className="trend-title">Early Engagement Impact</div>
                <div className="trend-description">
                  Customers contacted 45+ days before renewal show 18% higher conversion rates.
                </div>
              </div>
            </div>
            
            <div className="trend-item">
              <div className="trend-icon">⚠️</div>
              <div className="trend-content">
                <div className="trend-title">Risk Escalation Alert</div>
                <div className="trend-description">
                  Enterprise tier showing upward risk trend. Recommend immediate intervention.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}