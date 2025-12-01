import React, { useState, useEffect } from 'react';
import { display, value } from '../../utils/fields.js';
import './UpcomingRenewals.css';

export default function UpcomingRenewals({ renewalData, onCustomerSelect, onActionTaken }) {
  const [filterTier, setFilterTier] = useState('all');
  const [filterRegion, setFilterRegion] = useState('all');
  const [filterRisk, setFilterRisk] = useState('all');
  const [sortBy, setSortBy] = useState('daysToRenewal');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedTimeframe, setSelectedTimeframe] = useState('90');

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getRiskLevel = (score) => {
    if (score >= 70) return 'critical';
    if (score >= 50) return 'high';
    if (score >= 30) return 'medium';
    return 'low';
  };

  const getTierPriority = (tier) => {
    const priorities = { enterprise: 4, premium: 3, standard: 2, basic: 1 };
    return priorities[tier] || 1;
  };

  // Filter and sort renewal data
  const filteredRenewals = renewalData
    .filter(renewal => {
      if (filterTier !== 'all' && renewal.tier !== filterTier) return false;
      if (filterRegion !== 'all' && renewal.region !== filterRegion) return false;
      if (filterRisk !== 'all') {
        const riskLevel = getRiskLevel(renewal.churnRiskScore);
        if (riskLevel !== filterRisk) return false;
      }
      if (selectedTimeframe !== 'all' && renewal.daysToRenewal > parseInt(selectedTimeframe)) return false;
      return true;
    })
    .sort((a, b) => {
      let aVal, bVal;
      
      switch (sortBy) {
        case 'daysToRenewal':
          aVal = a.daysToRenewal;
          bVal = b.daysToRenewal;
          break;
        case 'churnRisk':
          aVal = a.churnRiskScore;
          bVal = b.churnRiskScore;
          break;
        case 'value':
          aVal = a.currentValue;
          bVal = b.currentValue;
          break;
        case 'clv':
          aVal = a.clvScore;
          bVal = b.clvScore;
          break;
        case 'tier':
          aVal = getTierPriority(a.tier);
          bVal = getTierPriority(b.tier);
          break;
        default:
          aVal = a.customerName.toLowerCase();
          bVal = b.customerName.toLowerCase();
      }
      
      if (sortOrder === 'desc') {
        return bVal > aVal ? 1 : bVal < aVal ? -1 : 0;
      }
      return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
    });

  // Calculate pipeline metrics
  const calculatePipelineMetrics = () => {
    const today = new Date();
    const metrics = {
      total: { count: 0, value: 0 },
      thirtyDays: { count: 0, value: 0 },
      sixtyDays: { count: 0, value: 0 },
      ninetyDays: { count: 0, value: 0 },
      byTier: {},
      byRisk: { low: 0, medium: 0, high: 0, critical: 0 },
      avgProbability: 0
    };

    filteredRenewals.forEach(renewal => {
      const days = renewal.daysToRenewal;
      const value = renewal.currentValue;
      const tier = renewal.tier;
      const risk = getRiskLevel(renewal.churnRiskScore);

      metrics.total.count++;
      metrics.total.value += value;
      
      if (days <= 30) {
        metrics.thirtyDays.count++;
        metrics.thirtyDays.value += value;
      } else if (days <= 60) {
        metrics.sixtyDays.count++;
        metrics.sixtyDays.value += value;
      } else if (days <= 90) {
        metrics.ninetyDays.count++;
        metrics.ninetyDays.value += value;
      }

      metrics.byTier[tier] = (metrics.byTier[tier] || 0) + 1;
      metrics.byRisk[risk]++;
    });

    metrics.avgProbability = filteredRenewals.length > 0
      ? filteredRenewals.reduce((sum, r) => sum + r.renewalProbability, 0) / filteredRenewals.length
      : 0;

    return metrics;
  };

  const metrics = calculatePipelineMetrics();

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕️';
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="upcoming-renewals">
      <div className="renewals-header">
        <h2>🔄 Upcoming Renewals Pipeline</h2>
        <p>Predictive pipeline view with risk-based prioritization</p>
      </div>

      {/* Pipeline Metrics Overview */}
      <div className="pipeline-metrics">
        <div className="metrics-grid">
          <div className="metric-card total">
            <div className="metric-icon">📊</div>
            <div className="metric-content">
              <div className="metric-value">{metrics.total.count}</div>
              <div className="metric-label">Total Opportunities</div>
              <div className="metric-sublabel">{formatCurrency(metrics.total.value)}</div>
            </div>
          </div>

          <div className="metric-card thirty-days">
            <div className="metric-icon">🚨</div>
            <div className="metric-content">
              <div className="metric-value">{metrics.thirtyDays.count}</div>
              <div className="metric-label">30 Days</div>
              <div className="metric-sublabel">{formatCurrency(metrics.thirtyDays.value)}</div>
            </div>
          </div>

          <div className="metric-card sixty-days">
            <div className="metric-icon">⚠️</div>
            <div className="metric-content">
              <div className="metric-value">{metrics.sixtyDays.count}</div>
              <div className="metric-label">60 Days</div>
              <div className="metric-sublabel">{formatCurrency(metrics.sixtyDays.value)}</div>
            </div>
          </div>

          <div className="metric-card ninety-days">
            <div className="metric-icon">📈</div>
            <div className="metric-content">
              <div className="metric-value">{metrics.ninetyDays.count}</div>
              <div className="metric-label">90 Days</div>
              <div className="metric-sublabel">{formatCurrency(metrics.ninetyDays.value)}</div>
            </div>
          </div>

          <div className="metric-card probability">
            <div className="metric-icon">🎯</div>
            <div className="metric-content">
              <div className="metric-value">{Math.round(metrics.avgProbability)}%</div>
              <div className="metric-label">Avg. Success Rate</div>
              <div className="metric-sublabel">Pipeline Confidence</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="pipeline-controls">
        <div className="filters">
          <div className="filter-group">
            <label>Timeframe:</label>
            <select value={selectedTimeframe} onChange={(e) => setSelectedTimeframe(e.target.value)}>
              <option value="30">30 Days</option>
              <option value="60">60 Days</option>
              <option value="90">90 Days</option>
              <option value="all">All Future</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Tier:</label>
            <select value={filterTier} onChange={(e) => setFilterTier(e.target.value)}>
              <option value="all">All Tiers</option>
              <option value="enterprise">Enterprise</option>
              <option value="premium">Premium</option>
              <option value="standard">Standard</option>
              <option value="basic">Basic</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Region:</label>
            <select value={filterRegion} onChange={(e) => setFilterRegion(e.target.value)}>
              <option value="all">All Regions</option>
              <option value="north_america">North America</option>
              <option value="europe">Europe</option>
              <option value="asia_pacific">Asia Pacific</option>
              <option value="latin_america">Latin America</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Risk Level:</label>
            <select value={filterRisk} onChange={(e) => setFilterRisk(e.target.value)}>
              <option value="all">All Risk Levels</option>
              <option value="critical">Critical (70%+)</option>
              <option value="high">High (50-69%)</option>
              <option value="medium">Medium (30-49%)</option>
              <option value="low">Low (&lt;30%)</option>
            </select>
          </div>
        </div>

        <div className="view-controls">
          <button className="control-btn">Export Pipeline</button>
          <button className="control-btn">Schedule Report</button>
        </div>
      </div>

      {/* Pipeline Table */}
      <div className="pipeline-table-container">
        <table className="pipeline-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('customerName')} className="sortable">
                Customer {getSortIcon('customerName')}
              </th>
              <th onClick={() => handleSort('tier')} className="sortable">
                Tier {getSortIcon('tier')}
              </th>
              <th onClick={() => handleSort('daysToRenewal')} className="sortable">
                Days to Renewal {getSortIcon('daysToRenewal')}
              </th>
              <th onClick={() => handleSort('value')} className="sortable">
                Contract Value {getSortIcon('value')}
              </th>
              <th onClick={() => handleSort('clv')} className="sortable">
                CLV Score {getSortIcon('clv')}
              </th>
              <th onClick={() => handleSort('churnRisk')} className="sortable">
                Churn Risk {getSortIcon('churnRisk')}
              </th>
              <th>Renewal Probability</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRenewals.map(renewal => (
              <tr 
                key={renewal.id} 
                className={`renewal-row ${getRiskLevel(renewal.churnRiskScore)}-risk`}
                onClick={() => onCustomerSelect?.(renewal)}
              >
                <td className="customer-cell">
                  <div className="customer-info">
                    <span className="customer-name">{renewal.customerName}</span>
                    <span className="renewal-date">{new Date(renewal.renewalDate).toLocaleDateString()}</span>
                  </div>
                </td>
                
                <td>
                  <span className={`tier-badge tier-${renewal.tier}`}>
                    {renewal.tier}
                  </span>
                </td>
                
                <td>
                  <span className={`days-badge ${renewal.daysToRenewal <= 30 ? 'urgent' : renewal.daysToRenewal <= 60 ? 'soon' : 'normal'}`}>
                    {renewal.daysToRenewal} days
                  </span>
                </td>
                
                <td className="value-cell">
                  <div className="value-info">
                    <span className="current-value">{formatCurrency(renewal.currentValue)}</span>
                    {renewal.predictedValue !== renewal.currentValue && (
                      <span className="predicted-value">
                        → {formatCurrency(renewal.predictedValue)}
                      </span>
                    )}
                  </div>
                </td>
                
                <td>
                  <div className="score-display">
                    <div className="score-bar">
                      <div 
                        className="score-fill" 
                        style={{ width: `${renewal.clvScore}%` }}
                      ></div>
                    </div>
                    <span className="score-text">{Math.round(renewal.clvScore)}</span>
                  </div>
                </td>
                
                <td>
                  <div className="risk-display">
                    <div className={`risk-indicator ${getRiskLevel(renewal.churnRiskScore)}`}>
                      {renewal.churnRiskScore}%
                    </div>
                  </div>
                </td>
                
                <td>
                  <div className="probability-display">
                    <div className="probability-bar">
                      <div 
                        className="probability-fill" 
                        style={{ width: `${renewal.renewalProbability}%` }}
                      ></div>
                    </div>
                    <span className="probability-text">{renewal.renewalProbability}%</span>
                  </div>
                </td>
                
                <td>
                  <span className={`status-badge status-${renewal.status}`}>
                    {renewal.status}
                  </span>
                </td>
                
                <td className="actions-cell">
                  <div className="action-buttons">
                    <button 
                      className="action-btn primary small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onActionTaken?.('contact', renewal);
                      }}
                    >
                      Contact
                    </button>
                    <button 
                      className="action-btn secondary small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onActionTaken?.('view_details', renewal);
                      }}
                    >
                      Details
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredRenewals.length === 0 && (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <h3>No renewals found</h3>
            <p>Try adjusting your filters to see more results</p>
          </div>
        )}
      </div>

      {/* Risk Analysis Summary */}
      <div className="risk-summary">
        <h3>Risk Analysis Summary</h3>
        <div className="risk-breakdown">
          <div className="risk-item critical">
            <div className="risk-count">{metrics.byRisk.critical}</div>
            <div className="risk-label">Critical Risk</div>
          </div>
          <div className="risk-item high">
            <div className="risk-count">{metrics.byRisk.high}</div>
            <div className="risk-label">High Risk</div>
          </div>
          <div className="risk-item medium">
            <div className="risk-count">{metrics.byRisk.medium}</div>
            <div className="risk-label">Medium Risk</div>
          </div>
          <div className="risk-item low">
            <div className="risk-count">{metrics.byRisk.low}</div>
            <div className="risk-label">Low Risk</div>
          </div>
        </div>
      </div>
    </div>
  );
}