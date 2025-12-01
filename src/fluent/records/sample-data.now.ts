import '@servicenow/sdk/global'
import { Record } from '@servicenow/sdk/core'

// Sample Renewal Opportunities with simplified references
export const renewalOpportunity1 = Record({
  $id: Now.ID['renewal-opp-1'],
  table: 'x_hete_clv_maximis_renewal_opportunity',
  data: {
    renewal_date: '2024-03-15',
    current_value: 250000,
    predicted_value: 280000,
    clv_score: 87.5,
    churn_risk_score: 25,
    engagement_score: 85,
    tier: 'enterprise',
    renewal_probability: 88,
    status: 'identified',
    product_type: 'software_license',
    region: 'north_america',
    next_action: 'Schedule executive review meeting'
  }
})

export const renewalOpportunity2 = Record({
  $id: Now.ID['renewal-opp-2'], 
  table: 'x_hete_clv_maximis_renewal_opportunity',
  data: {
    renewal_date: '2024-02-28',
    current_value: 120000,
    predicted_value: 135000,
    clv_score: 72.3,
    churn_risk_score: 45,
    engagement_score: 62,
    tier: 'premium',
    renewal_probability: 68,
    status: 'contacted',
    product_type: 'subscription',
    region: 'europe',
    next_action: 'Follow up on pricing discussion'
  }
})

export const renewalOpportunity3 = Record({
  $id: Now.ID['renewal-opp-3'],
  table: 'x_hete_clv_maximis_renewal_opportunity', 
  data: {
    renewal_date: '2024-04-10',
    current_value: 45000,
    predicted_value: 52000,
    clv_score: 58.2,
    churn_risk_score: 78,
    engagement_score: 32,
    tier: 'standard',
    renewal_probability: 42,
    status: 'identified',
    product_type: 'support_contract',
    region: 'asia_pacific',
    next_action: 'Immediate retention outreach required'
  }
})