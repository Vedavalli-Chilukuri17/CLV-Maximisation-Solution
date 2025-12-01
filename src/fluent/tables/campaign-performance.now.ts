import '@servicenow/sdk/global'
import { Table, StringColumn, DateTimeColumn, ReferenceColumn, IntegerColumn, DecimalColumn } from '@servicenow/sdk/core'

export const x_hete_clv_maximis_campaign_performance = Table({
    name: 'x_hete_clv_maximis_campaign_performance',
    label: 'Campaign Performance',
    schema: {
        campaign: ReferenceColumn({
            label: 'Campaign',
            referenceTable: 'x_hete_clv_maximis_renewal_campaign',
            mandatory: true
        }),
        customer_sys_user: ReferenceColumn({
            label: 'Customer User',
            referenceTable: 'sys_user'
        }),
        customer_sys_customer: ReferenceColumn({
            label: 'Customer Record',
            referenceTable: 'customer_account'
        }),
        sent_timestamp: DateTimeColumn({
            label: 'Sent At'
        }),
        opened_timestamp: DateTimeColumn({
            label: 'Opened At'
        }),
        clicked_timestamp: DateTimeColumn({
            label: 'Clicked At'
        }),
        responded_timestamp: DateTimeColumn({
            label: 'Responded At'
        }),
        converted_timestamp: DateTimeColumn({
            label: 'Converted At'
        }),
        channel_used: StringColumn({
            label: 'Channel Used',
            choices: {
                email: { label: 'Email', sequence: 0 },
                sms: { label: 'SMS', sequence: 1 },
                push: { label: 'Push Notification', sequence: 2 },
                in_app: { label: 'In-App Message', sequence: 3 },
                phone: { label: 'Phone Call', sequence: 4 }
            },
            dropdown: 'dropdown_with_none'
        }),
        engagement_score: IntegerColumn({
            label: 'Engagement Score',
            min: 0,
            max: 100
        }),
        conversion_value: DecimalColumn({
            label: 'Conversion Value ($)'
        }),
        response_sentiment: StringColumn({
            label: 'Response Sentiment',
            choices: {
                positive: { label: 'Positive', sequence: 0 },
                neutral: { label: 'Neutral', sequence: 1 },
                negative: { label: 'Negative', sequence: 2 }
            },
            dropdown: 'dropdown_with_none'
        }),
        feedback_notes: StringColumn({
            label: 'Customer Feedback',
            maxLength: 1000
        })
    },
    actions: ['create', 'read', 'update', 'delete'],
    allow_web_service_access: true,
    accessible_from: 'public',
    extensible: false
})