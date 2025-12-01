import React from 'react'
import { display, value } from '../utils/fields.js'

export default function PipelineDashboard({ pipeline, opportunities }) {
  
  const calculatePipelineMetrics = () => {
    const allOpportunities = [
      ...(pipeline.thirtyDay || []),
      ...(pipeline.sixtyDay || []), 
      ...(pipeline.ninetyDay || [])
    ]

    const totalValue = allOpportunities.reduce((sum, opp) => 
      sum + (parseFloat(display(opp.predicted_value)) || 0), 0
    )

    const avgChurnRisk = allOpportunities.length > 0 ? 
      allOpportunities.reduce((sum, opp) => sum + (parseFloat(display(opp.churn_risk_score)) || 0), 0) / allOpportunities.length : 0

    const tierBreakdown = allOpportunities.reduce((acc, opp) => {
      const tier = display(opp.tier) || 'unknown'
      acc[tier] = (acc[tier] || 0) + 1
      return acc
    }, {})

    const regionBreakdown = allOpportunities.reduce((acc, opp) => {
      const region = display(opp.region) || 'unknown'
      acc[region] = (acc[region] || 0) + 1
      return acc
    }, {})

    return {
      totalValue,
      avgChurnRisk,
      tierBreakdown,
      regionBreakdown,
      totalOpportunities: allOpportunities.length
    }
  }

  const getConversionForecast = () => {
    const thirtyDayValue = (pipeline.thirtyDay || []).reduce((sum, opp) => 
      sum + (parseFloat(display(opp.predicted_value)) || 0), 0
    )
    const sixtyDayValue = (pipeline.sixtyDay || []).reduce((sum, opp) => 
      sum + (parseFloat(display(opp.predicted_value)) || 0), 0
    )
    const ninetyDayValue = (pipeline.ninetyDay || []).reduce((sum, opp) => 
      sum + (parseFloat(display(opp.predicted_value)) || 0), 0
    )

    // Estimate conversion rates based on time proximity
    const thirtyDayForecast = thirtyDayValue * 0.85 // 85% conversion rate for 30-day
    const sixtyDayForecast = sixtyDayValue * 0.72   // 72% conversion rate for 60-day  
    const ninetyDayForecast = ninetyDayValue * 0.68 // 68% conversion rate for 90-day

    return {
      thirtyDay: { value: thirtyDayValue, forecast: thirtyDayForecast },
      sixtyDay: { value: sixtyDayValue, forecast: sixtyDayForecast },
      ninetyDay: { value: ninetyDayValue, forecast: ninetyDayForecast },
      total: thirtyDayForecast + sixtyDayForecast + ninetyDayForecast
    }
  }

  const metrics = calculatePipelineMetrics()
  const forecast = getConversionForecast()

  return (
    <div className="pipeline-dashboard">
      
      {/* Pipeline Overview Metrics */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            📈 Pipeline Overview & Forecast
          </div>
        </div>
        
        <div className="pipeline-overview">
          <div className="overview-metrics">
            <div className="metric-card">
              <div className="metric-value">{metrics.totalOpportunities}</div>
              <div className="metric-label">Total Opportunities</div>
            </div>
            <div className="metric-card">
              <div className="metric-value">
                {metrics.totalValue.toLocaleString('en-US', { 
                  style: 'currency', 
                  currency: 'USD', 
                  maximumFractionDigits: 0 
                })}
              </div>
              <div className="metric-label">Pipeline Value</div>
            </div>
            <div className="metric-card">
              <div className="metric-value">
                {forecast.total.toLocaleString('en-US', { 
                  style: 'currency', 
                  currency: 'USD', 
                  maximumFractionDigits: 0 
                })}
              </div>
              <div className="metric-label">Forecasted Revenue</div>
            </div>
            <div className="metric-card">
              <div className="metric-value">{metrics.avgChurnRisk.toFixed(1)}%</div>
              <div className="metric-label">Avg. Churn Risk</div>
            </div>
          </div>

          <div className="forecast-breakdown">
            <h4>Revenue Forecast by Timeline</h4>
            <div className="forecast-items">
              <div className="forecast-item">
                <div className="forecast-period">30 Days</div>
                <div className="forecast-details">
                  <div className="forecast-pipeline">
                    Pipeline: {forecast.thirtyDay.value.toLocaleString('en-US', { 
                      style: 'currency', 
                      currency: 'USD', 
                      maximumFractionDigits: 0 
                    })}
                  </div>
                  <div className="forecast-expected">
                    Expected: {forecast.thirtyDay.forecast.toLocaleString('en-US', { 
                      style: 'currency', 
                      currency: 'USD', 
                      maximumFractionDigits: 0 
                    })} (85%)
                  </div>
                </div>
              </div>
              <div className="forecast-item">
                <div className="forecast-period">60 Days</div>
                <div className="forecast-details">
                  <div className="forecast-pipeline">
                    Pipeline: {forecast.sixtyDay.value.toLocaleString('en-US', { 
                      style: 'currency', 
                      currency: 'USD', 
                      maximumFractionDigits: 0 
                    })}
                  </div>
                  <div className="forecast-expected">
                    Expected: {forecast.sixtyDay.forecast.toLocaleString('en-US', { 
                      style: 'currency', 
                      currency: 'USD', 
                      maximumFractionDigits: 0 
                    })} (72%)
                  </div>
                </div>
              </div>
              <div className="forecast-item">
                <div className="forecast-period">90 Days</div>
                <div className="forecast-details">
                  <div className="forecast-pipeline">
                    Pipeline: {forecast.ninetyDay.value.toLocaleString('en-US', { 
                      style: 'currency', 
                      currency: 'USD', 
                      maximumFractionDigits: 0 
                    })}
                  </div>
                  <div className="forecast-expected">
                    Expected: {forecast.ninetyDay.forecast.toLocaleString('en-US', { 
                      style: 'currency', 
                      currency: 'USD', 
                      maximumFractionDigits: 0 
                    })} (68%)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tier & Region Segmentation */}
      <div className="widgets-grid">
        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              🏢 Tier Segmentation
            </div>
          </div>
          
          <div className="segmentation-breakdown">
            {Object.entries(metrics.tierBreakdown).map(([tier, count]) => (
              <div key={tier} className="segment-item">
                <div className="segment-info">
                  <span className={`status-badge status-${tier}`}>
                    {tier.charAt(0).toUpperCase() + tier.slice(1)}
                  </span>
                  <span className="segment-count">{count} opportunities</span>
                </div>
                <div className="segment-percentage">
                  {((count / metrics.totalOpportunities) * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="widget">
          <div className="widget-header">
            <div className="widget-title">
              🌍 Regional Breakdown  
            </div>
          </div>
          
          <div className="segmentation-breakdown">
            {Object.entries(metrics.regionBreakdown).map(([region, count]) => (
              <div key={region} className="segment-item">
                <div className="segment-info">
                  <span className="region-name">
                    {region.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                  <span className="segment-count">{count} opportunities</span>
                </div>
                <div className="segment-percentage">
                  {((count / metrics.totalOpportunities) * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Distribution Analysis */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            ⚠️ Risk Distribution Analysis
          </div>
        </div>
        
        <div className="risk-analysis">
          <div className="risk-categories">
            {['Low Risk (0-30%)', 'Medium Risk (31-60%)', 'High Risk (61-85%)', 'Critical Risk (86-100%)'].map((category, index) => {
              const ranges = [[0, 30], [31, 60], [61, 85], [86, 100]]
              const [min, max] = ranges[index]
              
              const categoryOpportunities = [
                ...(pipeline.thirtyDay || []),
                ...(pipeline.sixtyDay || []), 
                ...(pipeline.ninetyDay || [])
              ].filter(opp => {
                const risk = parseFloat(display(opp.churn_risk_score)) || 0
                return risk >= min && risk <= max
              })

              const categoryValue = categoryOpportunities.reduce((sum, opp) => 
                sum + (parseFloat(display(opp.predicted_value)) || 0), 0
              )

              const riskClasses = ['risk-low', 'risk-medium', 'risk-high', 'risk-critical']
              
              return (
                <div key={category} className="risk-category">
                  <div className="risk-header">
                    <span className={`status-badge ${riskClasses[index]}`}>
                      {category}
                    </span>
                    <span className="risk-count">{categoryOpportunities.length} customers</span>
                  </div>
                  <div className="risk-details">
                    <div className="risk-value">
                      Value at Risk: {categoryValue.toLocaleString('en-US', { 
                        style: 'currency', 
                        currency: 'USD', 
                        maximumFractionDigits: 0 
                      })}
                    </div>
                    <div className="risk-percentage">
                      {metrics.totalOpportunities > 0 ? 
                        ((categoryOpportunities.length / metrics.totalOpportunities) * 100).toFixed(1) : 0}% of pipeline
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}