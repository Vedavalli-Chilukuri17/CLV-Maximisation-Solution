import '@servicenow/sdk/global'
import { Table, StringColumn, IntegerColumn, ReferenceColumn, DecimalColumn, DateTimeColumn } from '@servicenow/sdk/core'

export const x_hete_clv_maximis_customer_segment = Table({
    name: 'x_hete_clv_maximis_customer_segment',
    label: 'Customer Segment',
    schema: {
        customer_sys_user: ReferenceColumn({
            label: 'Customer User',
            referenceTable: 'sys_user'
        }),
        customer_contact: ReferenceColumn({
            label: 'Customer Contact',
            referenceTable: 'customer_contact'
        }),
        tier: StringColumn({
            label: 'Customer Tier',
            choices: {
                platinum: { label: 'Platinum', sequence: 0 },
                gold: { label: 'Gold', sequence: 1 },
                silver: { label: 'Silver', sequence: 2 },
                bronze: { label: 'Bronze', sequence: 3 }
            },
            dropdown: 'dropdown_with_none'
        }),
        clv_score: DecimalColumn({
            label: 'Customer Lifetime Value Score'
        }),
        risk_score: IntegerColumn({
            label: 'Churn Risk Score',
            min: 0,
            max: 100
        }),
        engagement_level: StringColumn({
            label: 'Engagement Level',
            choices: {
                high: { label: 'High', sequence: 0 },
                medium: { label: 'Medium', sequence: 1 },
                low: { label: 'Low', sequence: 2 },
                inactive: { label: 'Inactive', sequence: 3 }
            },
            dropdown: 'dropdown_with_none'
        }),
        preferred_channel: StringColumn({
            label: 'Preferred Channel',
            choices: {
                email: { label: 'Email', sequence: 0 },
                phone: { label: 'Phone', sequence: 1 },
                app: { label: 'Mobile App', sequence: 2 },
                advisor: { label: 'Account Advisor', sequence: 3 }
            },
            dropdown: 'dropdown_with_none'
        }),
        product_propensity: StringColumn({
            label: 'Product Propensity',
            maxLength: 500
        }),
        last_interaction: DateTimeColumn({
            label: 'Last Interaction Date'
        }),
        segment_score: DecimalColumn({
            label: 'Segment Score'
        }),
        renewal_likelihood: IntegerColumn({
            label: 'Renewal Likelihood (%)',
            min: 0,
            max: 100
        }),
        upsell_propensity: IntegerColumn({
            label: 'Upsell Propensity (%)',
            min: 0,
            max: 100
        })
    },
    actions: ['create', 'read', 'update', 'delete'],
    allow_web_service_access: true,
    accessible_from: 'public',
    extensible: false
})