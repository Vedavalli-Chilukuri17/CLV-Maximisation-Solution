import '@servicenow/sdk/global'
import { Record } from '@servicenow/sdk/core'

// Sample customer intelligence records based on FSO consumer data
export const sampleIntelligence1 = Record({
  $id: Now.ID['sample-intelligence-1'],
  table: 'x_hete_clv_maximis_customer_intelligence',
  data: {
    consumer_id: '01de58db3bfc361027891964c3e45a5b', // Ilona Apo
    clv_score: 85.5,
    risk_segment: 'low_risk',
    engagement_level: 'high',
    predicted_churn_risk: 12.3,
    next_best_action: 'Upsell premium investment products',
    analysis_confidence: 92.1,
    total_interactions: 15,
    active_analysis: true
  }
})

export const sampleIntelligence2 = Record({
  $id: Now.ID['sample-intelligence-2'],
  table: 'x_hete_clv_maximis_customer_intelligence',
  data: {
    consumer_id: '01de58db3bfc361027891964c3e45a5c', // Shaquita Esteves
    clv_score: 67.2,
    risk_segment: 'moderate_risk',
    engagement_level: 'medium',
    predicted_churn_risk: 25.8,
    next_best_action: 'Risk assessment and portfolio review',
    analysis_confidence: 88.4,
    total_interactions: 8,
    active_analysis: true
  }
})

export const sampleIntelligence3 = Record({
  $id: Now.ID['sample-intelligence-3'],
  table: 'x_hete_clv_maximis_customer_intelligence',
  data: {
    consumer_id: '01de58db3bfc361027891964c3e45a5d', // Tangela Dasher
    clv_score: 42.1,
    risk_segment: 'high_risk',
    engagement_level: 'low',
    predicted_churn_risk: 45.2,
    next_best_action: 'Immediate retention outreach required',
    analysis_confidence: 76.9,
    total_interactions: 3,
    active_analysis: true
  }
})

export const sampleIntelligence4 = Record({
  $id: Now.ID['sample-intelligence-4'],
  table: 'x_hete_clv_maximis_customer_intelligence',
  data: {
    consumer_id: '01de58db3bfc361027891964c3e45a5e', // Evon Zona
    clv_score: 73.8,
    risk_segment: 'moderate_risk',
    engagement_level: 'high',
    predicted_churn_risk: 18.5,
    next_best_action: 'Offer premium services and referral incentives',
    analysis_confidence: 90.3,
    total_interactions: 12,
    active_analysis: true
  }
})

export const sampleIntelligence5 = Record({
  $id: Now.ID['sample-intelligence-5'],
  table: 'x_hete_clv_maximis_customer_intelligence',
  data: {
    consumer_id: '01de58db3bfc361027891964c3e45a5f', // Ivy Mccool
    clv_score: 55.9,
    risk_segment: 'high_risk',
    engagement_level: 'medium',
    predicted_churn_risk: 32.1,
    next_best_action: 'Educational content and gradual engagement',
    analysis_confidence: 82.7,
    total_interactions: 6,
    active_analysis: true
  }
})