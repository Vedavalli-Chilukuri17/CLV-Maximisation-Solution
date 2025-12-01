import React, { useState, useEffect } from 'react';
import { display, value } from '../../utils/fields.js';
import './DataPreviewMonitor.css';

export default function DataPreviewMonitor({ processedFiles, onDataAction }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [viewMode, setViewMode] = useState('preview'); // preview, metadata, audit
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(25);
  const [sortField, setSortField] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecords, setSelectedRecords] = useState(new Set());

  useEffect(() => {
    if (processedFiles.length > 0 && !selectedFile) {
      setSelectedFile(processedFiles[0]);
    }
  }, [processedFiles, selectedFile]);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getQualityColor = (score) => {
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 50) return 'fair';
    return 'poor';
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const getSortedAndFilteredRecords = () => {
    if (!selectedFile?.parsedData?.records) return [];

    let records = [...selectedFile.parsedData.records];

    // Apply search filter
    if (searchTerm) {
      records = records.filter(record =>
        Object.values(record).some(value =>
          value?.toString().toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Apply sorting
    if (sortField) {
      records.sort((a, b) => {
        let aVal = a[sortField] || '';
        let bVal = b[sortField] || '';
        
        // Try to parse as numbers
        const aNum = parseFloat(aVal);
        const bNum = parseFloat(bVal);
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
        }
        
        // String comparison
        aVal = aVal.toString().toLowerCase();
        bVal = bVal.toString().toLowerCase();
        
        if (sortDirection === 'asc') {
          return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        } else {
          return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
        }
      });
    }

    return records;
  };

  const getPaginatedRecords = () => {
    const filtered = getSortedAndFilteredRecords();
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    return filtered.slice(startIndex, endIndex);
  };

  const getTotalPages = () => {
    return Math.ceil(getSortedAndFilteredRecords().length / recordsPerPage);
  };

  const handleRecordSelection = (index, selected) => {
    const newSelection = new Set(selectedRecords);
    if (selected) {
      newSelection.add(index);
    } else {
      newSelection.delete(index);
    }
    setSelectedRecords(newSelection);
  };

  const handleSelectAll = (selected) => {
    if (selected) {
      const allIndices = getSortedAndFilteredRecords().map((_, index) => index);
      setSelectedRecords(new Set(allIndices));
    } else {
      setSelectedRecords(new Set());
    }
  };

  const renderFileSelector = () => (
    <div className="file-selector">
      <h3>📁 Processed Files ({processedFiles.length})</h3>
      <div className="file-list">
        {processedFiles.map((file, index) => (
          <div
            key={index}
            className={`file-card ${selectedFile === file ? 'selected' : ''}`}
            onClick={() => setSelectedFile(file)}
          >
            <div className="file-icon">📄</div>
            <div className="file-info">
              <div className="file-name">{file.fileName}</div>
              <div className="file-meta">
                {formatFileSize(file.metadata.fileSize)} • 
                {file.metadata.recordCount} records • 
                {file.sourceType.toUpperCase()}
              </div>
              <div className="file-timestamp">
                {formatTimestamp(file.metadata.parsedAt)}
              </div>
            </div>
            <div className="quality-indicator">
              <div className={`quality-score ${getQualityColor(file.qualityMetrics.overall)}`}>
                {file.qualityMetrics.overall}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderViewTabs = () => (
    <div className="view-tabs">
      {[
        { id: 'preview', label: 'Data Preview', icon: '👁️' },
        { id: 'metadata', label: 'Metadata', icon: '📊' },
        { id: 'audit', label: 'Audit Log', icon: '📋' }
      ].map(tab => (
        <button
          key={tab.id}
          className={`view-tab ${viewMode === tab.id ? 'active' : ''}`}
          onClick={() => setViewMode(tab.id)}
        >
          <span className="tab-icon">{tab.icon}</span>
          <span className="tab-label">{tab.label}</span>
        </button>
      ))}
    </div>
  );

  const renderDataPreview = () => {
    if (!selectedFile?.parsedData?.records) {
      return (
        <div className="no-data">
          <div className="no-data-icon">📄</div>
          <h3>No Data Available</h3>
          <p>Select a processed file to preview its data</p>
        </div>
      );
    }

    const records = getPaginatedRecords();
    const headers = selectedFile.parsedData.headers || [];
    const totalRecords = getSortedAndFilteredRecords().length;

    return (
      <div className="data-preview">
        <div className="preview-controls">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search data..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
          
          <div className="record-count">
            Showing {records.length} of {totalRecords} records
          </div>
          
          <div className="selection-controls">
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={selectedRecords.size === totalRecords && totalRecords > 0}
                onChange={(e) => handleSelectAll(e.target.checked)}
              />
              Select All
            </label>
            {selectedRecords.size > 0 && (
              <button
                className="action-btn secondary"
                onClick={() => onDataAction?.('export_selected', Array.from(selectedRecords))}
              >
                Export Selected ({selectedRecords.size})
              </button>
            )}
          </div>
        </div>

        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th className="select-column">
                  <input
                    type="checkbox"
                    checked={selectedRecords.size === records.length && records.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </th>
                <th className="line-column">#</th>
                {headers.map(header => (
                  <th
                    key={header}
                    className="sortable"
                    onClick={() => handleSort(header)}
                  >
                    {header}
                    {sortField === header && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? ' ↑' : ' ↓'}
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((record, index) => {
                const globalIndex = (currentPage - 1) * recordsPerPage + index;
                return (
                  <tr key={globalIndex}>
                    <td className="select-column">
                      <input
                        type="checkbox"
                        checked={selectedRecords.has(globalIndex)}
                        onChange={(e) => handleRecordSelection(globalIndex, e.target.checked)}
                      />
                    </td>
                    <td className="line-column">{record._lineNumber || globalIndex + 1}</td>
                    {headers.map(header => (
                      <td key={header} className="data-cell">
                        {record[header] || ''}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {getTotalPages() > 1 && (
          <div className="pagination">
            <button
              className="page-btn"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              ← Previous
            </button>
            
            <span className="page-info">
              Page {currentPage} of {getTotalPages()}
            </span>
            
            <button
              className="page-btn"
              onClick={() => setCurrentPage(Math.min(getTotalPages(), currentPage + 1))}
              disabled={currentPage === getTotalPages()}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderMetadata = () => {
    if (!selectedFile) return null;

    return (
      <div className="metadata-view">
        <div className="metadata-grid">
          <div className="metadata-section">
            <h4>📄 File Information</h4>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">File Name:</span>
                <span className="info-value">{selectedFile.fileName}</span>
              </div>
              <div className="info-item">
                <span className="info-label">File Size:</span>
                <span className="info-value">{formatFileSize(selectedFile.metadata.fileSize)}</span>
              </div>
              <div className="info-item">
                <span className="info-label">File Type:</span>
                <span className="info-value">{selectedFile.metadata.fileType}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Source Type:</span>
                <span className="info-value">{selectedFile.sourceType.toUpperCase()}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Processed:</span>
                <span className="info-value">{formatTimestamp(selectedFile.metadata.parsedAt)}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Record Count:</span>
                <span className="info-value">{selectedFile.metadata.recordCount}</span>
              </div>
            </div>
          </div>

          <div className="metadata-section">
            <h4>✅ Data Quality Metrics</h4>
            <div className="quality-metrics">
              <div className="metric-card">
                <div className="metric-label">Overall Quality</div>
                <div className={`metric-value ${getQualityColor(selectedFile.qualityMetrics.overall)}`}>
                  {selectedFile.qualityMetrics.overall}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Completeness</div>
                <div className={`metric-value ${getQualityColor(selectedFile.qualityMetrics.completeness)}`}>
                  {selectedFile.qualityMetrics.completeness}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Validity</div>
                <div className={`metric-value ${getQualityColor(selectedFile.qualityMetrics.validity)}`}>
                  {selectedFile.qualityMetrics.validity}%
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Uniqueness</div>
                <div className={`metric-value ${getQualityColor(selectedFile.qualityMetrics.uniqueness)}`}>
                  {selectedFile.qualityMetrics.uniqueness}%
                </div>
              </div>
            </div>
          </div>

          <div className="metadata-section">
            <h4>⚠️ Validation Summary</h4>
            <div className="validation-summary">
              <div className="summary-stats">
                <div className="stat-item success">
                  <span className="stat-value">{selectedFile.validationResults.validRecords}</span>
                  <span className="stat-label">Valid Records</span>
                </div>
                <div className="stat-item error">
                  <span className="stat-value">{selectedFile.validationResults.invalidRecords}</span>
                  <span className="stat-label">Invalid Records</span>
                </div>
                <div className="stat-item warning">
                  <span className="stat-value">{selectedFile.validationResults.duplicates}</span>
                  <span className="stat-label">Duplicates</span>
                </div>
              </div>
              
              {selectedFile.validationResults.issues.length > 0 && (
                <div className="validation-issues">
                  <h5>Issues Found:</h5>
                  <div className="issues-list">
                    {selectedFile.validationResults.issues.slice(0, 10).map((issue, index) => (
                      <div key={index} className={`issue-item ${issue.type}`}>
                        <span className="issue-line">Line {issue.line}:</span>
                        <span className="issue-message">{issue.message}</span>
                      </div>
                    ))}
                    {selectedFile.validationResults.issues.length > 10 && (
                      <div className="more-issues">
                        +{selectedFile.validationResults.issues.length - 10} more issues...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="metadata-section">
            <h4>🗂️ Field Mapping</h4>
            <div className="field-mapping">
              {Object.entries(selectedFile.parsedData.sourceMapping || {}).map(([target, source]) => (
                <div key={target} className="mapping-item">
                  <span className="source-field">{source}</span>
                  <span className="mapping-arrow">→</span>
                  <span className="target-field">{target}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAuditLog = () => (
    <div className="audit-view">
      <div className="audit-header">
        <h4>📋 Processing Audit Log</h4>
        <p>Detailed log of data processing steps and outcomes</p>
      </div>
      
      <div className="audit-timeline">
        <div className="audit-item">
          <div className="audit-icon success">✅</div>
          <div className="audit-content">
            <h5>File Upload Completed</h5>
            <p>File "{selectedFile?.fileName}" uploaded successfully</p>
            <span className="audit-time">{formatTimestamp(selectedFile?.metadata.parsedAt)}</span>
          </div>
        </div>
        
        <div className="audit-item">
          <div className="audit-icon success">🔍</div>
          <div className="audit-content">
            <h5>Data Parsing Completed</h5>
            <p>Parsed {selectedFile?.metadata.recordCount} records from {selectedFile?.sourceType} source</p>
            <span className="audit-time">{formatTimestamp(selectedFile?.metadata.parsedAt)}</span>
          </div>
        </div>
        
        <div className="audit-item">
          <div className="audit-icon success">✅</div>
          <div className="audit-content">
            <h5>Data Validation Completed</h5>
            <p>
              Quality Score: {selectedFile?.qualityMetrics.overall}% | 
              Valid Records: {selectedFile?.validationResults.validRecords} | 
              Issues Found: {selectedFile?.validationResults.issues.length}
            </p>
            <span className="audit-time">{formatTimestamp(selectedFile?.metadata.parsedAt)}</span>
          </div>
        </div>
        
        <div className="audit-item">
          <div className="audit-icon info">📊</div>
          <div className="audit-content">
            <h5>Ready for Ingestion</h5>
            <p>Data processed and ready for ingestion into ServiceNow tables</p>
            <span className="audit-time">{formatTimestamp(selectedFile?.metadata.parsedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (viewMode) {
      case 'preview':
        return renderDataPreview();
      case 'metadata':
        return renderMetadata();
      case 'audit':
        return renderAuditLog();
      default:
        return renderDataPreview();
    }
  };

  return (
    <div className="data-preview-monitor">
      <div className="monitor-header">
        <h2>👁️ Data Preview & Monitoring</h2>
        <p>Review and validate uploaded data before ingestion</p>
      </div>

      {processedFiles.length === 0 ? (
        <div className="no-files">
          <div className="no-files-icon">📁</div>
          <h3>No Processed Files</h3>
          <p>Upload and process files to see data preview and monitoring information</p>
        </div>
      ) : (
        <div className="monitor-content">
          {renderFileSelector()}
          
          {selectedFile && (
            <div className="file-details">
              <div className="details-header">
                <h3>📄 {selectedFile.fileName}</h3>
                <div className="file-actions">
                  <button
                    className="action-btn primary"
                    onClick={() => onDataAction?.('ingest', selectedFile)}
                  >
                    🚀 Ingest Data
                  </button>
                  <button
                    className="action-btn secondary"
                    onClick={() => onDataAction?.('export', selectedFile)}
                  >
                    📊 Export
                  </button>
                  <button
                    className="action-btn secondary"
                    onClick={() => onDataAction?.('validate_again', selectedFile)}
                  >
                    🔄 Re-validate
                  </button>
                </div>
              </div>
              
              {renderViewTabs()}
              {renderContent()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}