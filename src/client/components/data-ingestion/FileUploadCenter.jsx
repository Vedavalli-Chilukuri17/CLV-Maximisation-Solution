import React, { useState, useRef } from 'react';
import { DataIngestionService } from '../../services/DataIngestionService.js';
import './FileUploadCenter.css';

export default function FileUploadCenter({ onFileProcessed }) {
  const [dataService] = useState(() => new DataIngestionService());
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [sourceType, setSourceType] = useState('crm');
  const fileInputRef = useRef(null);

  const dataSourceTypes = [
    {
      id: 'crm',
      label: 'CRM Customer 360',
      description: 'Customer profiles, tiers, engagement data',
      icon: '👥',
      expectedFields: ['customer_name', 'email', 'tier', 'engagement_score']
    },
    {
      id: 'policy',
      label: 'Policy & Transaction Data',
      description: 'Renewals, claims, coverage information',
      icon: '📋',
      expectedFields: ['policy_number', 'customer_name', 'renewal_date', 'premium']
    },
    {
      id: 'analytics',
      label: 'Google Analytics Data',
      description: 'Traffic, behavior, conversion metrics',
      icon: '📊',
      expectedFields: ['customer_id', 'event_type', 'timestamp', 'page_views']
    },
    {
      id: 'credit_bureau',
      label: 'Credit Bureau Data',
      description: 'Risk scores, financial indicators',
      icon: '💳',
      expectedFields: ['customer_id', 'credit_score', 'risk_level', 'debt_ratio']
    }
  ];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files) => {
    const fileArray = Array.from(files);
    const validatedFiles = fileArray.map(file => {
      const validation = dataService.validateFile(file);
      return { file, validation };
    });
    
    setSelectedFiles(validatedFiles);
  };

  const processFile = async (fileData) => {
    try {
      setUploadProgress({ 
        status: 'parsing', 
        message: 'Parsing file content...', 
        progress: 20 
      });

      const parsedData = await dataService.parseFile(fileData.file, sourceType);
      
      setUploadProgress({ 
        status: 'validating', 
        message: 'Validating data quality...', 
        progress: 50 
      });

      const validationResults = dataService.validateData(parsedData.records, sourceType);
      const qualityMetrics = dataService.calculateQualityMetrics(validationResults);

      setUploadProgress({ 
        status: 'completed', 
        message: 'File processed successfully!', 
        progress: 100 
      });

      // Pass results to parent component
      onFileProcessed?.({
        fileName: fileData.file.name,
        sourceType,
        parsedData,
        validationResults,
        qualityMetrics,
        metadata: parsedData.metadata
      });

      // Clear selection after successful processing
      setTimeout(() => {
        setSelectedFiles([]);
        setUploadProgress(null);
      }, 2000);

    } catch (error) {
      setUploadProgress({ 
        status: 'error', 
        message: `Error: ${error.message}`, 
        progress: 0 
      });
      
      setTimeout(() => {
        setUploadProgress(null);
      }, 5000);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="file-upload-center">
      <div className="upload-header">
        <h2>📁 Data Upload Center</h2>
        <p>Upload and validate customer data from multiple sources</p>
      </div>

      {/* Data Source Selection */}
      <div className="source-selection">
        <h3>Select Data Source Type</h3>
        <div className="source-grid">
          {dataSourceTypes.map(source => (
            <div 
              key={source.id}
              className={`source-card ${sourceType === source.id ? 'selected' : ''}`}
              onClick={() => setSourceType(source.id)}
            >
              <div className="source-icon">{source.icon}</div>
              <div className="source-info">
                <h4>{source.label}</h4>
                <p>{source.description}</p>
                <div className="expected-fields">
                  <strong>Expected fields:</strong>
                  <div className="field-tags">
                    {source.expectedFields.map(field => (
                      <span key={field} className="field-tag">{field}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* File Upload Area */}
      <div className="upload-section">
        <div 
          className={`upload-area ${dragActive ? 'drag-active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="upload-content">
            <div className="upload-icon">📤</div>
            <h3>Drag and Drop Files Here</h3>
            <p>or</p>
            <button 
              className="browse-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              Browse Files
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".csv,.xlsx,.xls"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>
          <div className="upload-info">
            <p><strong>Supported formats:</strong> CSV, Excel (.xlsx, .xls)</p>
            <p><strong>Maximum size:</strong> 50MB per file</p>
          </div>
        </div>
      </div>

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="selected-files">
          <h3>Selected Files ({selectedFiles.length})</h3>
          <div className="files-list">
            {selectedFiles.map((fileData, index) => (
              <div key={index} className="file-item">
                <div className="file-info">
                  <div className="file-icon">📄</div>
                  <div className="file-details">
                    <div className="file-name">{fileData.file.name}</div>
                    <div className="file-meta">
                      {getFileSize(fileData.file.size)} • {fileData.file.type || 'Unknown type'}
                    </div>
                  </div>
                </div>
                
                <div className="file-status">
                  {fileData.validation.isValid ? (
                    <span className="status-badge success">✅ Valid</span>
                  ) : (
                    <div className="validation-errors">
                      <span className="status-badge error">❌ Invalid</span>
                      <ul className="error-list">
                        {fileData.validation.errors.map((error, i) => (
                          <li key={i}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                
                <div className="file-actions">
                  {fileData.validation.isValid && (
                    <button 
                      className="action-btn primary"
                      onClick={() => processFile(fileData)}
                      disabled={uploadProgress?.status === 'parsing' || uploadProgress?.status === 'validating'}
                    >
                      Process
                    </button>
                  )}
                  <button 
                    className="action-btn secondary"
                    onClick={() => removeFile(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Progress */}
      {uploadProgress && (
        <div className="upload-progress">
          <div className="progress-header">
            <h4>Processing File...</h4>
            <span className="progress-percentage">{uploadProgress.progress}%</span>
          </div>
          <div className="progress-bar">
            <div 
              className={`progress-fill ${uploadProgress.status}`}
              style={{ width: `${uploadProgress.progress}%` }}
            ></div>
          </div>
          <div className={`progress-message ${uploadProgress.status}`}>
            {uploadProgress.message}
          </div>
        </div>
      )}

      {/* Upload Guidelines */}
      <div className="upload-guidelines">
        <h3>📋 Upload Guidelines</h3>
        <div className="guidelines-grid">
          <div className="guideline-item">
            <div className="guideline-icon">📝</div>
            <div className="guideline-content">
              <h4>File Format</h4>
              <p>Ensure your CSV files have headers in the first row and data is properly formatted</p>
            </div>
          </div>
          
          <div className="guideline-item">
            <div className="guideline-icon">🎯</div>
            <div className="guideline-content">
              <h4>Data Mapping</h4>
              <p>Column names will be automatically mapped to ServiceNow fields based on the selected source type</p>
            </div>
          </div>
          
          <div className="guideline-item">
            <div className="guideline-icon">🔍</div>
            <div className="guideline-content">
              <h4>Data Validation</h4>
              <p>All data will be validated for completeness, format, and duplicates before ingestion</p>
            </div>
          </div>
          
          <div className="guideline-item">
            <div className="guideline-icon">📊</div>
            <div className="guideline-content">
              <h4>Quality Scoring</h4>
              <p>Each upload receives a quality score based on completeness, validity, and uniqueness</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}