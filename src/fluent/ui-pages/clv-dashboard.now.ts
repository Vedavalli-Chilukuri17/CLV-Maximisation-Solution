import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import renewalWorkspaceHtml from '../../client/clv-renewal-workspace.html'

export const clvRenewalWorkspaceMain = UiPage({
  $id: Now.ID['clv-renewal-workspace-main'],
  endpoint: 'x_hete_clv_maximis_renewal_workspace_main.do',
  html: renewalWorkspaceHtml,
  direct: true,
  description: 'Comprehensive Renewal Management Workspace with AI-powered campaign scripts, churn mitigation, and predictive analytics',
  category: 'general'
})