import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'

export const renewalWorkspaceSimple = UiPage({
    $id: Now.ID['renewal-workspace-simple'],
    endpoint: 'x_hete_clv_maximis_renewal_workspace.do',
    description: 'Renewal Management Workspace',
    category: 'general',
    html: `<!DOCTYPE html>
<html>
<head>
    <title>Renewal Management Workspace</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; }
        .workspace { max-width: 1200px; margin: 0 auto; background: rgba(255,255,255,0.95); padding: 30px; border-radius: 15px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .header h1 { color: #2c3e50; font-size: 2.5em; margin: 0; }
        .user-info { text-align: right; }
        .user-name { font-weight: 600; color: #2c3e50; }
        .timestamp { color: #7f8c8d; font-size: 0.9em; }
        .nav-tabs { display: flex; background: #f8f9fa; border-radius: 12px; padding: 5px; margin-bottom: 25px; }
        .nav-tab { flex: 1; padding: 15px; text-align: center; background: transparent; border: none; cursor: pointer; border-radius: 8px; font-weight: 600; }
        .nav-tab.active { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
        .widgets-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 25px; }
        .widget { background: white; border-radius: 12px; padding: 25px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
        .widget h3 { color: #2c3e50; margin-bottom: 20px; font-size: 1.3em; }
        .metric-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 15px; }
        .metric-value { font-size: 2em; font-weight: bold; color: #667eea; }
        .metric-label { color: #7f8c8d; font-weight: 600; }
        .opportunity-item { background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 10px; border-left: 4px solid #667eea; }
        .customer-name { font-weight: 600; color: #2c3e50; }
        .action-btn { background: #667eea; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; margin: 5px; }
        .action-btn:hover { background: #5a6fd8; }
        .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 0.8em; font-weight: 600; }
        .status-enterprise { background: #8e44ad; color: white; }
        .status-premium { background: #f39c12; color: white; }
        .status-high-risk { background: #e74c3c; color: white; }
    </style>
</head>
<body>
    <div class="workspace">
        <div class="header">
            <div>
                <h1>🔄 Renewal Management Workspace</h1>
                <p>Predictive renewal tracking and personalized campaign management</p>
            </div>
            <div class="user-info">
                <div class="user-name">Emma Thompson</div>
                <div class="timestamp">Last updated: <span id="timestamp"></span></div>
            </div>
        </div>

        <div class="nav-tabs">
            <button class="nav-tab active" onclick="showTab('overview')">📊 Overview</button>
            <button class="nav-tab" onclick="showTab('snapshots')">📸 Renewal Snapshots</button>
            <button class="nav-tab" onclick="showTab('pipeline')">🔄 Pipeline</button>
            <button class="nav-tab" onclick="showTab('scripts')">📝 Campaign Scripts</button>
            <button class="nav-tab" onclick="showTab('insights')">💡 Insights</button>
        </div>

        <div id="overview" class="tab-content">
            <div class="widgets-grid">
                <div class="widget">
                    <h3>🎯 Pipeline Overview</h3>
                    <div class="metric-card">
                        <div class="metric-value">247</div>
                        <div class="metric-label">Total Opportunities</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">$2.4M</div>
                        <div class="metric-label">Pipeline Value</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">23</div>
                        <div class="metric-label">High Risk Customers</div>
                    </div>
                </div>

                <div class="widget">
                    <h3>⚠️ High-Risk Customers</h3>
                    <div class="opportunity-item">
                        <div class="customer-name">Enterprise Corp Solutions</div>
                        <span class="status-badge status-enterprise">Enterprise</span>
                        <span class="status-badge status-high-risk">78% Risk</span>
                        <div style="margin-top: 10px;">
                            <button class="action-btn">Immediate Outreach</button>
                            <button class="action-btn">Escalate</button>
                        </div>
                    </div>
                    <div class="opportunity-item">
                        <div class="customer-name">Tech Innovations Ltd</div>
                        <span class="status-badge status-premium">Premium</span>
                        <span class="status-badge status-high-risk">65% Risk</span>
                        <div style="margin-top: 10px;">
                            <button class="action-btn">Contact</button>
                            <button class="action-btn">Review</button>
                        </div>
                    </div>
                </div>

                <div class="widget">
                    <h3>🤖 AI Campaign Scripts</h3>
                    <p>Generate personalized renewal scripts based on:</p>
                    <ul>
                        <li>Customer tier and CLV score</li>
                        <li>Risk assessment and engagement level</li>
                        <li>Channel-specific messaging (Email, Phone, App, Advisor)</li>
                        <li>Historical interaction patterns</li>
                    </ul>
                    <button class="action-btn">Generate Script</button>
                    <button class="action-btn">View Templates</button>
                </div>

                <div class="widget">
                    <h3>📈 90-Day Pipeline</h3>
                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
                        <div class="metric-card">
                            <div class="metric-value">89</div>
                            <div class="metric-label">30 Days</div>
                            <div style="font-size: 0.9em; color: #7f8c8d;">$892K</div>
                        </div>
                        <div class="metric-card">
                            <div class="metric-value">76</div>
                            <div class="metric-label">60 Days</div>
                            <div style="font-size: 0.9em; color: #7f8c8d;">$743K</div>
                        </div>
                        <div class="metric-card">
                            <div class="metric-value">82</div>
                            <div class="metric-label">90 Days</div>
                            <div style="font-size: 0.9em; color: #7f8c8d;">$821K</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div id="snapshots" class="tab-content" style="display: none;">
            <div class="widgets-grid">
                <div class="widget">
                    <h3>🛡️ Churn Mitigation Actions</h3>
                    <div class="opportunity-item">
                        <strong>Executive Engagement</strong>
                        <p>Immediate C-level outreach with retention specialist</p>
                        <button class="action-btn">Implement</button>
                    </div>
                    <div class="opportunity-item">
                        <strong>Personalized Retention Offer</strong>
                        <p>15% discount with 2-year locked pricing</p>
                        <button class="action-btn">Review</button>
                    </div>
                </div>

                <div class="widget">
                    <h3>📈 Cross-Sell Opportunities</h3>
                    <div class="opportunity-item">
                        <strong>Advanced Analytics Module</strong>
                        <p>Affinity: 85% | Likelihood: 70%</p>
                        <button class="action-btn">Add to Campaign</button>
                    </div>
                    <div class="opportunity-item">
                        <strong>Premium Support Package</strong>
                        <p>Affinity: 80% | Likelihood: 75%</p>
                        <button class="action-btn">Learn More</button>
                    </div>
                </div>
            </div>
        </div>

        <div id="pipeline" class="tab-content" style="display: none;">
            <div class="widget">
                <h3>🔄 Renewal Pipeline Management</h3>
                <p>Risk-based prioritization with tier segmentation and multi-channel outreach planning.</p>
                <button class="action-btn">View Full Pipeline</button>
                <button class="action-btn">Filter by Tier</button>
                <button class="action-btn">Export Report</button>
            </div>
        </div>

        <div id="scripts" class="tab-content" style="display: none;">
            <div class="widget">
                <h3>📝 Campaign Script Generator</h3>
                <p>AI-powered personalized scripts for renewal campaigns.</p>
                <button class="action-btn">Generate Email Script</button>
                <button class="action-btn">Generate Phone Script</button>
                <button class="action-btn">View Performance</button>
            </div>
        </div>

        <div id="insights" class="tab-content" style="display: none;">
            <div class="widget">
                <h3>💡 Predictive Insights</h3>
                <p>AI-powered recommendations and performance benchmarks.</p>
                <button class="action-btn">View Insights</button>
                <button class="action-btn">Benchmark Report</button>
            </div>
        </div>
    </div>

    <script>
        function showTab(tabName) {
            // Hide all tabs
            const tabs = document.querySelectorAll('.tab-content');
            tabs.forEach(tab => tab.style.display = 'none');
            
            // Remove active class
            const navTabs = document.querySelectorAll('.nav-tab');
            navTabs.forEach(tab => tab.classList.remove('active'));
            
            // Show selected tab
            document.getElementById(tabName).style.display = 'block';
            event.target.classList.add('active');
        }

        // Update timestamp
        function updateTimestamp() {
            document.getElementById('timestamp').textContent = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        }
        updateTimestamp();
        setInterval(updateTimestamp, 60000);
    </script>
</body>
</html>`,
    direct: true
})