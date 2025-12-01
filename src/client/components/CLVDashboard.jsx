import React, { useState, useEffect } from 'react'
import './CLVDashboard.css'

export default function CLVDashboard({ service }) {
  const [dashboardData, setDashboardData] = useState({
    topPerformers: [],
    churnRisks: [],
    segmentAnalytics: {},
    loading: true
  })

  useEffect(() => {
    loadDashboardData()
  }, [service])

  const loadDashboardData = async () => {
    try {
      setDashboardData(prev => ({ ...prev, loading: true }))
      
      const [topPerformers, churnRisks, segmentAnalytics] = await Promise.all([
        service.getTopPerformers(5),
        service.getChurnRisks(5),
        service.getSegmentAnalytics()
      ])
      
      setDashboardData({
        topPerformers,
        churnRisks,
        segmentAnalytics,
        loading: false
      })
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      setDashboardData(prev => ({ ...prev, loading: false }))
    }
  }

  if (dashboardData.loading) {
    return <div className="loading">Loading CLV analytics data...</div>
  }

  return (
    <div className="clv-dashboard">
      <div className="dashboard-actions">
        <button onClick={loadDashboardData} className="refresh-btn">
          🔄 Refresh Analytics
        </button>
      </div>

      {/* Key Metrics Grid */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <h3>🏆 Top CLV Performers</h3>
            <span className="metric-count">{dashboardData.topPerformers.length}</span>
          </div>
          <div className="performers-list">
            {dashboardData.topPerformers.length === 0 ? (
              <div className="no-data">
                <p>No top performers data available</p>
                <small>Intelligence records will appear after analysis</small>
              </div>
            ) : (
              dashboardData.topPerformers.map(performer => (
                <div key={performer.sys_id?.value} className="performer-item">
                  <div className="performer-info">
                    <span className="performer-name">
                      {performer.consumer_id?.display_value || 'Unknown Consumer'}
                    </span>
                    <small className="performer-details">
                      Risk: {performer.risk_segment?.display_value || 'Unknown'}
                    </small>
                  </div>
                  <div className="performer-score">
                    <span className="clv-score">
                      {performer.clv_score?.display_value || '0'}
                    </span>
                    <small>CLV Score</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>⚠️ High Churn Risk</h3>
            <span className="metric-count danger">{dashboardData.churnRisks.length}</span>
          </div>
          <div className="churn-list">
            {dashboardData.churnRisks.length === 0 ? (
              <div className="no-data">
                <p>No high churn risk customers</p>
                <small>This is good news for retention</small>
              </div>
            ) : (
              dashboardData.churnRisks.map(customer => (
                <div key={customer.sys_id?.value} className="churn-item">
                  <div className="customer-info">
                    <span className="customer-name">
                      {customer.consumer_id?.display_value || 'Unknown Consumer'}
                    </span>
                    <small className="customer-action">
                      {customer.next_best_action?.display_value || 'Review required'}
                    </small>
                  </div>
                  <div className="churn-score">
                    <span className="churn-risk">
                      {customer.predicted_churn_risk?.display_value || '0'}%
                    </span>
                    <small>Churn Risk</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Segment Analytics */}
      <div className="segment-section">
        <div className="section-header">
          <h3>📊 Risk Segment Distribution</h3>
          <p>Portfolio analysis by customer risk segments</p>
        </div>
        
        <div className="segment-grid">
          {Object.keys(dashboardData.segmentAnalytics.stats || {}).length === 0 ? (
            <div className="no-segment-data">
              <h4>No Segment Analytics Available</h4>
              <p>Risk segment data will appear once customer intelligence records are created.</p>
              <p>The system automatically analyzes FSO consumer data when records are updated.</p>
            </div>
          ) : (
            Object.entries(dashboardData.segmentAnalytics.stats || {}).map(([segment, stats]) => (
              <div key={segment} className={`segment-card ${segment}`}>
                <div className="segment-header">
                  <h4>{segment.replace('_', ' ').toUpperCase().replace(' RISK', '')}</h4>
                  <span className="segment-icon">
                    {segment.includes('low') ? '🟢' : 
                     segment.includes('moderate') ? '🟡' : 
                     segment.includes('ultra') ? '🔴' : '🟠'}
                  </span>
                </div>
                <div className="segment-stats">
                  <div className="stat-item">
                    <span className="stat-value">{stats.count}</span>
                    <span className="stat-label">Customers</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-value">{stats.avg_clv_score}</span>
                    <span className="stat-label">Avg CLV</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-value">{stats.avg_churn_risk}%</span>
                    <span className="stat-label">Avg Churn</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* FSO Integration Info */}
      <div className="integration-section">
        <div className="info-card">
          <h3>🔍 FSO Data Integration Analysis</h3>
          <div className="integration-grid">
            <div className="integration-item">
              <h4>Market Segmentation</h4>
              <ul>
                <li><strong>UHNW:</strong> Ultra High Net Worth clients (Premium tier)</li>
                <li><strong>HNW Affluent:</strong> High Net Worth segment (Gold tier)</li>
                <li><strong>Mass Affluent:</strong> Growing wealth segment (Silver tier)</li>
                <li><strong>Self-Directed:</strong> Independent investors (Standard tier)</li>
              </ul>
            </div>
            <div className="integration-item">
              <h4>Risk Analysis Framework</h4>
              <ul>
                <li><strong>Risk Tolerance:</strong> Conservative to Aggressive profiles</li>
                <li><strong>Income Source:</strong> Employment, Investment, Inheritance</li>
                <li><strong>Demographics:</strong> Age, Nationality, Geographic analysis</li>
                <li><strong>Engagement:</strong> Service interaction history and frequency</li>
              </ul>
            </div>
            <div className="integration-item">
              <h4>Predictive Analytics</h4>
              <ul>
                <li><strong>CLV Scoring:</strong> Multi-factor lifetime value calculation</li>
                <li><strong>Churn Prediction:</strong> Machine learning-based risk assessment</li>
                <li><strong>Next Best Action:</strong> Automated recommendation engine</li>
                <li><strong>Confidence Scoring:</strong> Analysis reliability metrics</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}