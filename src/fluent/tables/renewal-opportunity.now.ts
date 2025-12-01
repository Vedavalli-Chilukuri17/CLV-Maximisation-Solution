import '@servicenow/sdk/global'
import { Table, StringColumn, DateColumn, DecimalColumn, IntegerColumn, DateTimeColumn } from '@servicenow/sdk/core'

export const x_hete_clv_maximis_renewal_opportunity = Table({
    name: 'x_hete_clv_maximis_renewal_opportunity',
    label: 'Renewal Opportunity',
    schema: {
        customer_name: StringColumn({
            label: 'Customer Name',
            maxLength: 100,
            mandatory: true
        }),
        renewal_date: DateColumn({
            label: 'Renewal Date',
            mandatory: true
        }),
        current_value: DecimalColumn({
            label: 'Current Contract Value',
            maxLength: 12
        }),
        predicted_value: DecimalColumn({
            label: 'Predicted Renewal Value',
            maxLength: 12
        }),
        clv_score: DecimalColumn({
            label: 'Customer Lifetime Value Score',
            maxLength: 8
        }),
        churn_risk_score: IntegerColumn({
            label: 'Churn Risk Score (0-100)',
            min: 0,
            max: 100
        }),
        engagement_score: IntegerColumn({
            label: 'Engagement Score (0-100)',
            min: 0,
            max: 100
        }),
        tier: StringColumn({
            label: 'Customer Tier',
            choices: {
                enterprise: { label: 'Enterprise', sequence: 0 },
                premium: { label: 'Premium', sequence: 1 },
                standard: { label: 'Standard', sequence: 2 },
                basic: { label: 'Basic', sequence: 3 }
            },
            dropdown: 'dropdown_with_none'
        }),
        renewal_probability: IntegerColumn({
            label: 'Renewal Probability (%)',
            min: 0,
            max: 100
        }),
        days_to_renewal: IntegerColumn({
            label: 'Days to Renewal',
            read_only: true
        }),
        priority_score: DecimalColumn({
            label: 'Priority Score',
            maxLength: 8,
            read_only: true
        }),
        status: StringColumn({
            label: 'Renewal Status',
            choices: {
                identified: { label: 'Identified', sequence: 0 },
                contacted: { label: 'Contacted', sequence: 1 },
                negotiating: { label: 'Negotiating', sequence: 2 },
                renewed: { label: 'Renewed', sequence: 3 },
                churned: { label: 'Churned', sequence: 4 }
            },
            default: 'identified',
            dropdown: 'dropdown_with_none'
        }),
        product_type: StringColumn({
            label: 'Product Type',
            choices: {
                software_license: { label: 'Software License', sequence: 0 },
                subscription: { label: 'Subscription', sequence: 1 },
                support_contract: { label: 'Support Contract', sequence: 2 },
                professional_services: { label: 'Professional Services', sequence: 3 }
            },
            dropdown: 'dropdown_with_none'
        }),
        region: StringColumn({
            label: 'Region',
            choices: {
                north_america: { label: 'North America', sequence: 0 },
                europe: { label: 'Europe', sequence: 1 },
                asia_pacific: { label: 'Asia Pacific', sequence: 2 },
                latin_america: { label: 'Latin America', sequence: 3 }
            },
            dropdown: 'dropdown_with_none'
        }),
        next_action: StringColumn({
            label: 'Next Action',
            maxLength: 255
        }),
        notes: StringColumn({
            label: 'Notes',
            maxLength: 1000
        })
    },
    actions: ['create', 'read', 'update', 'delete'],
    allow_web_service_access: true,
    accessible_from: 'public',
    extensible: false
})