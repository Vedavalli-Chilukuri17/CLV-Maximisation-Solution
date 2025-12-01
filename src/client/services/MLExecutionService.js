import { display, value } from '../utils/fields.js';

export class MLExecutionService {
  constructor() {
    this.baseHeaders = {
      "Accept": "application/json",
      "X-UserToken": window.g_ck
    };
  }

  // Model definitions and configurations
  getAvailableModels() {
    return [
      {
        id: 'churn_prediction_30',
        name: 'Churn Prediction (30-day)',
        type: 'churn_prediction',
        description: 'Predicts likelihood of customer churn within 30 days',
        inputTables: ['x_hete_clv_maximis_customer_intelligence', 'x_hete_clv_maximis_renewal_opportunity'],
        outputTable: 'x_hete_clv_maximis_customer_intelligence',
        outputFields: ['predicted_churn_risk'],
        estimatedRuntime: '5-8 minutes',
        lastRun: null,
        status: 'idle'
      },
      {
        id: 'churn_prediction_60',
        name: 'Churn Prediction (60-day)',
        type: 'churn_prediction',
        description: 'Predicts likelihood of customer churn within 60 days',
        inputTables: ['x_hete_clv_maximis_customer_intelligence', 'x_hete_clv_maximis_renewal_opportunity'],
        outputTable: 'x_hete_clv_maximis_customer_intelligence',
        outputFields: ['predicted_churn_risk'],
        estimatedRuntime: '6-10 minutes',
        lastRun: null,
        status: 'idle'
      },
      {
        id: 'clv_forecasting_12m',
        name: 'CLV Forecasting (12-month)',
        type: 'clv_forecasting',
        description: 'Forecasts Customer Lifetime Value over 12 months',
        inputTables: ['x_hete_clv_maximis_customer_intelligence', 'x_hete_clv_maximis_renewal_opportunity'],
        outputTable: 'x_hete_clv_maximis_customer_intelligence',
        outputFields: ['clv_score', 'clv_confidence_interval'],
        estimatedRuntime: '8-12 minutes',
        lastRun: null,
        status: 'idle'
      },
      {
        id: 'clv_forecasting_lifetime',
        name: 'CLV Forecasting (Lifetime)',
        type: 'clv_forecasting',
        description: 'Forecasts Customer Lifetime Value over full customer lifetime',
        inputTables: ['x_hete_clv_maximis_customer_intelligence', 'x_hete_clv_maximis_renewal_opportunity'],
        outputTable: 'x_hete_clv_maximis_customer_intelligence',
        outputFields: ['clv_score', 'clv_confidence_interval'],
        estimatedRuntime: '10-15 minutes',
        lastRun: null,
        status: 'idle'
      },
      {
        id: 'customer_segmentation',
        name: 'Customer Segmentation',
        type: 'customer_segmentation',
        description: 'Groups customers based on behavioral and demographic data',
        inputTables: ['x_hete_clv_maximis_customer_intelligence'],
        outputTable: 'x_hete_clv_maximis_customer_segment',
        outputFields: ['segment_id', 'segment_label', 'segment_score'],
        estimatedRuntime: '4-7 minutes',
        lastRun: null,
        status: 'idle'
      },
      {
        id: 'product_propensity',
        name: 'Product Propensity Scoring',
        type: 'product_propensity',
        description: 'Predicts likelihood of purchase for each product category',
        inputTables: ['x_hete_clv_maximis_customer_intelligence', 'x_hete_clv_maximis_renewal_opportunity'],
        outputTable: 'x_hete_clv_maximis_customer_intelligence',
        outputFields: ['product_propensity'],
        estimatedRuntime: '6-9 minutes',
        lastRun: null,
        status: 'idle'
      }
    ];
  }

  // Model execution simulation
  async executeModel(modelId, parameters = {}) {
    const model = this.getAvailableModels().find(m => m.id === modelId);
    if (!model) {
      throw new Error(`Model ${modelId} not found`);
    }

    // Simulate model execution with realistic progress updates
    return new Promise((resolve, reject) => {
      const execution = {
        id: `exec_${Date.now()}`,
        modelId,
        modelName: model.name,
        status: 'running',
        phase: 'preprocessing',
        progress: 0,
        startTime: new Date(),
        endTime: null,
        recordsProcessed: 0,
        totalRecords: Math.floor(Math.random() * 10000) + 5000,
        results: null,
        error: null,
        metadata: {
          parameters,
          inputTables: model.inputTables,
          outputTable: model.outputTable
        }
      };

      // Simulate preprocessing phase (20% of progress)
      setTimeout(() => {
        execution.phase = 'model_training';
        execution.progress = 20;
        execution.recordsProcessed = Math.floor(execution.totalRecords * 0.2);
      }, 1000);

      // Simulate model training phase (60% of progress)
      setTimeout(() => {
        execution.phase = 'scoring';
        execution.progress = 60;
        execution.recordsProcessed = Math.floor(execution.totalRecords * 0.6);
      }, 3000);

      // Simulate scoring phase (90% of progress)
      setTimeout(() => {
        execution.phase = 'post_processing';
        execution.progress = 90;
        execution.recordsProcessed = Math.floor(execution.totalRecords * 0.9);
      }, 5000);

      // Complete execution
      setTimeout(() => {
        execution.status = 'completed';
        execution.phase = 'completed';
        execution.progress = 100;
        execution.recordsProcessed = execution.totalRecords;
        execution.endTime = new Date();
        execution.results = this.generateMockResults(model);
        resolve(execution);
      }, 7000);
    });
  }

  generateMockResults(model) {
    const baseResults = {
      recordsProcessed: Math.floor(Math.random() * 10000) + 5000,
      recordsUpdated: Math.floor(Math.random() * 8000) + 4000,
      processingTime: Math.floor(Math.random() * 300) + 180, // seconds
      accuracy: 85 + Math.random() * 10, // 85-95%
      confidence: 78 + Math.random() * 15 // 78-93%
    };

    switch (model.type) {
      case 'churn_prediction':
        return {
          ...baseResults,
          highRiskCustomers: Math.floor(Math.random() * 500) + 100,
          mediumRiskCustomers: Math.floor(Math.random() * 800) + 300,
          lowRiskCustomers: Math.floor(Math.random() * 2000) + 1000,
          averageRiskScore: 35 + Math.random() * 30,
          modelMetrics: {
            precision: 0.82 + Math.random() * 0.1,
            recall: 0.78 + Math.random() * 0.12,
            f1Score: 0.80 + Math.random() * 0.1
          }
        };

      case 'clv_forecasting':
        return {
          ...baseResults,
          averageCLV: 50000 + Math.random() * 30000,
          highValueCustomers: Math.floor(Math.random() * 300) + 150,
          mediumValueCustomers: Math.floor(Math.random() * 600) + 400,
          lowValueCustomers: Math.floor(Math.random() * 1500) + 800,
          forecastAccuracy: 0.87 + Math.random() * 0.08,
          confidenceInterval: {
            lower: 0.82 + Math.random() * 0.05,
            upper: 0.92 + Math.random() * 0.05
          }
        };

      case 'customer_segmentation':
        return {
          ...baseResults,
          segmentsCreated: Math.floor(Math.random() * 3) + 4, // 4-6 segments
          segmentDistribution: {
            champions: Math.floor(Math.random() * 500) + 200,
            loyal_customers: Math.floor(Math.random() * 800) + 600,
            potential_loyalists: Math.floor(Math.random() * 600) + 400,
            new_customers: Math.floor(Math.random() * 400) + 300,
            at_risk: Math.floor(Math.random() * 300) + 150,
            cannot_lose: Math.floor(Math.random() * 200) + 100
          },
          silhouetteScore: 0.65 + Math.random() * 0.2
        };

      case 'product_propensity':
        return {
          ...baseResults,
          topProducts: [
            { name: 'Advanced Analytics', avgPropensity: 0.75 + Math.random() * 0.15 },
            { name: 'Premium Support', avgPropensity: 0.68 + Math.random() * 0.18 },
            { name: 'API Integration', avgPropensity: 0.58 + Math.random() * 0.22 },
            { name: 'Enhanced Security', avgPropensity: 0.62 + Math.random() * 0.20 },
            { name: 'Process Automation', avgPropensity: 0.71 + Math.random() * 0.16 }
          ],
          totalOpportunities: Math.floor(Math.random() * 2000) + 1500,
          highPropensityCustomers: Math.floor(Math.random() * 600) + 400
        };

      default:
        return baseResults;
    }
  }

  // Model run history and logging
  async getModelRunHistory(limit = 50) {
    // Simulate getting history from ServiceNow table
    const mockHistory = [
      {
        id: 'run_001',
        modelName: 'Churn Prediction (30-day)',
        status: 'completed',
        startTime: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        endTime: new Date(Date.now() - 86000000).toISOString(),
        recordsProcessed: 8743,
        user: 'Emma Thompson',
        results: { highRiskCustomers: 245, accuracy: 87.3 }
      },
      {
        id: 'run_002',
        modelName: 'CLV Forecasting (12-month)',
        status: 'completed',
        startTime: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        endTime: new Date(Date.now() - 172200000).toISOString(),
        recordsProcessed: 9156,
        user: 'Emma Thompson',
        results: { averageCLV: 67500, forecastAccuracy: 89.1 }
      },
      {
        id: 'run_003',
        modelName: 'Customer Segmentation',
        status: 'failed',
        startTime: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
        endTime: new Date(Date.now() - 259000000).toISOString(),
        recordsProcessed: 0,
        user: 'System',
        error: 'Insufficient data for segmentation analysis'
      }
    ];

    return mockHistory.slice(0, limit);
  }

  async logModelRun(execution) {
    try {
      const logEntry = {
        model_id: execution.modelId,
        model_name: execution.modelName,
        status: execution.status,
        start_time: execution.startTime.toISOString(),
        end_time: execution.endTime?.toISOString(),
        records_processed: execution.recordsProcessed,
        processing_time: execution.endTime ? 
          Math.floor((execution.endTime - execution.startTime) / 1000) : null,
        results_summary: execution.results ? JSON.stringify(execution.results) : null,
        error_message: execution.error,
        user_id: 'current_user',
        parameters: JSON.stringify(execution.metadata.parameters)
      };

      // In real implementation, would POST to ServiceNow table
      console.log('Model run logged:', logEntry);
      return true;
    } catch (error) {
      console.error('Failed to log model run:', error);
      return false;
    }
  }

  // Model performance monitoring
  calculateModelHealth(modelId, recentRuns) {
    const runs = recentRuns.filter(run => 
      run.modelName.includes(modelId.replace('_', ' ')) && run.status === 'completed'
    );

    if (runs.length === 0) {
      return {
        status: 'unknown',
        score: 0,
        trend: 'stable',
        lastRun: null,
        avgRuntime: 0,
        successRate: 0
      };
    }

    const successfulRuns = runs.filter(run => run.status === 'completed');
    const successRate = (successfulRuns.length / runs.length) * 100;
    
    const avgRuntime = runs.reduce((sum, run) => {
      const runtime = run.endTime ? 
        (new Date(run.endTime) - new Date(run.startTime)) / 1000 : 0;
      return sum + runtime;
    }, 0) / runs.length;

    const avgAccuracy = runs.reduce((sum, run) => {
      const accuracy = run.results?.accuracy || 
                      run.results?.forecastAccuracy * 100 || 
                      85; // default
      return sum + accuracy;
    }, 0) / runs.length;

    let status = 'healthy';
    if (successRate < 80 || avgAccuracy < 75) status = 'degraded';
    if (successRate < 60 || avgAccuracy < 65) status = 'unhealthy';

    return {
      status,
      score: Math.round((successRate + avgAccuracy) / 2),
      trend: Math.random() > 0.5 ? 'improving' : 'stable',
      lastRun: runs[0]?.startTime,
      avgRuntime: Math.round(avgRuntime),
      successRate: Math.round(successRate),
      avgAccuracy: Math.round(avgAccuracy)
    };
  }

  // ETA calculation
  calculateETA(progress, startTime, totalRecords, processedRecords) {
    if (progress === 0 || processedRecords === 0) return null;

    const elapsed = Date.now() - startTime.getTime();
    const ratePerSecond = processedRecords / (elapsed / 1000);
    const remainingRecords = totalRecords - processedRecords;
    const etaSeconds = remainingRecords / ratePerSecond;

    return {
      etaSeconds: Math.round(etaSeconds),
      etaFormatted: this.formatDuration(etaSeconds),
      processingRate: Math.round(ratePerSecond),
      elapsedTime: this.formatDuration(elapsed / 1000)
    };
  }

  formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    
    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }
    return `${secs}s`;
  }

  // Model configuration and parameters
  getModelParameters(modelId) {
    const parameterSets = {
      churn_prediction: [
        {
          name: 'prediction_window',
          label: 'Prediction Window',
          type: 'select',
          options: [
            { value: 30, label: '30 days' },
            { value: 60, label: '60 days' },
            { value: 90, label: '90 days' }
          ],
          default: 30
        },
        {
          name: 'confidence_threshold',
          label: 'Confidence Threshold',
          type: 'range',
          min: 0.5,
          max: 0.95,
          step: 0.05,
          default: 0.8
        },
        {
          name: 'include_behavioral_data',
          label: 'Include Behavioral Data',
          type: 'boolean',
          default: true
        }
      ],
      clv_forecasting: [
        {
          name: 'forecast_period',
          label: 'Forecast Period',
          type: 'select',
          options: [
            { value: 12, label: '12 months' },
            { value: 24, label: '24 months' },
            { value: 'lifetime', label: 'Lifetime' }
          ],
          default: 12
        },
        {
          name: 'discount_rate',
          label: 'Discount Rate',
          type: 'range',
          min: 0.05,
          max: 0.15,
          step: 0.01,
          default: 0.1
        }
      ],
      customer_segmentation: [
        {
          name: 'num_clusters',
          label: 'Number of Segments',
          type: 'range',
          min: 3,
          max: 8,
          step: 1,
          default: 5
        },
        {
          name: 'segmentation_method',
          label: 'Segmentation Method',
          type: 'select',
          options: [
            { value: 'kmeans', label: 'K-Means' },
            { value: 'hierarchical', label: 'Hierarchical' },
            { value: 'rfm', label: 'RFM Analysis' }
          ],
          default: 'kmeans'
        }
      ],
      product_propensity: [
        {
          name: 'products_to_analyze',
          label: 'Products to Analyze',
          type: 'multiselect',
          options: [
            { value: 'analytics', label: 'Advanced Analytics' },
            { value: 'support', label: 'Premium Support' },
            { value: 'integration', label: 'API Integration' },
            { value: 'security', label: 'Enhanced Security' },
            { value: 'automation', label: 'Process Automation' }
          ],
          default: ['analytics', 'support', 'integration']
        },
        {
          name: 'min_propensity_score',
          label: 'Minimum Propensity Score',
          type: 'range',
          min: 0.1,
          max: 0.8,
          step: 0.1,
          default: 0.3
        }
      ]
    };

    return parameterSets[modelId] || [];
  }
}