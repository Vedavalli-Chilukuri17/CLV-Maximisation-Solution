import '@servicenow/sdk/global'
import { BusinessRule } from '@servicenow/sdk/core'
import { calculateRenewalScoring } from '../../server/renewal-scoring.js'

export const RenewalScoringEngine = BusinessRule({
  $id: Now.ID['renewal-scoring-engine'],
  name: 'Renewal Scoring Engine',
  table: 'x_hete_clv_maximis_renewal_opportunity',
  when: 'before',
  action: ['insert', 'update'],
  script: calculateRenewalScoring,
  active: true,
  order: 100,
  condition: "current.customer_account.changes() || current.renewal_date.changes() || current.churn_risk_score.changes() || current.engagement_score.changes()"
})