import '@servicenow/sdk/global'
import { Table, StringColumn, DateColumn, DateTimeColumn, ReferenceColumn, IntegerColumn } from '@servicenow/sdk/core'

export const x_hete_clv_maximis_renewal_campaign = Table({
    name: 'x_hete_clv_maximis_renewal_campaign',
    label: 'Renewal Campaign',
    schema: {
        renewal_opportunity: ReferenceColumn({
            label: 'Renewal Opportunity',
            referenceTable: 'x_hete_clv_maximis_renewal_opportunity',
            mandatory: true
        }),
        campaign_type: StringColumn({
            label: 'Campaign Type',
            choices: {
                early_renewal: { label: 'Early Renewal Incentive', sequence: 0 },
                loyalty_reward: { label: 'Loyalty Reward', sequence: 1 },
                upsell_cross_sell: { label: 'Upsell/Cross-sell', sequence: 2 },
                retention_offer: { label: 'Retention Offer', sequence: 3 },
                win_back: { label: 'Win-back Campaign', sequence: 4 }
            },
            dropdown: 'dropdown_with_none'
        }),
        channel: StringColumn({
            label: 'Communication Channel',
            choices: {
                email: { label: 'Email', sequence: 0 },
                phone: { label: 'Phone Call', sequence: 1 },
                app: { label: 'In-App Notification', sequence: 2 },
                advisor: { label: 'Account Advisor', sequence: 3 }
            },
            dropdown: 'dropdown_with_none'
        }),
        script_content: StringColumn({
            label: 'Campaign Script',
            maxLength: 2000
        }),
        subject_line: StringColumn({
            label: 'Subject Line / Title',
            maxLength: 200
        }),
        personalization_tokens: StringColumn({
            label: 'Personalization Tokens',
            maxLength: 500
        }),
        scheduled_date: DateTimeColumn({
            label: 'Scheduled Send Date'
        }),
        sent_date: DateTimeColumn({
            label: 'Actual Send Date'
        }),
        response_rate: IntegerColumn({
            label: 'Response Rate (%)',
            min: 0,
            max: 100
        }),
        conversion_rate: IntegerColumn({
            label: 'Conversion Rate (%)',
            min: 0,
            max: 100
        }),
        status: StringColumn({
            label: 'Campaign Status',
            choices: {
                draft: { label: 'Draft', sequence: 0 },
                scheduled: { label: 'Scheduled', sequence: 1 },
                sent: { label: 'Sent', sequence: 2 },
                responded: { label: 'Responded', sequence: 3 },
                converted: { label: 'Converted', sequence: 4 }
            },
            default: 'draft',
            dropdown: 'dropdown_with_none'
        }),
        created_by: ReferenceColumn({
            label: 'Created By',
            referenceTable: 'sys_user'
        })
    },
    actions: ['create', 'read', 'update', 'delete'],
    allow_web_service_access: true,
    accessible_from: 'public',
    extensible: false
})