import '@servicenow/sdk/global'
import { Table, StringColumn, IntegerColumn, ReferenceColumn, DateTimeColumn } from '@servicenow/sdk/core'

export const x_hete_clv_maximis_churn_mitigation = Table({
    name: 'x_hete_clv_maximis_churn_mitigation',
    label: 'Churn Mitigation Action',
    schema: {
        renewal_opportunity: ReferenceColumn({
            label: 'Renewal Opportunity',
            referenceTable: 'x_hete_clv_maximis_renewal_opportunity',
            mandatory: true
        }),
        action_type: StringColumn({
            label: 'Action Type',
            choices: {
                incentive_offer: { label: 'Incentive Offer', sequence: 0 },
                personalized_outreach: { label: 'Personalized Outreach', sequence: 1 },
                product_demo: { label: 'Product Demo', sequence: 2 },
                executive_engagement: { label: 'Executive Engagement', sequence: 3 },
                training_workshop: { label: 'Training Workshop', sequence: 4 },
                loyalty_program: { label: 'Loyalty Program Enrollment', sequence: 5 }
            },
            dropdown: 'dropdown_with_none'
        }),
        priority_level: StringColumn({
            label: 'Priority Level',
            choices: {
                critical: { label: 'Critical', sequence: 0 },
                high: { label: 'High', sequence: 1 },
                medium: { label: 'Medium', sequence: 2 },
                low: { label: 'Low', sequence: 3 }
            },
            dropdown: 'dropdown_with_none'
        }),
        trigger_score: IntegerColumn({
            label: 'Churn Risk Trigger Score',
            min: 0,
            max: 100
        }),
        recommended_action: StringColumn({
            label: 'Recommended Action',
            maxLength: 500
        }),
        expected_impact: StringColumn({
            label: 'Expected Impact',
            choices: {
                high_impact: { label: 'High Impact', sequence: 0 },
                medium_impact: { label: 'Medium Impact', sequence: 1 },
                low_impact: { label: 'Low Impact', sequence: 2 }
            },
            dropdown: 'dropdown_with_none'
        }),
        estimated_cost: IntegerColumn({
            label: 'Estimated Cost ($)',
            min: 0
        }),
        success_probability: IntegerColumn({
            label: 'Success Probability (%)',
            min: 0,
            max: 100
        }),
        assigned_to: ReferenceColumn({
            label: 'Assigned To',
            referenceTable: 'sys_user'
        }),
        due_date: DateTimeColumn({
            label: 'Due Date'
        }),
        completed_date: DateTimeColumn({
            label: 'Completed Date'
        }),
        status: StringColumn({
            label: 'Status',
            choices: {
                recommended: { label: 'Recommended', sequence: 0 },
                approved: { label: 'Approved', sequence: 1 },
                in_progress: { label: 'In Progress', sequence: 2 },
                completed: { label: 'Completed', sequence: 3 },
                cancelled: { label: 'Cancelled', sequence: 4 }
            },
            default: 'recommended',
            dropdown: 'dropdown_with_none'
        }),
        outcome_notes: StringColumn({
            label: 'Outcome Notes',
            maxLength: 1000
        })
    },
    actions: ['create', 'read', 'update', 'delete'],
    allow_web_service_access: true,
    accessible_from: 'public',
    extensible: false
})