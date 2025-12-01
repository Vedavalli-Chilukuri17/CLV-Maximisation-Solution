import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'

export const clvMainDashboard = UiPage({
    $id: Now.ID['clv-main-dashboard'],
    endpoint: 'x_hete_clv_maxijrt_dashboard.do',
    description: 'Main CLV Dashboard',
    category: 'general',
    html: `<!DOCTYPE html>
<html>
<head>
    <title>CLV Maximisation Dashboard</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 20px;
            background-color: #f5f5f5;
        }
        .dashboard-container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .dashboard-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .dashboard-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
        }
        .dashboard-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .card-title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #333;
        }
        .metric-value {
            font-size: 24px;
            font-weight: bold;
            color: #667eea;
        }
        .quick-link {
            display: inline-block;
            padding: 8px 16px;
            background: #667eea;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin: 5px;
        }
        .quick-link:hover {
            background: #764ba2;
        }
    </style>
</head>
<body>
    <div class="dashboard-container">
        <div class="dashboard-header">
            <h1>CLV Maximisation Dashboard</h1>
            <p>Customer Lifetime Value Analytics and Management</p>
        </div>
        
        <div class="dashboard-grid">
            <div class="dashboard-card">
                <div class="card-title">Customer Analytics</div>
                <div class="metric-value">--</div>
                <p>Total active customers</p>
                <a href="x_hete_clv_maximis_customer_intelligence.do" class="quick-link">View Details</a>
            </div>
            
            <div class="dashboard-card">
                <div class="card-title">Average CLV</div>
                <div class="metric-value">$--</div>
                <p>Customer lifetime value</p>
                <a href="x_hete_clv_maximis_customer_intelligence_list.do" class="quick-link">View Profiles</a>
            </div>
            
            <div class="dashboard-card">
                <div class="card-title">Active Incidents</div>
                <div class="metric-value">--</div>
                <p>Open incidents</p>
                <a href="x_hete_clv_maximis_incident_manager.do" class="quick-link">Manage</a>
            </div>
            
            <div class="dashboard-card">
                <div class="card-title">Quick Actions</div>
                <a href="x_hete_clv_maximis_customer_intelligence.do" class="quick-link">Intelligence Dashboard</a>
                <a href="x_hete_clv_maximis_customer_intelligence_list.do" class="quick-link">Customer Profiles</a>
                <a href="x_hete_clv_maximis_incident_manager.do" class="quick-link">Incident Manager</a>
            </div>
        </div>
    </div>
</body>
</html>`,
    direct: true
})