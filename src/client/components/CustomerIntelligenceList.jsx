import React, { useState, useEffect } from 'react'
import { CustomerIntelligenceService } from '../services/CustomerIntelligenceService.js'
import { display, value } from '../utils/fields.js'
import './CustomerIntelligenceList.css'

export default function CustomerIntelligenceList({ showHeader = true }) {
  const [activeTab, setActiveTab] = useState('fso-intelligence')
  const [intelligence, setIntelligence] = useState([])
  const [customerProfiles, setCustomerProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const service = new CustomerIntelligenceService()

  useEffect(() => {
    loadAllData()
  }, [])

  const loadAllData = async () => {
    try {
      setLoading(true)
      const [intelligenceData, profilesData] = await Promise.all([
        service.getCustomerIntelligence(50),
        service.getCustomerProfiles(50)
      ])
      setIntelligence(intelligenceData)
      setCustomerProfiles(profilesData)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getRiskBadgeClass = (riskSegment) => {
    const risk = display(riskSegment).toLowerCase()
    if (risk.includes('low')) return 'risk-badge low-risk'
    if (risk.includes('moderate')) return 'risk-badge moderate-risk'
    if (risk.includes('high') && !risk.includes('ultra')) return 'risk-badge high-risk'
    if (risk.includes('ultra')) return 'risk-badge ultra-high-risk'
    return 'risk-badge'
  }

  const getEngagementClass = (engagement) => {
    const level = display(engagement).toLowerCase()
    if (level.includes('champion')) return 'engagement-badge champion'
    if (level.includes('high')) return 'engagement-badge high'
    if (level.includes('medium')) return 'engagement-badge medium'
    return 'engagement-badge low'
  }

  const getTierBadgeClass = (tier) => {
    const tierValue = display(tier).toLowerCase()
    if (tierValue.includes('platinum')) return 'tier-badge platinum'
    if (tierValue.includes('gold')) return 'tier-badge gold'
    if (tierValue.includes('silver')) return 'tier-badge silver'
    if (tierValue.includes('bronze')) return 'tier-badge bronze'
    return 'tier-badge'
  }

  const renderTabContent = () => {
    if (loading) {
      return <div className="loading">Loading customer data...</div>
    }

    if (error) {
      return (
        <div className="error">
          <p>Error loading data: {error}</p>
          <button onClick={loadAllData}>Retry</button>
        </div>
      )
    }

    if (activeTab === 'fso-intelligence') {
      return renderIntelligenceTable()
    } else {
      return renderProfilesTable()
    }
  }

  const renderIntelligenceTable = () => {
    if (intelligence.length === 0) {
      return (
        <div className="no-data">
          <div className="no-data-content">
            <h4>No FSO Intelligence Data Available</h4>
            <p>Customer intelligence records will appear here once FSO consumers are analyzed.</p>
            <p>The system automatically analyzes FSO consumer data when records are updated.</p>
          </div>
        </div>
      )
    }

    return (
      <div className="intelligence-table">
        <table>
          <thead>
            <tr>
              <th>Consumer</th>
              <th>CLV Score</th>
              <th>Risk Segment</th>
              <th>Engagement</th>
              <th>Churn Risk</th>
              <th>Next Best Action</th>
              <th>Last Analyzed</th>
            </tr>
          </thead>
          <tbody>
            {intelligence.map(record => (
              <tr key={value(record.sys_id)}>
                <td className="consumer-cell">
                  <div className="consumer-info">
                    <strong>{display(record.consumer_id)}</strong>
                  </div>
                </td>
                <td className="clv-score">
                  <div className="score-badge">
                    {display(record.clv_score) || '0'}
                  </div>
                </td>
                <td>
                  <span className={getRiskBadgeClass(record.risk_segment)}>
                    {display(record.risk_segment)}
                  </span>
                </td>
                <td>
                  <span className={getEngagementClass(record.engagement_level)}>
                    {display(record.engagement_level)}
                  </span>
                </td>
                <td className="churn-risk">
                  <div className="churn-indicator">
                    {display(record.predicted_churn_risk) || '0'}%
                  </div>
                </td>
                <td className="next-action">
                  <div className="action-text">
                    {display(record.next_best_action)}
                  </div>
                </td>
                <td className="last-analyzed">
                  {display(record.last_analyzed)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  const renderProfilesTable = () => {
    if (customerProfiles.length === 0) {
      return (
        <div className="no-data">
          <div className="no-data-content">
            <h4>No Customer Profiles Available</h4>
            <p>Customer profile records will appear here once data is available.</p>
            <p>Profiles include CLV amounts, risk scores, and customer tiers.</p>
          </div>
        </div>
      )
    }

    return (
      <div className="profiles-table">
        <table>
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Customer Tier</th>
              <th>CLV Amount</th>
              <th>Risk Score</th>
              <th>Active Status</th>
              <th>Created Date</th>
            </tr>
          </thead>
          <tbody>
            {customerProfiles.map(profile => (
              <tr key={value(profile.sys_id)}>
                <td className="customer-name-cell">
                  <div className="customer-name-info">
                    <strong>{display(profile.customer_name)}</strong>
                  </div>
                </td>
                <td>
                  <span className={getTierBadgeClass(profile.customer_tier)}>
                    {display(profile.customer_tier)}
                  </span>
                </td>
                <td className="clv-amount">
                  <div className="amount-badge">
                    ${display(profile.clv_amount) || '0'}
                  </div>
                </td>
                <td className="risk-score">
                  <div className="risk-score-indicator">
                    {display(profile.risk_score) || '0'}
                  </div>
                </td>
                <td className="active-status">
                  <span className={`status-badge ${display(profile.active_customer) === 'true' ? 'active' : 'inactive'}`}>
                    {display(profile.active_customer) === 'true' ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="created-date">
                  {display(profile.sys_created_on)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="intelligence-list">
      {showHeader && (
        <div className="list-header">
          <h3>Customer Intelligence & Profiles</h3>
          <button onClick={loadAllData} className="refresh-btn">Refresh Data</button>
        </div>
      )}
      
      {!showHeader && (
        <div className="integrated-header">
          <button onClick={loadAllData} className="refresh-btn">Refresh Data</button>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button
          className={`tab-btn ${activeTab === 'fso-intelligence' ? 'active' : ''}`}
          onClick={() => setActiveTab('fso-intelligence')}
        >
          <span className="tab-icon">🧠</span>
          FSO Intelligence Analytics
          <span className="tab-count">({intelligence.length})</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'customer-profiles' ? 'active' : ''}`}
          onClick={() => setActiveTab('customer-profiles')}
        >
          <span className="tab-icon">👤</span>
          Customer Profiles
          <span className="tab-count">({customerProfiles.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {renderTabContent()}
      </div>
    </div>
  )
}