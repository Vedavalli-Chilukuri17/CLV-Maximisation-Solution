import { display, value } from '../utils/fields.js';

export class CampaignService {
  constructor() {
    this.baseHeaders = {
      "Accept": "application/json",
      "X-UserToken": window.g_ck
    };
  }

  async generateCampaignScript(customerData, campaignType = 'renewal', channel = 'email', tone = 'professional') {
    // Simulated AI script generation - in real implementation, this would call a backend API
    const templates = {
      email: {
        professional: {
          renewal: `Subject: Important: Your [Product] Renewal - Let's Ensure Continuity

Dear [CustomerName],

I hope this message finds you well. As your dedicated account manager, I wanted to personally reach out regarding your upcoming [Product] renewal on [RenewalDate].

Based on your [Tier] tier status and exceptional engagement with our platform, I'd like to discuss how we can continue to maximize value for [CompanyName].

Key highlights of your partnership:
• Customer Lifetime Value Score: [CLVScore]/100
• Engagement Level: [EngagementScore]% 
• Successful utilization across [ProductType]

I'd welcome the opportunity to discuss:
1. Your current business objectives and how we can better support them
2. New features and capabilities that align with your growth plans
3. Flexible renewal options that provide the best value

Would you be available for a brief conversation next week? I'm confident we can structure a renewal that exceeds your expectations.

Best regards,
[AgentName]
[Title] | [Company]`,
          upsell: `Subject: Exclusive Opportunity: Advanced Features for [CustomerName]

Dear [CustomerName],

Given your success with our [CurrentProduct] and [Tier] tier partnership, I wanted to personally introduce you to some advanced capabilities that could significantly enhance your results.

Based on your usage patterns and [EngagementScore]% engagement rate, I believe these additions could provide substantial value:

Recommended for [CompanyName]:
• [RecommendedProduct1] - 85% customer affinity match
• [RecommendedProduct2] - High conversion probability
• [RecommendedProduct3] - Perfect for your industry vertical

Would you be interested in a 15-minute demo to see how these enhancements could accelerate your business objectives?

Best regards,
[AgentName]`
        }
      },
      phone: {
        professional: {
          renewal: `Hi [CustomerName], this is [AgentName] from [Company]. I hope you're having a great day.

I'm calling because your [Product] renewal is coming up on [RenewalDate], and as your [Tier] tier customer with a [CLVScore] CLV score, I wanted to personally ensure we continue delivering exceptional value.

I've been reviewing your account, and I'm impressed with your [EngagementScore]% engagement rate. Based on your usage patterns, I have some exciting ideas for how we can enhance your experience even further.

Do you have a few minutes to discuss your renewal and some value-add opportunities I think you'll find interesting?`
        }
      }
    };

    // Enhanced script generation with customer data substitution
    let script = templates[channel]?.[tone]?.[campaignType] || templates.email.professional.renewal;
    
    // Replace placeholders with actual customer data
    script = script
      .replace(/\[CustomerName\]/g, customerData.customerName || '[Customer Name]')
      .replace(/\[CompanyName\]/g, customerData.companyName || customerData.customerName || '[Company Name]')
      .replace(/\[Product\]/g, customerData.productType || '[Product]')
      .replace(/\[RenewalDate\]/g, customerData.renewalDate || '[Renewal Date]')
      .replace(/\[Tier\]/g, customerData.tier || '[Tier]')
      .replace(/\[CLVScore\]/g, Math.round(customerData.clvScore || 0))
      .replace(/\[EngagementScore\]/g, customerData.engagementScore || '[Engagement Score]')
      .replace(/\[ProductType\]/g, customerData.productType || '[Product Type]')
      .replace(/\[CurrentProduct\]/g, customerData.productType || '[Current Product]')
      .replace(/\[AgentName\]/g, 'Emma Thompson')
      .replace(/\[Title\]/g, 'Senior Account Manager')
      .replace(/\[Company\]/g, 'CLV Maximization Solutions');

    return {
      script,
      metadata: {
        generated: new Date().toISOString(),
        campaignType,
        channel,
        tone,
        customerTier: customerData.tier,
        estimatedPerformance: this.estimatePerformance(customerData, campaignType, channel)
      }
    };
  }

  estimatePerformance(customerData, campaignType, channel) {
    const baseRates = {
      email: { open: 0.22, click: 0.035, conversion: 0.008 },
      phone: { connect: 0.15, engagement: 0.45, conversion: 0.12 },
      sms: { open: 0.98, click: 0.045, conversion: 0.006 },
      push: { open: 0.45, click: 0.025, conversion: 0.004 }
    };

    const tierMultipliers = {
      enterprise: 1.4,
      premium: 1.2,
      standard: 1.0,
      basic: 0.8
    };

    const engagementMultiplier = (customerData.engagementScore || 50) / 100;
    const tierMultiplier = tierMultipliers[customerData.tier] || 1.0;
    const base = baseRates[channel] || baseRates.email;

    return {
      openRate: Math.round((base.open * tierMultiplier * engagementMultiplier) * 100),
      clickRate: Math.round((base.click * tierMultiplier * engagementMultiplier) * 100),
      conversionRate: Math.round((base.conversion * tierMultiplier * engagementMultiplier) * 100)
    };
  }

  async getRecommendedActions(customerData) {
    const actions = [];
    
    // Churn mitigation recommendations
    if (customerData.churnRiskScore >= 70) {
      actions.push({
        type: 'churn_mitigation',
        priority: 'critical',
        action: 'Executive Escalation',
        description: 'Immediate C-level outreach with retention specialist',
        timeline: 'Within 24 hours',
        expectedImpact: 'High'
      });
    } else if (customerData.churnRiskScore >= 40) {
      actions.push({
        type: 'churn_mitigation',
        priority: 'high',
        action: 'Proactive Check-in',
        description: 'Personalized outreach to address potential concerns',
        timeline: 'Within 3 days',
        expectedImpact: 'Medium'
      });
    }

    // Upsell recommendations
    if (customerData.tier === 'enterprise' && customerData.engagementScore >= 70) {
      actions.push({
        type: 'upsell',
        priority: 'medium',
        action: 'Premium Feature Upgrade',
        description: 'Advanced analytics module with 85% affinity score',
        timeline: 'Next renewal discussion',
        expectedImpact: 'High'
      });
    }

    // Engagement actions
    if (customerData.engagementScore < 50) {
      actions.push({
        type: 'engagement',
        priority: 'medium',
        action: 'Onboarding Enhancement',
        description: 'Additional training and success resources',
        timeline: 'Within 1 week',
        expectedImpact: 'Medium'
      });
    }

    return actions;
  }

  async getOptimalChannels(customerData) {
    // Simulate channel preference analysis
    const channels = [
      {
        name: 'email',
        label: 'Email',
        effectiveness: 85,
        preferenceScore: 90,
        reason: 'High open rates for this tier',
        bestTime: '9:00 AM - 11:00 AM'
      },
      {
        name: 'phone',
        label: 'Phone Call',
        effectiveness: 72,
        preferenceScore: 65,
        reason: 'Direct engagement opportunity',
        bestTime: '2:00 PM - 4:00 PM'
      },
      {
        name: 'advisor',
        label: 'Account Advisor',
        effectiveness: 95,
        preferenceScore: 85,
        reason: 'Established relationship with tier',
        bestTime: 'Flexible scheduling'
      }
    ];

    // Sort by combined effectiveness and preference
    return channels.sort((a, b) => 
      (b.effectiveness * 0.7 + b.preferenceScore * 0.3) - 
      (a.effectiveness * 0.7 + a.preferenceScore * 0.3)
    );
  }

  async getUpsellSuggestions(customerData) {
    const suggestions = [
      {
        product: 'Advanced Analytics Module',
        affinityScore: 85,
        conversionLikelihood: 70,
        estimatedValue: 15000,
        reasoning: 'Heavy usage of reporting features indicates analytics need',
        timeframe: '30 days'
      },
      {
        product: 'Premium Support Package',
        affinityScore: 80,
        conversionLikelihood: 75,
        estimatedValue: 8000,
        reasoning: 'Multiple support tickets suggest need for priority assistance',
        timeframe: '14 days'
      },
      {
        product: 'API Integration Suite',
        affinityScore: 65,
        conversionLikelihood: 45,
        estimatedValue: 25000,
        reasoning: 'Enterprise tier commonly adopts integration capabilities',
        timeframe: '60 days'
      }
    ];

    // Filter and sort by customer tier and engagement
    return suggestions
      .filter(s => {
        if (customerData.tier === 'enterprise') return true;
        if (customerData.tier === 'premium') return s.estimatedValue <= 20000;
        return s.estimatedValue <= 10000;
      })
      .sort((a, b) => (b.affinityScore * b.conversionLikelihood) - (a.affinityScore * a.conversionLikelihood))
      .slice(0, 3);
  }
}