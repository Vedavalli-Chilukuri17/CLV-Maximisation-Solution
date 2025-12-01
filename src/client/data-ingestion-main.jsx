import React, { useState, useEffect } from 'react';
import { DataIngestionService } from './services/DataIngestionService.js';
import FileUploadCenter from './components/data-ingestion/FileUploadCenter.jsx';
import DataPreviewMonitor from './components/data-ingestion/DataPreviewMonitor.jsx';
import CLVDashboard from './components/CLVDashboard.jsx';
import CustomerIntelligenceList from './components/CustomerIntelligenceList.jsx';
import CampaignDesigner from './components/campaign/CampaignDesigner.jsx';
import RenewalSnapshots from './components/renewal/RenewalSnapshots.jsx';
import './data-ingestion-main.css';

export default function DataIngestionWorkspace() {
  const [dataService] = useState(() => new DataIngestionService());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [processedFiles, setProcessedFiles] = useState([]);
  const [ingestionHistory, setIngestionHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    loadIngestionHistory();
  }, []);

  const loadIngestionHistory = async () => {
    try {
      const history = await dataService.getIngestionHistory();
      setIngestionHistory(history);
    } catch (error) {
      console.error('Failed to load ingestion history:', error);
    }
  };

  const handleFileProcessed = (fileData) => {
    setProcessedFiles(prev => [...prev, fileData]);
    setLastUpdated(new Date());
  };

  const handleDataAction = async (action, data) => {
    setLoading(true);
    
    try {
      switch (action) {
        case 'ingest':
          await ingestFile(data);
          break;
        case 'export':
          exportFile(data);
          break;
        case 'export_selected':
          exportSelectedRecords(data);
          break;
        case 'validate_again':
          await revalidateFile(data);
          break;
        default:
          console.log('Unknown action:', action);
      }
    } catch (error) {
      console.error('Action failed:', error);
      alert(`Action failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const ingestFile = async (fileData) => {
    try {
      const targetMappings = getTargetMappings(fileData.sourceType);
      
      const results = await dataService.ingestData(
        fileData.validationResults.validRecords > 0 ? 
          fileData.parsedData.records.filter((_, index) => 
            !fileData.validationResults.issues.some(issue => 
              issue.line === index + 2
            )
          ) : [],
        fileData.sourceType,
        targetMappings.table,
        targetMappings.mappings
      );

      await dataService.logIngestionEvent({
        fileName: fileData.fileName,
        sourceType: fileData.sourceType,
        recordsProcessed: results.success + results.failed,
        successfulRecords: results.success,
        failedRecords: results.failed,
        userId: 'current_user',
        status: results.failed === 0 ? 'completed' : 'completed_with_errors',
        errors: results.errors
      });

      alert(`Ingestion completed!\n\nSuccessful: ${results.success}\nFailed: ${results.failed}`);
      await loadIngestionHistory();
      
    } catch (error) {
      console.error('Ingestion failed:', error);
      alert(`Ingestion failed: ${error.message}`);
    }
  };

  const getTargetMappings = (sourceType) => {
    const mappings = {
      crm: {
        table: 'x_hete_clv_maximis_customer_intelligence',
        mappings: {
          consumer_id: 'customer_name',
          clv_score: 'value',
          engagement_level: 'tier',
          predicted_churn_risk: 'engagement_score'
        }
      },
      policy: {
        table: 'x_hete_clv_maximis_renewal_opportunity',
        mappings: {
          customer_name: 'customer_name',
          renewal_date: 'renewal_date',
          current_value: 'premium',
          product_type: 'coverage_type'
        }
      },
      analytics: {
        table: 'sys_audit_data_ingestion',
        mappings: {
          customer_id: 'customer_id',
          event_type: 'event_type',
          timestamp: 'timestamp'
        }
      },
      credit_bureau: {
        table: 'x_hete_clv_maximis_customer_intelligence',
        mappings: {
          consumer_id: 'customer_id',
          clv_score: 'credit_score',
          risk_segment: 'risk_level'
        }
      }
    };

    return mappings[sourceType] || mappings.crm;
  };

  const exportFile = (fileData) => {
    const csvContent = [
      fileData.parsedData.headers.join(','),
      ...fileData.parsedData.records.map(record =>
        fileData.parsedData.headers.map(header => 
          `"${(record[header] || '').toString().replace(/"/g, '""')}"`
        ).join(',')
      )
    ].join('\n');

    downloadCSV(csvContent, `${fileData.fileName.replace(/\.[^/.]+$/, '')}_processed.csv`);
  };

  const exportSelectedRecords = (selectedIndices) => {
    if (!processedFiles[0]?.parsedData) return;
    
    const fileData = processedFiles[0];
    const selectedRecords = selectedIndices.map(index => fileData.parsedData.records[index]);
    
    const csvContent = [
      fileData.parsedData.headers.join(','),
      ...selectedRecords.map(record =>
        fileData.parsedData.headers.map(header => 
          `"${(record[header] || '').toString().replace(/"/g, '""')}"`
        ).join(',')
      )
    ].join('\n');

    downloadCSV(csvContent, `selected_records_${Date.now()}.csv`);
  };

  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const revalidateFile = async (fileData) => {
    try {
      const validationResults = dataService.validateData(fileData.parsedData.records, fileData.sourceType);
      const qualityMetrics = dataService.calculateQualityMetrics(validationResults);
      
      const updatedFileData = {
        ...fileData,
        validationResults,
        qualityMetrics
      };
      
      setProcessedFiles(prev => 
        prev.map(file => file.fileName === fileData.fileName ? updatedFileData : file)
      );
      
      alert('Re-validation completed!');
    } catch (error) {
      console.error('Re-validation failed:', error);
      alert(`Re-validation failed: ${error.message}`);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Dashboard Tab Content
  const renderDashboard = () => (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h2>📊 CLV Analytics Dashboard</h2>
        <p>Comprehensive overview of customer lifetime value metrics and performance</p>
      </div>
      <CLVDashboard />
    </div>
  );

  // Customer Intelligence Tab Content
  const renderCustomerIntelligence = () => (
    <div className="customer-intelligence-content">
      <div className="intelligence-header">
        <h2>🧠 Customer Intelligence Center</h2>
        <p>AI-powered customer insights, segmentation, and behavioral analytics</p>
      </div>
      <CustomerIntelligenceList />
    </div>
  );

  // Data Ingestion Tab Content
  const renderDataIngestion = () => (
    <div className="data-ingestion-content">
      <div className="ingestion-overview">
        <div className="overview-metrics">
          <div className="metric-card files">
            <div className="metric-icon">📁</div>
            <div className="metric-content">
              <div className="metric-value">{processedFiles.length}</div>
              <div className="metric-label">Processed Files</div>
            </div>
          </div>
          
          <div className="metric-card history">
            <div className="metric-icon">📋</div>
            <div className="metric-content">
              <div className="metric-value">{ingestionHistory.length}</div>
              <div className="metric-label">Ingestion Events</div>
            </div>
          </div>
        </div>
      </div>

      <div className="ingestion-tabs">
        <div className="tab-navigation">
          <button 
            className="sub-tab-btn active"
            onClick={() => setActiveTab('data-upload')}
          >
            📁 File Upload
          </button>
          <button 
            className="sub-tab-btn"
            onClick={() => setActiveTab('data-preview')}
          >
            👁️ Data Preview
          </button>
        </div>

        <div className="tab-content">
          <FileUploadCenter onFileProcessed={handleFileProcessed} />
          {processedFiles.length > 0 && (
            <DataPreviewMonitor 
              processedFiles={processedFiles}
              onDataAction={handleDataAction}
            />
          )}
        </div>
      </div>
    </div>
  );

  // Campaign Management Tab Content
  const renderCampaignManagement = () => (
    <div className="campaign-content">
      <div className="campaign-header">
        <h2>🎨 Campaign Management Studio</h2>
        <p>Design, launch, and monitor targeted customer engagement campaigns</p>
      </div>
      
      <div className="campaign-overview">
        <div className="campaign-metrics">
          <div className="metric-card active-campaigns">
            <div className="metric-icon">🎯</div>
            <div className="metric-content">
              <div className="metric-value">7</div>
              <div className="metric-label">Active Campaigns</div>
            </div>
          </div>
          
          <div className="metric-card engagement">
            <div className="metric-icon">📈</div>
            <div className="metric-content">
              <div className="metric-value">34%</div>
              <div className="metric-label">Avg Engagement</div>
            </div>
          </div>
          
          <div className="metric-card conversion">
            <div className="metric-icon">🎯</div>
            <div className="metric-content">
              <div className="metric-value">12.5%</div>
              <div className="metric-label">Conversion Rate</div>
            </div>
          </div>
        </div>
      </div>

      <CampaignDesigner 
        onCampaignCreated={(campaign) => {
          alert(`Campaign "${campaign.name}" created successfully!`);
        }}
      />
    </div>
  );

  // Renewal Management Tab Content
  const renderRenewalManagement = () => (
    <div className="renewal-content">
      <div className="renewal-header">
        <h2>🔄 Renewal Management Center</h2>
        <p>Monitor renewal pipeline, predict churn, and optimize retention strategies</p>
      </div>

      <div className="renewal-overview">
        <div className="renewal-metrics">
          <div className="metric-card pipeline">
            <div className="metric-icon">🔄</div>
            <div className="metric-content">
              <div className="metric-value">142</div>
              <div className="metric-label">Pipeline Opportunities</div>
            </div>
          </div>
          
          <div className="metric-card high-risk">
            <div className="metric-icon">⚠️</div>
            <div className="metric-content">
              <div className="metric-value">23</div>
              <div className="metric-label">High Risk Customers</div>
            </div>
          </div>
          
          <div className="metric-card revenue">
            <div className="metric-icon">💰</div>
            <div className="metric-content">
              <div className="metric-value">$2.4M</div>
              <div className="metric-label">At-Risk Revenue</div>
            </div>
          </div>
        </div>
      </div>

      <RenewalSnapshots 
        renewalData={[]} // This would be populated from actual renewal data
        onActionTaken={(action, customer, context) => {
          console.log('Renewal action taken:', { action, customer, context });
        }}
      />
    </div>
  );

  // ML Models Tab Content
  const renderMLModels = () => (
    <div className="model-content">
      <div className="model-header">
        <h2>🤖 Machine Learning Models</h2>
        <p>AI model performance, training status, and predictive analytics</p>
      </div>

      <div className="model-overview">
        <div className="model-metrics">
          <div className="metric-card churn-model">
            <div className="metric-icon">🎯</div>
            <div className="metric-content">
              <div className="metric-value">87.2%</div>
              <div className="metric-label">Churn Model Accuracy</div>
              <div className="model-status active">Active</div>
            </div>
          </div>
          
          <div className="metric-card clv-model">
            <div className="metric-icon">💎</div>
            <div className="metric-content">
              <div className="metric-value">92.1%</div>
              <div className="metric-label">CLV Model Accuracy</div>
              <div className="model-status active">Active</div>
            </div>
          </div>
          
          <div className="metric-card engagement-model">
            <div className="metric-icon">📊</div>
            <div className="metric-content">
              <div className="metric-value">84.7%</div>
              <div className="metric-label">Engagement Model</div>
              <div className="model-status training">Training</div>
            </div>
          </div>
        </div>
      </div>

      <div className="model-details">
        <div className="model-section">
          <h3>🎯 Churn Prediction Model</h3>
          <div className="model-info">
            <div className="info-row">
              <span className="info-label">Last Training:</span>
              <span className="info-value">2 days ago</span>
            </div>
            <div className="info-row">
              <span className="info-label">Training Data:</span>
              <span className="info-value">45,231 records</span>
            </div>
            <div className="info-row">
              <span className="info-label">Features:</span>
              <span className="info-value">23 behavioral & transactional</span>
            </div>
            <div className="info-row">
              <span className="info-label">F1 Score:</span>
              <span className="info-value">0.863</span>
            </div>
          </div>
          <button className="action-btn secondary">View Details</button>
        </div>

        <div className="model-section">
          <h3>💎 CLV Prediction Model</h3>
          <div className="model-info">
            <div className="info-row">
              <span className="info-label">Last Training:</span>
              <span className="info-value">1 week ago</span>
            </div>
            <div className="info-row">
              <span className="info-label">Training Data:</span>
              <span className="info-value">38,942 records</span>
            </div>
            <div className="info-row">
              <span className="info-label">Features:</span>
              <span className="info-value">31 customer attributes</span>
            </div>
            <div className="info-row">
              <span className="info-label">RMSE:</span>
              <span className="info-value">142.3</span>
            </div>
          </div>
          <button className="action-btn secondary">View Details</button>
        </div>

        <div className="model-section">
          <h3>📊 Engagement Scoring Model</h3>
          <div className="model-info">
            <div className="info-row">
              <span className="info-label">Status:</span>
              <span className="info-value training-status">Training in Progress</span>
            </div>
            <div className="info-row">
              <span className="info-label">Progress:</span>
              <span className="info-value">78% complete</span>
            </div>
            <div className="info-row">
              <span className="info-label">ETA:</span>
              <span className="info-value">2 hours</span>
            </div>
          </div>
          <button className="action-btn secondary" disabled>Training...</button>
        </div>
      </div>

      <div className="model-actions">
        <h3>🔧 Model Management</h3>
        <div className="action-buttons">
          <button className="action-btn primary">Retrain All Models</button>
          <button className="action-btn secondary">Export Model Metrics</button>
          <button className="action-btn secondary">Schedule Training</button>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'intelligence':
        return renderCustomerIntelligence();
      case 'ingestion':
        return renderDataIngestion();
      case 'campaigns':
        return renderCampaignManagement();
      case 'renewals':
        return renderRenewalManagement();
      case 'models':
        return renderMLModels();
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="data-ingestion-workspace">
      <div className="workspace-header">
        <div className="header-content">
          <div className="title-section">
            <h1>🎯 CLV Maximisation Workspace</h1>
            <p>Unified platform for customer intelligence, data management, and predictive analytics</p>
          </div>
          <div className="header-actions">
            <div className="user-info">
              <div className="user-name">Emma Thompson</div>
              <div className="timestamp">
                Last updated: {formatTime(lastUpdated)}
              </div>
            </div>
            <button 
              className="refresh-btn" 
              onClick={loadIngestionHistory} 
              title="Refresh Data"
            >
              🔄
            </button>
          </div>
        </div>
      </div>

      <div className="workspace-navigation">
        <div className="nav-tabs">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'intelligence', label: 'Customer Intelligence', icon: '🧠' },
            { id: 'ingestion', label: 'Data Ingestion', icon: '📥' },
            { id: 'campaigns', label: 'Campaigns', icon: '🎨' },
            { id: 'renewals', label: 'Renewals', icon: '🔄' },
            { id: 'models', label: 'ML Models', icon: '🤖' }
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

      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <div className="loading-text">Processing...</div>
        </div>
      )}
    </div>
  );
}