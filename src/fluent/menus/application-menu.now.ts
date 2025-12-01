import '@servicenow/sdk/global'
import { ApplicationMenu, Record } from '@servicenow/sdk/core'

// Simple working menu
export const clvMenu = ApplicationMenu({
    $id: Now.ID['clv-menu'],
    title: 'CLV Maximisation',
    active: true,
    order: 100,
})

// Dashboard module
export const dashboardModule = Record({
    $id: Now.ID['dashboard-module'],
    table: 'sys_app_module',
    data: {
        title: 'Dashboard',
        application: clvMenu.$id,
        link_type: 'DIRECT',
        query: 'x_hete_clv_maxijrt_dashboard.do',
        active: true,
        order: 100,
    },
})

// Customer Intelligence section
export const intelligenceSection = Record({
    $id: Now.ID['intelligence-section'],
    table: 'sys_app_module',
    data: {
        title: 'Customer Intelligence',
        application: clvMenu.$id,
        link_type: 'SEPARATOR',
        active: true,
        order: 200,
    },
})

export const intelligenceDashboard = Record({
    $id: Now.ID['intelligence-dashboard'],
    table: 'sys_app_module',
    data: {
        title: 'Customer Intelligence Dashboard',
        application: clvMenu.$id,
        link_type: 'DIRECT',
        query: 'x_hete_clv_maximis_customer_intelligence.do',
        active: true,
        order: 210,
    },
})

export const customerProfiles = Record({
    $id: Now.ID['customer-profiles'],
    table: 'sys_app_module',
    data: {
        title: 'Customer Profiles',
        application: clvMenu.$id,
        link_type: 'LIST',
        name: 'x_hete_clv_maximis_customer_intelligence',
        active: true,
        order: 220,
    },
})