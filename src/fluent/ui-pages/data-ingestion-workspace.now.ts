import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import dataIngestionHtml from '../../client/data-ingestion.html'

export const dataIngestionWorkspaceMain = UiPage({
  $id: Now.ID['data-ingestion-workspace-main'],
  endpoint: 'x_hete_clv_maximis_data_ingestion.do',
  html: dataIngestionHtml,
  direct: true,
  description: 'Comprehensive Data Ingestion & Management workspace for uploading, validating, and monitoring customer data from multiple sources',
  category: 'general'
})