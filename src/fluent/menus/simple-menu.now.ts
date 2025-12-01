import '@servicenow/sdk/global'
import { ApplicationMenu } from '@servicenow/sdk/core'

// Very basic application menu test
export const testMenu = ApplicationMenu({
    $id: Now.ID['test-menu'],
    title: 'CLV Test',
    active: true,
    order: 100,
})