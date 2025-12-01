import { gs, GlideDateTime } from '@servicenow/glide'

export function calculateRenewalScoring(current, previous) {
  try {
    // Calculate days to renewal
    const renewalDate = current.getValue('renewal_date')
    if (renewalDate) {
      const renewal = new GlideDateTime(renewalDate)
      const now = new GlideDateTime()
      const diffMs = renewal.getNumericValue() - now.getNumericValue()
      const daysToRenewal = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
      current.setValue('days_to_renewal', daysToRenewal)
    }

    // Calculate priority score
    const clvScore = parseFloat(current.getValue('clv_score')) || 0
    const churnRisk = parseFloat(current.getValue('churn_risk_score')) || 0
    const contractValue = parseFloat(current.getValue('predicted_value')) || 0
    const engagementScore = parseFloat(current.getValue('engagement_score')) || 0
    const tier = current.getValue('tier')

    let priorityScore = 50 // Base priority

    // CLV impact (0-30 points)
    priorityScore += (clvScore / 100) * 30

    // Churn risk impact (0-25 points)
    priorityScore += (churnRisk / 100) * 25

    // Contract value impact (0-20 points)
    if (contractValue > 100000) priorityScore += 20
    else if (contractValue > 50000) priorityScore += 15
    else if (contractValue > 25000) priorityScore += 10
    else if (contractValue > 10000) priorityScore += 5

    // Engagement impact (0-15 points)
    priorityScore += ((100 - engagementScore) / 100) * 15

    // Tier multiplier (0-10 points)
    const tierMultipliers = {
      'enterprise': 10,
      'premium': 7,
      'standard': 4,
      'basic': 2
    }
    priorityScore += tierMultipliers[tier] || 0

    current.setValue('priority_score', Math.min(100, priorityScore))

    // Set renewal probability based on various factors
    let renewalProb = 70 // Base probability

    // Adjust for churn risk
    renewalProb -= (churnRisk * 0.8)

    // Adjust for engagement
    renewalProb += ((engagementScore - 50) * 0.4)

    // Adjust for tier
    const tierProbMultipliers = {
      'enterprise': 1.15,
      'premium': 1.1,
      'standard': 1.0,
      'basic': 0.9
    }
    renewalProb *= tierProbMultipliers[tier] || 1.0

    // Adjust for time to renewal
    const daysToRenewal = parseInt(current.getValue('days_to_renewal')) || 90
    if (daysToRenewal < 30) renewalProb += 5 // Urgency can increase probability
    else if (daysToRenewal > 60) renewalProb -= 3

    current.setValue('renewal_probability', Math.max(5, Math.min(95, Math.round(renewalProb))))

    gs.addInfoMessage(`Renewal scoring updated for ${current.getValue('customer_account')}`)

  } catch (error) {
    gs.error(`Error in renewal scoring: ${error.message}`)
  }
}