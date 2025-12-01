import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'

export const clvUnifiedDashboard = UiPage({
    $id: Now.ID['clv-unified-dashboard'],
    endpoint: 'x_hete_clv_maxijrt_dashboard.do',
    description: 'Unified CLV Dashboard',
    category: 'general',
    html: `<html><head><title>CLV Dashboard</title><style>
body { font-family: Arial, sans-serif; margin: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; }
.container { max-width: 1200px; margin: 0 auto; }
.header { background: rgba(255,255,255,0.95); padding: 25px; border-radius: 15px; margin-bottom: 20px; }
.nav-tabs { display: flex; background: rgba(255,255,255,0.9); border-radius: 12px; padding: 5px; margin-bottom: 20px; }
.nav-tab { flex: 1; padding: 15px; background: transparent; border: none; cursor: pointer; border-radius: 8px; }
.nav-tab.active { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
.content { background: rgba(255,255,255,0.95); padding: 30px; border-radius: 15px; min-height: 500px; }
.tab-content { display: none; }
.tab-content.active { display: block; }
.metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin: 20px 0; }
.metric-card { background: #f8f9fa; padding: 20px; border-radius: 10px; text-align: center; }
.metric-value { font-size: 2em; font-weight: bold; color: #667eea; }
.action-btn { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 20px; border-radius: 8px; text-decoration: none; display: inline-block; margin: 5px; }
.action-btn:hover { text-decoration: none; color: white; }
</style></head><body>
<div class="container">
<div class="header"><h1>🎯 CLV Maximisation Platform</h1><p>Customer Lifetime Value Analytics & Intelligence Dashboard</p></div>
<div class="nav-tabs">
<button class="nav-tab active" onclick="showTab('dashboard')">📊 Main Dashboard</button>
<button class="nav-tab" onclick="showTab('intelligence')">🧠 Customer Intelligence</button>
<button class="nav-tab" onclick="showTab('profiles')">👥 Customer Profiles</button>
</div>
<div class="content">
<div id="dashboard" class="tab-content active">
<h2>🎯 CLV Maximisation Dashboard</h2>
<div class="metrics-grid">
<div class="metric-card"><div class="metric-value">1,247</div><p>Total Customers</p></div>
<div class="metric-card"><div class="metric-value">$127K</div><p>Average CLV</p></div>
<div class="metric-card"><div class="metric-value">23</div><p>High Risk Customers</p></div>
</div>
<a href="/x_hete_clv_maximis_customer_intelligence_list.do" class="action-btn">📋 View All Records</a>
<a href="#" class="action-btn" onclick="showTab('intelligence')">🧠 Intelligence Dashboard</a>
<a href="#" class="action-btn" onclick="showTab('profiles')">👥 Customer Profiles</a>
</div>
<div id="intelligence" class="tab-content">
<h2>🧠 Customer Intelligence Analytics</h2>
<p>Advanced customer analytics and insights based on FSO consumer data integration.</p>
<a href="/x_hete_clv_maximis_customer_intelligence_list.do" class="action-btn">📊 View Analytics</a>
<a href="/x_hete_clv_maximis_customer_intelligence.do?sysparm_query=risk_segment=ultra_high_risk" class="action-btn">🚨 High Risk Customers</a>
</div>
<div id="profiles" class="tab-content">
<h2>👥 Customer Profiles</h2>
<p>Manage and analyze individual customer intelligence profiles.</p>
<a href="/x_hete_clv_maximis_customer_intelligence_list.do" class="action-btn">📋 All Profiles</a>
<a href="/x_hete_clv_maximis_customer_intelligence.do?sys_id=-1" class="action-btn">➕ New Profile</a>
<a href="/csm_consumer_list.do" class="action-btn">👤 FSO Consumers</a>
</div>
</div></div>
<script>
function showTab(tabName) {
document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
document.getElementById(tabName).classList.add('active');
event.target.classList.add('active');
}
</script></body></html>`,
    direct: true
})