export class CustomerIntelligenceService {
  constructor() {
    this.intelligenceTable = 'x_hete_clv_maximis_customer_intelligence'
    this.consumerTable = 'csm_consumer'
    this.customerAnalyticsTable = 'x_hete_clv_maxijrt_customer_analytics'
  }

  async getCustomerIntelligence(limit = 50) {
    const response = await fetch(
      `/api/now/table/${this.intelligenceTable}?sysparm_display_value=all&sysparm_limit=${limit}&sysparm_query=ORDERBYDESClast_analyzed`,
      {
        headers: {
          "Accept": "application/json",
          "X-UserToken": window.g_ck
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`Failed to fetch customer intelligence: ${response.statusText}`)
    }
    
    const data = await response.json()
    return data.result || []
  }

  async getCustomerProfiles(limit = 50) {
    const response = await fetch(
      `/api/now/table/${this.customerAnalyticsTable}?sysparm_display_value=all&sysparm_limit=${limit}&sysparm_query=ORDERBYDESCclv_amount`,
      {
        headers: {
          "Accept": "application/json",
          "X-UserToken": window.g_ck
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`Failed to fetch customer profiles: ${response.statusText}`)
    }
    
    const data = await response.json()
    return data.result || []
  }

  async getTopPerformers(limit = 10) {
    const response = await fetch(
      `/api/now/table/${this.intelligenceTable}?sysparm_display_value=all&sysparm_limit=${limit}&sysparm_query=clv_score>=80^ORDERBYDESCclv_score`,
      {
        headers: {
          "Accept": "application/json",
          "X-UserToken": window.g_ck
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`Failed to fetch top performers: ${response.statusText}`)
    }
    
    const data = await response.json()
    return data.result || []
  }

  async getChurnRisks(limit = 10) {
    const response = await fetch(
      `/api/now/table/${this.intelligenceTable}?sysparm_display_value=all&sysparm_limit=${limit}&sysparm_query=predicted_churn_risk>=25^ORDERBYDESCpredicted_churn_risk`,
      {
        headers: {
          "Accept": "application/json",
          "X-UserToken": window.g_ck
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`Failed to fetch churn risks: ${response.statusText}`)
    }
    
    const data = await response.json()
    return data.result || []
  }

  async getSegmentAnalytics() {
    try {
      const response = await fetch(
        `/api/now/stats/${this.intelligenceTable}?sysparm_query=active_analysis=true&sysparm_count=true&sysparm_avg_fields=clv_score,predicted_churn_risk&sysparm_group_by=risk_segment`,
        {
          headers: {
            "Accept": "application/json",
            "X-UserToken": window.g_ck
          }
        }
      )
      
      if (!response.ok) {
        throw new Error(`Failed to fetch segment analytics: ${response.statusText}`)
      }
      
      const data = await response.json()
      return data.result || {}
    } catch (error) {
      // Fallback to basic query if stats API is not available
      return this.getBasicSegmentAnalytics()
    }
  }

  async getBasicSegmentAnalytics() {
    const segments = ['low_risk', 'moderate_risk', 'high_risk', 'ultra_high_risk']
    const analytics = {}
    
    for (const segment of segments) {
      const response = await fetch(
        `/api/now/table/${this.intelligenceTable}?sysparm_display_value=all&sysparm_query=risk_segment=${segment}^active_analysis=true`,
        {
          headers: {
            "Accept": "application/json",
            "X-UserToken": window.g_ck
          }
        }
      )
      
      if (response.ok) {
        const data = await response.json()
        const records = data.result || []
        
        if (records.length > 0) {
          const avgClv = records.reduce((sum, r) => sum + (parseFloat(r.clv_score?.value || 0)), 0) / records.length
          const avgChurn = records.reduce((sum, r) => sum + (parseFloat(r.predicted_churn_risk?.value || 0)), 0) / records.length
          
          analytics[segment] = {
            count: records.length,
            avg_clv_score: avgClv.toFixed(1),
            avg_churn_risk: avgChurn.toFixed(1)
          }
        }
      }
    }
    
    return { stats: analytics }
  }

  async getFsoConsumers(limit = 20) {
    const response = await fetch(
      `/api/now/table/${this.consumerTable}?sysparm_display_value=all&sysparm_limit=${limit}&sysparm_query=active=true^fso_market_segmentISNOTEMPTY`,
      {
        headers: {
          "Accept": "application/json",
          "X-UserToken": window.g_ck
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`Failed to fetch FSO consumers: ${response.statusText}`)
    }
    
    const data = await response.json()
    return data.result || []
  }

  async triggerAnalysis(consumerId) {
    // This would trigger a business rule or script to analyze the consumer
    const response = await fetch(
      `/api/now/table/${this.consumerTable}/${consumerId}?sysparm_display_value=all`,
      {
        method: 'PATCH',
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "X-UserToken": window.g_ck
        },
        body: JSON.stringify({
          // Trigger update to fire business rule
          sys_updated_on: new Date().toISOString()
        })
      }
    )
    
    if (!response.ok) {
      throw new Error(`Failed to trigger analysis: ${response.statusText}`)
    }
    
    return response.json()
  }
}