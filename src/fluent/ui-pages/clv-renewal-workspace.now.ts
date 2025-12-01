import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import renewalWorkspacePage from '../../client/clv-renewal-workspace.html'

export const clvRenewalWorkspace = UiPage({
    $id: Now.ID['clv-renewal-workspace'],
    endpoint: 'x_hete_clv_maximis_clv_renewal_workspace.do',
    html: renewalWorkspacePage,
    direct: true
})