import { gs, GlideRecord, GlideDateTime } from '@servicenow/glide'

export function analyzeCustomerData(current, previous) {
  try {
    // Get consumer data
    const consumerId = current.getUniqueValue()
    const nationality = current.getValue('fso_nationality') || ''
    const riskTolerance = current.getValue('fso_risk_tolerance') || ''
    const marketSegment = current.getValue('fso_market_segment') || ''
    const incomeSource = current.getValue('fso_income_source') || ''
    const dateOfBirth = current.getValue('fso_date_of_birth') || ''
    
    // Calculate CLV score based on FSO data
    let clvScore = calculateCLVScore(marketSegment, riskTolerance, incomeSource)
    
    // Determine risk segment
    const riskSegment = determineRiskSegment(riskTolerance, marketSegment)
    
    // Calculate engagement level
    const engagementLevel = calculateEngagementLevel(consumerId)
    
    // Calculate churn risk
    const churnRisk = calculateChurnRisk(riskTolerance, marketSegment, dateOfBirth)
    
    // Determine next best action
    const nextBestAction = determineNextBestAction(riskSegment, engagementLevel, churnRisk)
    
    // Update or create customer intelligence record
    updateCustomerIntelligence(consumerId, {
      clv_score: clvScore,
      risk_segment: riskSegment,
      engagement_level: engagementLevel,
      predicted_churn_risk: churnRisk,
      next_best_action: nextBestAction,
      last_analyzed: new GlideDateTime().getDisplayValue(),
      analysis_confidence: 85.5,
      active_analysis: true
    })
    
    gs.addInfoMessage(`Customer intelligence updated for consumer: ${current.getValue('name')}`)
    
  } catch (error) {
    gs.error(`Error in customer intelligence analysis: ${error.message}`)
  }
}

function calculateCLVScore(marketSegment, riskTolerance, incomeSource) {
  let score = 50 // Base score
  
  // Market segment scoring
  switch (marketSegment) {
    case 'uhnw':
      score += 40
      break
    case 'hnw_affluent':
      score += 35
      break
    case 'family_office':
      score += 30
      break
    case 'emerging_hnw':
      score += 25
      break
    case 'mass_affluent':
      score += 20
      break
    case 'self_directed':
      score += 10
      break
  }
  
  // Risk tolerance scoring
  switch (riskTolerance) {
    case 'aggressive':
      score += 15
      break
    case 'moderately_aggressive':
      score += 12
      break
    case 'moderate_growth':
      score += 10
      break
    case 'moderate':
      score += 8
      break
    case 'moderately_conservative':
      score += 5
      break
    case 'conservative':
      score += 3
      break
  }
  
  // Income source scoring
  switch (incomeSource) {
    case 'investment_income':
      score += 10
      break
    case 'inheritance_or_trust':
      score += 8
      break
    case 'employment_income':
      score += 6
      break
    case 'retirement_income':
      score += 4
      break
    case 'household_income':
      score += 3
      break
  }
  
  return Math.min(score, 100) // Cap at 100
}

function determineRiskSegment(riskTolerance, marketSegment) {
  // High net worth segments with conservative risk tolerance = low risk
  if (['uhnw', 'hnw_affluent', 'family_office'].includes(marketSegment)) {
    if (['conservative', 'moderately_conservative'].includes(riskTolerance)) {
      return 'low_risk'
    } else if (['moderate', 'moderate_growth'].includes(riskTolerance)) {
      return 'moderate_risk'
    } else {
      return 'high_risk'
    }
  }
  
  // Mass affluent and emerging segments
  if (['mass_affluent', 'emerging_hnw'].includes(marketSegment)) {
    if (['aggressive', 'moderately_aggressive'].includes(riskTolerance)) {
      return 'high_risk'
    } else {
      return 'moderate_risk'
    }
  }
  
  // Self-directed investors
  if (marketSegment === 'self_directed') {
    if (['aggressive', 'moderately_aggressive'].includes(riskTolerance)) {
      return 'ultra_high_risk'
    } else {
      return 'high_risk'
    }
  }
  
  return 'moderate_risk' // Default
}

function calculateEngagementLevel(consumerId) {
  // Count customer interactions
  const interactionGr = new GlideRecord('sn_customerservice_customer_interaction')
  interactionGr.addQuery('consumer', consumerId)
  interactionGr.query()
  const interactionCount = interactionGr.getRowCount()
  
  // Simple engagement scoring based on interactions
  if (interactionCount >= 20) return 'champion'
  if (interactionCount >= 10) return 'high'
  if (interactionCount >= 5) return 'medium'
  return 'low'
}

function calculateChurnRisk(riskTolerance, marketSegment, dateOfBirth) {
  let churnRisk = 15 // Base churn risk percentage
  
  // Higher churn for aggressive risk tolerance
  if (['aggressive', 'moderately_aggressive'].includes(riskTolerance)) {
    churnRisk += 10
  }
  
  // Lower churn for high net worth segments
  if (['uhnw', 'hnw_affluent', 'family_office'].includes(marketSegment)) {
    churnRisk -= 8
  }
  
  // Age-based churn risk (younger customers may be more volatile)
  if (dateOfBirth) {
    const birthDate = new GlideDateTime(dateOfBirth)
    const now = new GlideDateTime()
    const age = now.getNumericValue() - birthDate.getNumericValue()
    const ageInYears = Math.floor(age / (365 * 24 * 60 * 60 * 1000))
    
    if (ageInYears < 30) {
      churnRisk += 5
    } else if (ageInYears > 65) {
      churnRisk -= 3
    }
  }
  
  return Math.max(0, Math.min(churnRisk, 100)) // Keep between 0-100
}

function determineNextBestAction(riskSegment, engagementLevel, churnRisk) {
  if (churnRisk > 30) {
    return 'Immediate retention outreach required'
  }
  
  if (engagementLevel === 'champion') {
    return 'Offer premium services and referral incentives'
  }
  
  if (engagementLevel === 'low' && riskSegment === 'low_risk') {
    return 'Educational content and gradual engagement'
  }
  
  if (riskSegment === 'ultra_high_risk') {
    return 'Risk assessment and portfolio review'
  }
  
  if (riskSegment === 'low_risk' && engagementLevel === 'high') {
    return 'Upsell conservative investment products'
  }
  
  return 'Regular check-in and portfolio review'
}

function updateCustomerIntelligence(consumerId, data) {
  // Check if intelligence record exists
  const intelligenceGr = new GlideRecord('x_hete_clv_maximis_customer_intelligence')
  intelligenceGr.addQuery('consumer_id', consumerId)
  intelligenceGr.query()
  
  if (intelligenceGr.next()) {
    // Update existing record
    Object.keys(data).forEach(key => {
      intelligenceGr.setValue(key, data[key])
    })
    intelligenceGr.update()
  } else {
    // Create new record
    intelligenceGr.initialize()
    intelligenceGr.setValue('consumer_id', consumerId)
    Object.keys(data).forEach(key => {
      intelligenceGr.setValue(key, data[key])
    })
    intelligenceGr.insert()
  }
}