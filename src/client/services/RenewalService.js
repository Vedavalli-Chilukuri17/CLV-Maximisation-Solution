import { display, value } from '../utils/fields.js';

export class RenewalService {
  constructor() {
    this.baseHeaders = {
      "Accept": "application/json",
      "X-UserToken": window.g_ck
    };
  }

  async getRenewalOpportunities(limit = 100) {
    try {
      const response = await fetch(
        `/api/now/table/x_hete_clv_maximis_renewal_opportunity?sysparm_display_value=all&sysparm_limit=${limit}&sysparm_query=ORDERBYDESCrenewal_date`,
        { headers: this.baseHeaders }
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch renewal opportunities: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.result || [];
    } catch (error) {
      console.error('Error fetching renewal opportunities:', error);
      throw error;
    }
  }

  async getHighRiskCustomers(riskThreshold = 60) {
    try {
      const response = await fetch(
        `/api/now/table/x_hete_clv_maximis_renewal_opportunity?sysparm_display_value=all&sysparm_query=churn_risk_score>=${riskThreshold}^ORDERBYDESCchurn_risk_score`,
        { headers: this.baseHeaders }
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch high-risk customers: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.result || [];
    } catch (error) {
      console.error('Error fetching high-risk customers:', error);
      throw error;
    }
  }

  async getRenewalPipeline(daysRange = 90) {
    try {
      const today = new Date();
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + daysRange);
      
      const formattedToday = today.toISOString().split('T')[0];
      const formattedFuture = futureDate.toISOString().split('T')[0];
      
      const response = await fetch(
        `/api/now/table/x_hete_clv_maximis_renewal_opportunity?sysparm_display_value=all&sysparm_query=renewal_date>=${formattedToday}^renewal_date<=${formattedFuture}^ORDERBYrenewal_date`,
        { headers: this.baseHeaders }
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch renewal pipeline: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.result || [];
    } catch (error) {
      console.error('Error fetching renewal pipeline:', error);
      throw error;
    }
  }

  async getCustomerIntelligence(consumerId) {
    try {
      const response = await fetch(
        `/api/now/table/x_hete_clv_maximis_customer_intelligence?sysparm_display_value=all&sysparm_query=consumer_id=${consumerId}`,
        { headers: this.baseHeaders }
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch customer intelligence: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.result?.[0] || null;
    } catch (error) {
      console.error('Error fetching customer intelligence:', error);
      throw error;
    }
  }

  async getCampaignPerformance(campaignId) {
    try {
      const response = await fetch(
        `/api/now/table/x_hete_clv_maximis_campaign_performance?sysparm_display_value=all&sysparm_query=campaign=${campaignId}`,
        { headers: this.baseHeaders }
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch campaign performance: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.result || [];
    } catch (error) {
      console.error('Error fetching campaign performance:', error);
      throw error;
    }
  }

  async updateRenewalOpportunity(sysId, updates) {
    try {
      const response = await fetch(
        `/api/now/table/x_hete_clv_maximis_renewal_opportunity/${sysId}?sysparm_display_value=all`,
        {
          method: 'PATCH',
          headers: {
            ...this.baseHeaders,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(updates)
        }
      );
      
      if (!response.ok) {
        throw new Error(`Failed to update renewal opportunity: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating renewal opportunity:', error);
      throw error;
    }
  }

  // Helper methods for data transformation
  transformOpportunityData(opportunity) {
    return {
      id: value(opportunity.sys_id),
      customerName: display(opportunity.customer_name),
      renewalDate: display(opportunity.renewal_date),
      currentValue: parseFloat(display(opportunity.current_value) || 0),
      predictedValue: parseFloat(display(opportunity.predicted_value) || 0),
      clvScore: parseFloat(display(opportunity.clv_score) || 0),
      churnRiskScore: parseInt(display(opportunity.churn_risk_score) || 0),
      engagementScore: parseInt(display(opportunity.engagement_score) || 0),
      tier: display(opportunity.tier),
      renewalProbability: parseInt(display(opportunity.renewal_probability) || 0),
      daysToRenewal: parseInt(display(opportunity.days_to_renewal) || 0),
      priorityScore: parseFloat(display(opportunity.priority_score) || 0),
      status: display(opportunity.status),
      productType: display(opportunity.product_type),
      region: display(opportunity.region),
      nextAction: display(opportunity.next_action),
      notes: display(opportunity.notes)
    };
  }

  calculatePipelineMetrics(opportunities) {
    const today = new Date();
    
    const metrics = {
      total: opportunities.length,
      totalValue: 0,
      thirtyDays: { count: 0, value: 0 },
      sixtyDays: { count: 0, value: 0 },
      ninetyDays: { count: 0, value: 0 },
      highRisk: 0,
      averageClv: 0,
      conversionRate: 0
    };

    opportunities.forEach(opp => {
      const transformed = this.transformOpportunityData(opp);
      const renewalDate = new Date(transformed.renewalDate);
      const daysToRenewal = Math.ceil((renewalDate - today) / (1000 * 60 * 60 * 24));
      
      metrics.totalValue += transformed.currentValue;
      
      if (transformed.churnRiskScore >= 60) {
        metrics.highRisk++;
      }
      
      if (daysToRenewal <= 30) {
        metrics.thirtyDays.count++;
        metrics.thirtyDays.value += transformed.currentValue;
      } else if (daysToRenewal <= 60) {
        metrics.sixtyDays.count++;
        metrics.sixtyDays.value += transformed.currentValue;
      } else if (daysToRenewal <= 90) {
        metrics.ninetyDays.count++;
        metrics.ninetyDays.value += transformed.currentValue;
      }
    });

    metrics.averageClv = opportunities.length > 0 
      ? opportunities.reduce((sum, opp) => sum + parseFloat(display(opp.clv_score) || 0), 0) / opportunities.length
      : 0;

    return metrics;
  }
}