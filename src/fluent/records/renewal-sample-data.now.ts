import '@servicenow/sdk/global'
import { Record } from '@servicenow/sdk/core'

// Sample Renewal Opportunities
export const renewalOpp1 = Record({
    $id: Now.ID['renewal-opp-1'],
    table: 'x_hete_clv_maximis_renewal_opportunity',
    data: {
        customer_name: 'Enterprise Corp Solutions',
        renewal_date: '2024-02-15',
        current_value: '125000',
        predicted_value: '140000',
        clv_score: '85000',
        churn_risk_score: 78,
        engagement_score: 45,
        tier: 'enterprise',
        renewal_probability: 65,
        days_to_renewal: 30,
        status: 'identified',
        product_type: 'software_license',
        region: 'north_america',
        next_action: 'Executive engagement required',
        notes: 'High-value enterprise customer showing declining engagement metrics'
    }
})

export const renewalOpp2 = Record({
    $id: Now.ID['renewal-opp-2'],
    table: 'x_hete_clv_maximis_renewal_opportunity',
    data: {
        customer_name: 'Tech Innovations Ltd',
        renewal_date: '2024-02-28',
        current_value: '75000',
        predicted_value: '82000',
        clv_score: '65000',
        churn_risk_score: 65,
        engagement_score: 60,
        tier: 'premium',
        renewal_probability: 72,
        days_to_renewal: 45,
        status: 'contacted',
        product_type: 'subscription',
        region: 'europe',
        next_action: 'Schedule product demo',
        notes: 'Positive response to initial outreach'
    }
})

export const renewalOpp3 = Record({
    $id: Now.ID['renewal-opp-3'],
    table: 'x_hete_clv_maximis_renewal_opportunity',
    data: {
        customer_name: 'Global Manufacturing Inc',
        renewal_date: '2024-03-10',
        current_value: '200000',
        predicted_value: '235000',
        clv_score: '150000',
        churn_risk_score: 35,
        engagement_score: 85,
        tier: 'enterprise',
        renewal_probability: 90,
        days_to_renewal: 60,
        status: 'negotiating',
        product_type: 'software_license',
        region: 'north_america',
        next_action: 'Finalize contract terms',
        notes: 'Strong engagement, looking to expand usage'
    }
})

export const renewalOpp4 = Record({
    $id: Now.ID['renewal-opp-4'],
    table: 'x_hete_clv_maximis_renewal_opportunity',
    data: {
        customer_name: 'StartupTech Solutions',
        renewal_date: '2024-01-30',
        current_value: '35000',
        predicted_value: '28000',
        clv_score: '25000',
        churn_risk_score: 85,
        engagement_score: 25,
        tier: 'standard',
        renewal_probability: 35,
        days_to_renewal: 15,
        status: 'identified',
        product_type: 'subscription',
        region: 'north_america',
        next_action: 'Urgent retention campaign needed',
        notes: 'Budget constraints, considering alternatives'
    }
})

export const renewalOpp5 = Record({
    $id: Now.ID['renewal-opp-5'],
    table: 'x_hete_clv_maximis_renewal_opportunity',
    data: {
        customer_name: 'Asia Pacific Corp',
        renewal_date: '2024-03-20',
        current_value: '95000',
        predicted_value: '105000',
        clv_score: '78000',
        churn_risk_score: 42,
        engagement_score: 70,
        tier: 'premium',
        renewal_probability: 78,
        days_to_renewal: 75,
        status: 'contacted',
        product_type: 'support_contract',
        region: 'asia_pacific',
        next_action: 'Present upsell opportunities',
        notes: 'Interested in additional modules'
    }
})

// Sample Customer Segments
export const customerSeg1 = Record({
    $id: Now.ID['customer-seg-1'],
    table: 'x_hete_clv_maximis_customer_segment',
    data: {
        tier: 'platinum',
        clv_score: '125000',
        risk_score: 25,
        engagement_level: 'high',
        preferred_channel: 'advisor',
        product_propensity: 'Analytics Suite: 85%, Premium Support: 78%, Mobile Access: 65%',
        last_interaction: '2024-01-10 14:30:00',
        segment_score: '92.5',
        renewal_likelihood: 88,
        upsell_propensity: 75
    }
})

export const customerSeg2 = Record({
    $id: Now.ID['customer-seg-2'],
    table: 'x_hete_clv_maximis_customer_segment',
    data: {
        tier: 'gold',
        clv_score: '85000',
        risk_score: 45,
        engagement_level: 'medium',
        preferred_channel: 'email',
        product_propensity: 'Basic Analytics: 72%, Standard Support: 68%, Integration Pack: 55%',
        last_interaction: '2024-01-05 09:15:00',
        segment_score: '78.2',
        renewal_likelihood: 72,
        upsell_propensity: 60
    }
})

export const customerSeg3 = Record({
    $id: Now.ID['customer-seg-3'],
    table: 'x_hete_clv_maximis_customer_segment',
    data: {
        tier: 'silver',
        clv_score: '45000',
        risk_score: 65,
        engagement_level: 'low',
        preferred_channel: 'phone',
        product_propensity: 'Basic Support: 45%, Training: 38%, Documentation: 42%',
        last_interaction: '2023-12-20 16:45:00',
        segment_score: '55.8',
        renewal_likelihood: 55,
        upsell_propensity: 35
    }
})

// Sample Churn Mitigation Actions
export const churnAction1 = Record({
    $id: Now.ID['churn-action-1'],
    table: 'x_hete_clv_maximis_churn_mitigation',
    data: {
        renewal_opportunity: Now.ID['renewal-opp-1'],
        action_type: 'executive_engagement',
        priority_level: 'critical',
        trigger_score: 78,
        recommended_action: 'Immediate C-level outreach with dedicated account executive. Schedule strategic business review within 48 hours.',
        expected_impact: 'high_impact',
        estimated_cost: 5000,
        success_probability: 85,
        due_date: '2024-01-25 17:00:00',
        status: 'approved'
    }
})

export const churnAction2 = Record({
    $id: Now.ID['churn-action-2'],
    table: 'x_hete_clv_maximis_churn_mitigation',
    data: {
        renewal_opportunity: Now.ID['renewal-opp-2'],
        action_type: 'personalized_outreach',
        priority_level: 'high',
        trigger_score: 65,
        recommended_action: 'Personalized retention email campaign with 15% early renewal discount. Follow up with dedicated success manager.',
        expected_impact: 'medium_impact',
        estimated_cost: 2500,
        success_probability: 72,
        due_date: '2024-01-28 12:00:00',
        status: 'in_progress'
    }
})

export const churnAction3 = Record({
    $id: Now.ID['churn-action-3'],
    table: 'x_hete_clv_maximis_churn_mitigation',
    data: {
        renewal_opportunity: Now.ID['renewal-opp-4'],
        action_type: 'incentive_offer',
        priority_level: 'critical',
        trigger_score: 85,
        recommended_action: 'Emergency retention offer: 25% discount with flexible payment terms. Expedite executive review.',
        expected_impact: 'high_impact',
        estimated_cost: 8750,
        success_probability: 60,
        due_date: '2024-01-22 09:00:00',
        status: 'recommended'
    }
})

// Sample Renewal Campaigns
export const renewalCampaign1 = Record({
    $id: Now.ID['renewal-campaign-1'],
    table: 'x_hete_clv_maximis_renewal_campaign',
    data: {
        renewal_opportunity: Now.ID['renewal-opp-1'],
        campaign_type: 'retention_offer',
        channel: 'advisor',
        script_content: 'Dear [Customer Name], As your dedicated account advisor, I wanted to personally reach out regarding your upcoming renewal...',
        subject_line: 'Your Partnership Success - Renewal Discussion',
        personalization_tokens: '[Customer Name], [Contract Value], [Success Metrics], [Account Advisor]',
        scheduled_date: '2024-01-25 10:00:00',
        status: 'scheduled'
    }
})

export const renewalCampaign2 = Record({
    $id: Now.ID['renewal-campaign-2'],
    table: 'x_hete_clv_maximis_renewal_campaign',
    data: {
        renewal_opportunity: Now.ID['renewal-opp-2'],
        campaign_type: 'upsell_cross_sell',
        channel: 'email',
        script_content: 'Hi [Customer Name], Based on your current usage patterns, we have identified some exciting opportunities to enhance your capabilities...',
        subject_line: 'Unlock New Capabilities - Exclusive Upgrade Offer',
        personalization_tokens: '[Customer Name], [Current Products], [Usage Stats], [Recommended Products]',
        scheduled_date: '2024-01-26 14:00:00',
        sent_date: '2024-01-26 14:05:00',
        response_rate: 68,
        conversion_rate: 25,
        status: 'responded'
    }
})