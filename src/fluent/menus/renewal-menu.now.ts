import '@servicenow/sdk/global'
import { ApplicationMenu, Record } from '@servicenow/sdk/core'

// Create the Renewal Management application menu
export const renewalManagementMenu = ApplicationMenu({
    $id: Now.ID['renewal-management-menu'],
    title: 'Renewal Management',
    hint: 'Predictive renewal tracking and campaign management',
    description: 'Comprehensive renewal management workspace for tracking opportunities, managing campaigns, and reducing churn',
    active: true,
    order: 100,
})

// Main Renewal Workspace
export const renewalWorkspaceModule = Record({
    $id: Now.ID['renewal-workspace-module'],
    table: 'sys_app_module',
    data: {
        title: 'Renewal Workspace',
        application: renewalManagementMenu.$id,
        link_type: 'DIRECT',
        query: 'x_hete_clv_maximis_renewal_workspace.do',
        hint: 'Comprehensive renewal management dashboard',
        description: 'Main workspace for renewal tracking and campaign management',
        active: true,
        order: 100,
    },
})

// Renewal Data Section
export const renewalDataSeparator = Record({
    $id: Now.ID['renewal-data-separator'],
    table: 'sys_app_module',
    data: {
        title: 'Renewal Data',
        application: renewalManagementMenu.$id,
        link_type: 'SEPARATOR',
        hint: 'Access renewal data and records',
        description: 'Renewal opportunities and related data',
        active: true,
        order: 200,
    },
})

// Renewal Opportunities List
export const renewalOpportunitiesModule = Record({
    $id: Now.ID['renewal-opportunities-module'],
    table: 'sys_app_module',
    data: {
        title: 'Renewal Opportunities',
        application: renewalManagementMenu.$id,
        link_type: 'LIST',
        name: 'x_hete_clv_maximis_renewal_opportunity',
        hint: 'Manage renewal opportunities',
        description: 'List and manage all renewal opportunities',
        active: true,
        order: 210,
    },
})

// Customer Segments
export const customerSegmentsModule = Record({
    $id: Now.ID['customer-segments-module'],
    table: 'sys_app_module',
    data: {
        title: 'Customer Segments',
        application: renewalManagementMenu.$id,
        link_type: 'LIST',
        name: 'x_hete_clv_maximis_customer_segment',
        hint: 'View customer segmentation data',
        description: 'Customer tier and segmentation information',
        active: true,
        order: 220,
    },
})

// Campaign Management Section
export const campaignManagementSeparator = Record({
    $id: Now.ID['campaign-management-separator'],
    table: 'sys_app_module',
    data: {
        title: 'Campaign Management',
        application: renewalManagementMenu.$id,
        link_type: 'SEPARATOR',
        hint: 'Manage renewal campaigns',
        description: 'Campaign scripts and outreach management',
        active: true,
        order: 300,
    },
})

// Renewal Campaigns
export const renewalCampaignsModule = Record({
    $id: Now.ID['renewal-campaigns-module'],
    table: 'sys_app_module',
    data: {
        title: 'Renewal Campaigns',
        application: renewalManagementMenu.$id,
        link_type: 'LIST',
        name: 'x_hete_clv_maximis_renewal_campaign',
        hint: 'Manage renewal campaigns and scripts',
        description: 'Campaign management and script generation',
        active: true,
        order: 310,
    },
})

// Churn Mitigation Actions
export const churnMitigationModule = Record({
    $id: Now.ID['churn-mitigation-module'],
    table: 'sys_app_module',
    data: {
        title: 'Churn Mitigation',
        application: renewalManagementMenu.$id,
        link_type: 'LIST',
        name: 'x_hete_clv_maximis_churn_mitigation',
        hint: 'Track churn mitigation actions',
        description: 'Churn prevention and mitigation strategies',
        active: true,
        order: 320,
    },
})