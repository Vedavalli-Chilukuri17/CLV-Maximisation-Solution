import { display, value } from '../utils/fields.js';

export class DataIngestionService {
  constructor() {
    this.baseHeaders = {
      "Accept": "application/json",
      "X-UserToken": window.g_ck
    };
  }

  // File validation and processing
  validateFile(file) {
    const validTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    const maxSize = 50 * 1024 * 1024; // 50MB
    
    const validation = {
      isValid: true,
      errors: [],
      warnings: [],
      fileInfo: {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: new Date(file.lastModified)
      }
    };

    if (!validTypes.includes(file.type)) {
      validation.errors.push('Invalid file type. Please upload CSV or Excel files only.');
      validation.isValid = false;
    }

    if (file.size > maxSize) {
      validation.errors.push('File size exceeds 50MB limit.');
      validation.isValid = false;
    }

    if (file.size === 0) {
      validation.errors.push('File appears to be empty.');
      validation.isValid = false;
    }

    return validation;
  }

  // Parse file content
  async parseFile(file, sourceType = 'crm') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const content = e.target.result;
          let parsedData = {};

          if (file.type === 'text/csv') {
            parsedData = this.parseCSV(content, sourceType);
          } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
            // For Excel files, we'd normally use a library like xlsx
            // For demo purposes, treating as CSV-like content
            parsedData = this.parseCSV(content, sourceType);
          }

          parsedData.metadata = {
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            sourceType,
            parsedAt: new Date().toISOString(),
            recordCount: parsedData.records?.length || 0
          };

          resolve(parsedData);
        } catch (error) {
          reject(new Error(`Failed to parse file: ${error.message}`));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsText(file);
    });
  }

  parseCSV(content, sourceType) {
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('File must contain headers and at least one data row');
    }

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const records = [];
    const parseErrors = [];

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = this.parseCSVLine(lines[i]);
        if (values.length === headers.length) {
          const record = {};
          headers.forEach((header, index) => {
            record[header] = values[index]?.trim();
          });
          record._lineNumber = i + 1;
          records.push(record);
        } else {
          parseErrors.push({
            line: i + 1,
            error: `Column count mismatch. Expected ${headers.length}, got ${values.length}`
          });
        }
      } catch (error) {
        parseErrors.push({
          line: i + 1,
          error: error.message
        });
      }
    }

    return {
      headers,
      records,
      parseErrors,
      sourceMapping: this.getSourceMapping(sourceType, headers)
    };
  }

  parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    values.push(current);
    return values.map(v => v.replace(/"/g, ''));
  }

  getSourceMapping(sourceType, headers) {
    const mappings = {
      crm: {
        customer_name: ['customer_name', 'company_name', 'name', 'client_name'],
        email: ['email', 'email_address', 'contact_email'],
        phone: ['phone', 'phone_number', 'contact_phone'],
        tier: ['tier', 'customer_tier', 'level', 'segment'],
        value: ['value', 'contract_value', 'revenue', 'amount'],
        engagement_score: ['engagement', 'engagement_score', 'activity_score']
      },
      policy: {
        policy_number: ['policy_number', 'policy_id', 'id'],
        customer_name: ['customer_name', 'policyholder', 'insured_name'],
        renewal_date: ['renewal_date', 'expiry_date', 'expiration'],
        premium: ['premium', 'amount', 'cost', 'price'],
        coverage_type: ['coverage', 'coverage_type', 'product_type'],
        status: ['status', 'policy_status', 'state']
      },
      analytics: {
        customer_id: ['customer_id', 'user_id', 'id'],
        event_type: ['event', 'event_type', 'action'],
        timestamp: ['timestamp', 'date', 'created_at'],
        session_id: ['session_id', 'session'],
        page_views: ['page_views', 'views', 'pageviews'],
        conversion: ['conversion', 'converted', 'goal_completion']
      },
      credit_bureau: {
        customer_id: ['customer_id', 'id', 'ssn'],
        credit_score: ['credit_score', 'score', 'fico_score'],
        risk_level: ['risk_level', 'risk', 'rating'],
        debt_ratio: ['debt_ratio', 'debt_to_income', 'dti'],
        payment_history: ['payment_history', 'payment_score'],
        last_updated: ['last_updated', 'updated_date', 'as_of_date']
      }
    };

    const mapping = {};
    const availableFields = mappings[sourceType] || mappings.crm;

    Object.entries(availableFields).forEach(([targetField, possibleHeaders]) => {
      const matchedHeader = headers.find(header => 
        possibleHeaders.some(possible => 
          header.toLowerCase().includes(possible.toLowerCase()) ||
          possible.toLowerCase().includes(header.toLowerCase())
        )
      );
      
      if (matchedHeader) {
        mapping[targetField] = matchedHeader;
      }
    });

    return mapping;
  }

  // Data validation
  validateData(records, sourceType) {
    const validationResults = {
      totalRecords: records.length,
      validRecords: 0,
      invalidRecords: 0,
      duplicates: 0,
      missingValues: {},
      dataQualityScore: 0,
      issues: []
    };

    const requiredFields = this.getRequiredFields(sourceType);
    const seenRecords = new Set();
    
    records.forEach((record, index) => {
      let recordValid = true;
      const recordKey = this.generateRecordKey(record, sourceType);
      
      // Check for duplicates
      if (seenRecords.has(recordKey)) {
        validationResults.duplicates++;
        validationResults.issues.push({
          line: record._lineNumber || index + 1,
          type: 'duplicate',
          message: 'Duplicate record detected'
        });
        recordValid = false;
      } else {
        seenRecords.add(recordKey);
      }

      // Check required fields
      requiredFields.forEach(field => {
        if (!record[field] || record[field].trim() === '') {
          if (!validationResults.missingValues[field]) {
            validationResults.missingValues[field] = 0;
          }
          validationResults.missingValues[field]++;
          
          validationResults.issues.push({
            line: record._lineNumber || index + 1,
            type: 'missing_value',
            field: field,
            message: `Required field '${field}' is missing or empty`
          });
          recordValid = false;
        }
      });

      // Data format validation
      this.validateDataFormats(record, sourceType, validationResults, index);

      if (recordValid) {
        validationResults.validRecords++;
      } else {
        validationResults.invalidRecords++;
      }
    });

    // Calculate quality score
    validationResults.dataQualityScore = Math.round(
      (validationResults.validRecords / validationResults.totalRecords) * 100
    );

    return validationResults;
  }

  getRequiredFields(sourceType) {
    const requirements = {
      crm: ['customer_name', 'email'],
      policy: ['policy_number', 'customer_name', 'renewal_date'],
      analytics: ['customer_id', 'event_type', 'timestamp'],
      credit_bureau: ['customer_id', 'credit_score']
    };
    
    return requirements[sourceType] || requirements.crm;
  }

  generateRecordKey(record, sourceType) {
    switch (sourceType) {
      case 'crm':
        return `${record.customer_name}_${record.email}`.toLowerCase();
      case 'policy':
        return record.policy_number?.toLowerCase() || '';
      case 'analytics':
        return `${record.customer_id}_${record.timestamp}`.toLowerCase();
      case 'credit_bureau':
        return record.customer_id?.toLowerCase() || '';
      default:
        return Object.values(record).join('_').toLowerCase();
    }
  }

  validateDataFormats(record, sourceType, validationResults, index) {
    // Email validation
    if (record.email && !this.isValidEmail(record.email)) {
      validationResults.issues.push({
        line: record._lineNumber || index + 1,
        type: 'format_error',
        field: 'email',
        message: 'Invalid email format'
      });
    }

    // Date validation
    if (record.renewal_date && !this.isValidDate(record.renewal_date)) {
      validationResults.issues.push({
        line: record._lineNumber || index + 1,
        type: 'format_error',
        field: 'renewal_date',
        message: 'Invalid date format'
      });
    }

    // Numeric validation
    ['value', 'premium', 'credit_score'].forEach(field => {
      if (record[field] && isNaN(parseFloat(record[field]))) {
        validationResults.issues.push({
          line: record._lineNumber || index + 1,
          type: 'format_error',
          field: field,
          message: `${field} must be a valid number`
        });
      }
    });
  }

  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  isValidDate(dateString) {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  }

  // Data ingestion to ServiceNow tables
  async ingestData(records, sourceType, targetTable, mappings) {
    const results = {
      success: 0,
      failed: 0,
      errors: [],
      processedRecords: []
    };

    for (let i = 0; i < records.length; i++) {
      try {
        const record = records[i];
        const mappedData = this.mapRecordToTarget(record, mappings);
        
        const response = await fetch(`/api/now/table/${targetTable}?sysparm_display_value=all`, {
          method: 'POST',
          headers: {
            ...this.baseHeaders,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(mappedData)
        });

        if (response.ok) {
          const result = await response.json();
          results.success++;
          results.processedRecords.push({
            originalRecord: record,
            sysId: result.result.sys_id,
            status: 'success'
          });
        } else {
          const error = await response.text();
          results.failed++;
          results.errors.push({
            line: record._lineNumber || i + 1,
            error: `HTTP ${response.status}: ${error}`
          });
        }
      } catch (error) {
        results.failed++;
        results.errors.push({
          line: records[i]._lineNumber || i + 1,
          error: error.message
        });
      }
    }

    return results;
  }

  mapRecordToTarget(record, mappings) {
    const mapped = {};
    
    Object.entries(mappings).forEach(([targetField, sourceField]) => {
      if (record[sourceField] !== undefined && record[sourceField] !== '') {
        mapped[targetField] = record[sourceField];
      }
    });

    return mapped;
  }

  // Audit logging
  async logIngestionEvent(eventData) {
    try {
      const auditRecord = {
        file_name: eventData.fileName,
        source_type: eventData.sourceType,
        records_processed: eventData.recordsProcessed,
        successful_records: eventData.successfulRecords,
        failed_records: eventData.failedRecords,
        user_id: eventData.userId || 'system',
        ingestion_timestamp: new Date().toISOString(),
        status: eventData.status,
        error_summary: eventData.errors ? JSON.stringify(eventData.errors.slice(0, 10)) : null
      };

      // Log to a custom audit table (would need to create this table)
      const response = await fetch('/api/now/table/sys_audit_data_ingestion?sysparm_display_value=all', {
        method: 'POST',
        headers: {
          ...this.baseHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(auditRecord)
      });

      return response.ok;
    } catch (error) {
      console.error('Failed to log ingestion event:', error);
      return false;
    }
  }

  // Get ingestion history
  async getIngestionHistory(limit = 50) {
    try {
      const response = await fetch(
        `/api/now/table/sys_audit_data_ingestion?sysparm_display_value=all&sysparm_limit=${limit}&sysparm_query=ORDERBYDESCingestion_timestamp`,
        { headers: this.baseHeaders }
      );
      
      if (response.ok) {
        const data = await response.json();
        return data.result || [];
      }
      return [];
    } catch (error) {
      console.error('Failed to get ingestion history:', error);
      return [];
    }
  }

  // Get data quality metrics
  calculateQualityMetrics(validationResults) {
    const metrics = {
      completeness: 0,
      validity: 0,
      uniqueness: 0,
      overall: 0
    };

    if (validationResults.totalRecords > 0) {
      metrics.validity = Math.round(
        (validationResults.validRecords / validationResults.totalRecords) * 100
      );
      
      metrics.uniqueness = Math.round(
        ((validationResults.totalRecords - validationResults.duplicates) / validationResults.totalRecords) * 100
      );
      
      const missingCount = Object.values(validationResults.missingValues)
        .reduce((sum, count) => sum + count, 0);
      const totalFields = validationResults.totalRecords * Object.keys(validationResults.missingValues).length;
      
      metrics.completeness = totalFields > 0 ? 
        Math.round(((totalFields - missingCount) / totalFields) * 100) : 100;
      
      metrics.overall = Math.round((metrics.completeness + metrics.validity + metrics.uniqueness) / 3);
    }

    return metrics;
  }
}