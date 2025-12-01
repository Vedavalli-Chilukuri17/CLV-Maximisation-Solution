export class RenewalService {
  constructor() {
    this.scope = 'x_hete_clv_maximis';
    this.headers = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-UserToken': window.g_ck
    };
  }

  async getRenewalOpportunities(filters = {}) {
    try {
      let query = '';
      const queryParts = [];

      if (filters.daysToRenewal) {
        queryParts.push(`days_to_renewal<=${filters.daysToRenewal}`);
      }
      
      if (filters.tier) {
        queryParts.push(`tier=${filters.tier}`);
      }
      
      if (filters.riskThreshold) {
        queryParts.push(`churn_risk_score>=${filters.riskThreshold}`);
      }

      if (queryParts.length > 0) {
        query = '&sysparm_query=' + queryParts.join('^');
      }

      const response = await fetch(`/api/now/table/${this.scope}_renewal_opportunity?sysparm_display_value=all&sysparm_limit=100${query}`, {
        headers: this.headers
      });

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

  async getChurnMitigationActions(renewalOpportunityId) {
    try {
      const response = await fetch(`/api/now/table/${this.scope}_churn_mitigation?sysparm_display_value=all&sysparm_query=renewal_opportunity=${renewalOpportunityId}`, {
        headers: this.headers
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch churn mitigation actions: ${response.statusText}`);
      }

      const data = await response.json();
      return data.result || [];
    } catch (error) {
      console.error('Error fetching churn mitigation actions:', error);
      throw error;
    }
  }

  async getCampaignPerformance(filters = {}) {
    try {
      let query = '';
      if (filters.campaignId) {
        query = `&sysparm_query=campaign=${filters.campaignId}`;
      }

      const response = await fetch(`/api/now/table/${this.scope}_campaign_performance?sysparm_display_value=all&sysparm_limit=100${query}`, {
        headers: this.headers
      });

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

  async getCustomerSegments() {
    try {
      const response = await fetch(`/api/now/table/${this.scope}_customer_segment?sysparm_display_value=all&sysparm_limit=100`, {
        headers: this.headers
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch customer segments: ${response.statusText}`);
      }

      const data = await response.json();
      return data.result || [];
    } catch (error) {
      console.error('Error fetching customer segments:', error);
      throw error;
    }
  }

  async createRenewalCampaign(campaignData) {
    try {
      const response = await fetch(`/api/now/table/${this.scope}_renewal_campaign?sysparm_display_value=all`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(campaignData)
      });

      if (!response.ok) {
        throw new Error(`Failed to create campaign: ${response.statusText}`);
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error('Error creating renewal campaign:', error);
      throw error;
    }
  }

  async updateRenewalOpportunity(sysId, updateData) {
    try {
      const response = await fetch(`/api/now/table/${this.scope}_renewal_opportunity/${sysId}?sysparm_display_value=all`, {
        method: 'PATCH',
        headers: this.headers,
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`Failed to update renewal opportunity: ${response.statusText}`);
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error('Error updating renewal opportunity:', error);
      throw error;
    }
  }

  async generateCampaignScript(customerId, campaignType, channel, tier) {
    // This would integrate with an AI service in a real implementation
    // For now, return structured templates based on parameters
    const templates = {
      email: {
        enterprise: {
          retention: {
            subject: `Exclusive Renewal Benefits for ${customerId}`,
            body: `Dear Valued Enterprise Partner,\n\nAs one of our most important clients, we've prepared an exclusive renewal package tailored specifically for your needs...`
          },
          upsell: {
            subject: `Unlock New Capabilities - ${customerId}`,
            body: `Dear Partner,\n\nBased on your current usage patterns, we've identified opportunities to enhance your capabilities...`
          }
        }
      },
      phone: {
        enterprise: {
          retention: {
            script: `Hi [Customer Name], this is [Your Name] from [Company]. I'm calling because your renewal is coming up and I wanted to personally ensure we continue our successful partnership...`
          }
        }
      }
    };

    return templates[channel]?.[tier]?.[campaignType] || {
      subject: `Personalized Message for ${customerId}`,
      body: `Tailored content based on ${tier} tier, ${campaignType} campaign type via ${channel}`
    };
  }

  async getPipelineData(timeframe = 90) {
    try {
      // Get opportunities within the specified timeframe
      const response = await fetch(`/api/now/table/${this.scope}_renewal_opportunity?sysparm_display_value=all&sysparm_query=days_to_renewal<=${timeframe}&sysparm_limit=1000`, {
        headers: this.headers
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch pipeline data: ${response.statusText}`);
      }

      const data = await response.json();
      const opportunities = data.result || [];

      // Segment by time periods
      const pipeline = {
        thirty_days: opportunities.filter(opp => parseInt(opp.days_to_renewal?.value || 0) <= 30),
        sixty_days: opportunities.filter(opp => {
          const days = parseInt(opp.days_to_renewal?.value || 0);
          return days > 30 && days <= 60;
        }),
        ninety_days: opportunities.filter(opp => {
          const days = parseInt(opp.days_to_renewal?.value || 0);
          return days > 60 && days <= 90;
        })
      };

      // Calculate values for each segment
      pipeline.thirty_days_value = pipeline.thirty_days.reduce((sum, opp) => 
        sum + parseFloat(opp.current_value?.value || 0), 0);
      pipeline.sixty_days_value = pipeline.sixty_days.reduce((sum, opp) => 
        sum + parseFloat(opp.current_value?.value || 0), 0);
      pipeline.ninety_days_value = pipeline.ninety_days.reduce((sum, opp) => 
        sum + parseFloat(opp.current_value?.value || 0), 0);

      return pipeline;
    } catch (error) {
      console.error('Error fetching pipeline data:', error);
      throw error;
    }
  }

  async getHighRiskCustomers(riskThreshold = 60) {
    try {
      const response = await fetch(`/api/now/table/${this.scope}_renewal_opportunity?sysparm_display_value=all&sysparm_query=churn_risk_score>=${riskThreshold}&sysparm_limit=50&sysparm_order_by=churn_risk_score`, {
        headers: this.headers
      });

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
}