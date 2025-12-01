import '@servicenow/sdk/global'
import { Table, StringColumn, DateTimeColumn, IntegerColumn, DecimalColumn, ReferenceColumn, BooleanColumn } from '@servicenow/sdk/core'

export const x_hete_clv_maximis_customer_intelligence = Table({
  name: 'x_hete_clv_maximis_customer_intelligence',
  label: 'Customer Intelligence Analytics',
  schema: {
    consumer_id: ReferenceColumn({
      label: 'Consumer',
      referenceTable: 'csm_consumer',
      mandatory: true
    }),
    clv_score: DecimalColumn({
      label: 'Customer Lifetime Value Score',
      maxLength: 10,
      mandatory: false
    }),
    risk_segment: StringColumn({
      label: 'Risk Segment',
      choices: {
        low_risk: { label: 'Low Risk', sequence: 0 },
        moderate_risk: { label: 'Moderate Risk', sequence: 1 },
        high_risk: { label: 'High Risk', sequence: 2 },
        ultra_high_risk: { label: 'Ultra High Risk', sequence: 3 }
      },
      dropdown: 'dropdown_with_none'
    }),
    engagement_level: StringColumn({
      label: 'Engagement Level',
      choices: {
        low: { label: 'Low Engagement', sequence: 0 },
        medium: { label: 'Medium Engagement', sequence: 1 },
        high: { label: 'High Engagement', sequence: 2 },
        champion: { label: 'Champion', sequence: 3 }
      },
      dropdown: 'dropdown_with_none'
    }),
    predicted_churn_risk: DecimalColumn({
      label: 'Predicted Churn Risk (%)',
      maxLength: 5
    }),
    next_best_action: StringColumn({
      label: 'Next Best Action',
      maxLength: 255
    }),
    last_analyzed: DateTimeColumn({
      label: 'Last Analyzed',
      mandatory: false
    }),
    analysis_confidence: DecimalColumn({
      label: 'Analysis Confidence (%)',
      maxLength: 5
    }),
    total_interactions: IntegerColumn({
      label: 'Total Customer Interactions',
      min: 0
    }),
    active_analysis: BooleanColumn({
      label: 'Active for Analysis',
      default: true
    })
  },
  actions: ['create', 'read', 'update', 'delete'],
  allow_web_service_access: true,
  accessible_from: 'public',
  extensible: false,
  live_feed: false
})