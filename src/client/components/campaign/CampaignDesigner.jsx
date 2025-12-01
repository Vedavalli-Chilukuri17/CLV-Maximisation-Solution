import React, { useState, useEffect } from 'react';
import { CampaignService } from '../../services/CampaignService.js';
import './CampaignDesigner.css';

export default function CampaignDesigner({ onCampaignCreated }) {
  const [campaignService] = useState(() => new CampaignService());
  const [currentStep, setCurrentStep] = useState(1);
  const [campaignData, setCampaignData] = useState({
    name: '',
    type: 'renewal',
    targetTiers: [],
    channels: [],
    tone: 'professional',
    productCategories: [],
    audience: null,
    content: null,
    estimatedPerformance: null
  });
  
  const [loading, setLoading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [generatedContent, setGeneratedContent] = useState({});

  const campaignTypes = [
    { id: 'renewal', label: 'Renewal Campaign', description: 'Retain existing customers' },
    { id: 'upsell', label: 'Upsell Campaign', description: 'Expand customer value' },
    { id: 'winback', label: 'Win-back Campaign', description: 'Re-engage churned customers' },
    { id: 'crosssell', label: 'Cross-sell Campaign', description: 'Introduce new products' }
  ];

  const customerTiers = [
    { id: 'enterprise', label: 'Enterprise', color: '#8e44ad' },
    { id: 'premium', label: 'Premium', color: '#f39c12' },
    { id: 'standard', label: 'Standard', color: '#3498db' },
    { id: 'basic', label: 'Basic', color: '#95a5a6' }
  ];

  const deliveryChannels = [
    { id: 'email', label: 'Email', icon: '📧', description: 'Professional email outreach' },
    { id: 'sms', label: 'SMS', icon: '📱', description: 'Direct text messaging' },
    { id: 'push', label: 'Push Notification', icon: '🔔', description: 'In-app notifications' },
    { id: 'in_app', label: 'In-App Message', icon: '💬', description: 'Application messaging' }
  ];

  const toneOptions = [
    { id: 'professional', label: 'Professional', description: 'Formal, business-focused tone' },
    { id: 'friendly', label: 'Friendly', description: 'Warm, approachable tone' },
    { id: 'urgent', label: 'Urgent', description: 'Time-sensitive, action-oriented tone' }
  ];

  const productCategories = [
    { id: 'analytics', label: 'Advanced Analytics', affinity: 85 },
    { id: 'support', label: 'Premium Support', affinity: 78 },
    { id: 'integration', label: 'API Integration', affinity: 65 },
    { id: 'security', label: 'Enhanced Security', affinity: 72 },
    { id: 'automation', label: 'Process Automation', affinity: 80 }
  ];

  const updateCampaignData = (field, value) => {
    setCampaignData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const toggleArrayItem = (field, item) => {
    setCampaignData(prev => ({
      ...prev,
      [field]: prev[field].includes(item) 
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  const generateAudiencePreview = async () => {
    setLoading(true);
    try {
      // Simulate audience calculation
      const audienceSize = Math.floor(Math.random() * 10000) + 1000;
      const tierBreakdown = {};
      
      campaignData.targetTiers.forEach(tier => {
        tierBreakdown[tier] = Math.floor(Math.random() * 3000) + 100;
      });

      const preview = {
        totalSize: audienceSize,
        tierBreakdown,
        estimatedReach: Math.round(audienceSize * 0.85),
        segmentStats: {
          highEngagement: Math.round(audienceSize * 0.3),
          mediumEngagement: Math.round(audienceSize * 0.5),
          lowEngagement: Math.round(audienceSize * 0.2)
        }
      };

      setPreviewData(preview);
    } catch (error) {
      console.error('Error generating audience preview:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCampaignContent = async () => {
    setLoading(true);
    try {
      const sampleCustomer = {
        customerName: 'Sample Customer',
        tier: campaignData.targetTiers[0] || 'standard',
        churnRiskScore: 45,
        engagementScore: 75,
        clvScore: 8.5,
        productType: 'software_license'
      };

      const contentPromises = campaignData.channels.map(async channel => {
        const content = await campaignService.generateCampaignScript(
          sampleCustomer,
          campaignData.type,
          channel,
          campaignData.tone
        );
        return { channel, content };
      });

      const results = await Promise.all(contentPromises);
      const contentMap = {};
      results.forEach(({ channel, content }) => {
        contentMap[channel] = content;
      });

      setGeneratedContent(contentMap);
    } catch (error) {
      console.error('Error generating campaign content:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      
      if (currentStep === 2) {
        generateAudiencePreview();
      } else if (currentStep === 3) {
        generateCampaignContent();
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const saveDraft = () => {
    // Save campaign as draft
    const draft = {
      ...campaignData,
      status: 'draft',
      created: new Date().toISOString(),
      id: Date.now()
    };
    
    // Store in localStorage for demo
    const drafts = JSON.parse(localStorage.getItem('campaignDrafts') || '[]');
    drafts.push(draft);
    localStorage.setItem('campaignDrafts', JSON.stringify(drafts));
    
    alert('Campaign saved as draft!');
  };

  const launchCampaign = () => {
    const campaign = {
      ...campaignData,
      status: 'launched',
      launched: new Date().toISOString(),
      id: Date.now(),
      content: generatedContent,
      audience: previewData
    };
    
    onCampaignCreated?.(campaign);
    alert('Campaign launched successfully!');
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return campaignData.name && campaignData.type && 
               campaignData.targetTiers.length > 0 && 
               campaignData.channels.length > 0;
      case 2:
        return campaignData.tone && campaignData.productCategories.length > 0;
      case 3:
        return previewData !== null;
      case 4:
        return Object.keys(generatedContent).length > 0;
      default:
        return false;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="setup-stage">
            <h3>📋 Campaign Setup</h3>
            
            <div className="form-group">
              <label>Campaign Name</label>
              <input
                type="text"
                value={campaignData.name}
                onChange={(e) => updateCampaignData('name', e.target.value)}
                placeholder="Enter campaign name..."
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Campaign Type</label>
              <div className="options-grid">
                {campaignTypes.map(type => (
                  <div 
                    key={type.id}
                    className={`option-card ${campaignData.type === type.id ? 'selected' : ''}`}
                    onClick={() => updateCampaignData('type', type.id)}
                  >
                    <h4>{type.label}</h4>
                    <p>{type.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Target Customer Tiers</label>
              <div className="tier-selection">
                {customerTiers.map(tier => (
                  <div 
                    key={tier.id}
                    className={`tier-option ${campaignData.targetTiers.includes(tier.id) ? 'selected' : ''}`}
                    onClick={() => toggleArrayItem('targetTiers', tier.id)}
                    style={{ borderColor: tier.color }}
                  >
                    <span className="tier-name">{tier.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Delivery Channels</label>
              <div className="channel-selection">
                {deliveryChannels.map(channel => (
                  <div 
                    key={channel.id}
                    className={`channel-option ${campaignData.channels.includes(channel.id) ? 'selected' : ''}`}
                    onClick={() => toggleArrayItem('channels', channel.id)}
                  >
                    <div className="channel-icon">{channel.icon}</div>
                    <div className="channel-info">
                      <h4>{channel.label}</h4>
                      <p>{channel.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="ai-generation-stage">
            <h3>🤖 AI Content Generation</h3>
            
            <div className="form-group">
              <label>Tone & Style</label>
              <div className="tone-selection">
                {toneOptions.map(tone => (
                  <div 
                    key={tone.id}
                    className={`tone-option ${campaignData.tone === tone.id ? 'selected' : ''}`}
                    onClick={() => updateCampaignData('tone', tone.id)}
                  >
                    <h4>{tone.label}</h4>
                    <p>{tone.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Product Categories (for targeting)</label>
              <div className="product-selection">
                {productCategories.map(product => (
                  <div 
                    key={product.id}
                    className={`product-option ${campaignData.productCategories.includes(product.id) ? 'selected' : ''}`}
                    onClick={() => toggleArrayItem('productCategories', product.id)}
                  >
                    <div className="product-info">
                      <span className="product-name">{product.label}</span>
                      <span className="affinity-score">{product.affinity}% affinity</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="ai-preview">
              <h4>🎯 Content Generation Preview</h4>
              <p>AI will generate personalized content for:</p>
              <ul>
                <li><strong>Campaign Type:</strong> {campaignTypes.find(t => t.id === campaignData.type)?.label}</li>
                <li><strong>Tone:</strong> {toneOptions.find(t => t.id === campaignData.tone)?.label}</li>
                <li><strong>Channels:</strong> {campaignData.channels.map(c => 
                  deliveryChannels.find(ch => ch.id === c)?.label
                ).join(', ')}</li>
                <li><strong>Target Tiers:</strong> {campaignData.targetTiers.join(', ')}</li>
              </ul>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="preview-stage">
            <h3>👥 Audience Preview</h3>
            
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Calculating audience size and segmentation...</p>
              </div>
            ) : previewData ? (
              <div className="audience-preview">
                <div className="audience-stats">
                  <div className="stat-card primary">
                    <div className="stat-value">{previewData.totalSize.toLocaleString()}</div>
                    <div className="stat-label">Total Audience</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{previewData.estimatedReach.toLocaleString()}</div>
                    <div className="stat-label">Estimated Reach</div>
                  </div>
                </div>

                <div className="tier-breakdown">
                  <h4>Audience by Tier</h4>
                  <div className="breakdown-grid">
                    {Object.entries(previewData.tierBreakdown).map(([tier, count]) => (
                      <div key={tier} className="breakdown-item">
                        <span className={`tier-badge tier-${tier}`}>{tier}</span>
                        <span className="breakdown-count">{count.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="engagement-breakdown">
                  <h4>Engagement Segmentation</h4>
                  <div className="engagement-chart">
                    <div className="engagement-bar">
                      <div 
                        className="engagement-segment high" 
                        style={{ width: '30%' }}
                        title={`High Engagement: ${previewData.segmentStats.highEngagement.toLocaleString()}`}
                      ></div>
                      <div 
                        className="engagement-segment medium" 
                        style={{ width: '50%' }}
                        title={`Medium Engagement: ${previewData.segmentStats.mediumEngagement.toLocaleString()}`}
                      ></div>
                      <div 
                        className="engagement-segment low" 
                        style={{ width: '20%' }}
                        title={`Low Engagement: ${previewData.segmentStats.lowEngagement.toLocaleString()}`}
                      ></div>
                    </div>
                    <div className="engagement-legend">
                      <div className="legend-item">
                        <div className="legend-color high"></div>
                        <span>High ({previewData.segmentStats.highEngagement.toLocaleString()})</span>
                      </div>
                      <div className="legend-item">
                        <div className="legend-color medium"></div>
                        <span>Medium ({previewData.segmentStats.mediumEngagement.toLocaleString()})</span>
                      </div>
                      <div className="legend-item">
                        <div className="legend-color low"></div>
                        <span>Low ({previewData.segmentStats.lowEngagement.toLocaleString()})</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="estimated-performance">
                  <h4>📊 Estimated Performance</h4>
                  <div className="performance-metrics">
                    <div className="metric">
                      <span className="metric-label">Expected Open Rate:</span>
                      <span className="metric-value">24-32%</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">Expected Click Rate:</span>
                      <span className="metric-value">3.5-5.2%</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">Expected Conversion:</span>
                      <span className="metric-value">0.8-1.4%</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        );

      case 4:
        return (
          <div className="content-preview-stage">
            <h3>📝 Generated Campaign Content</h3>
            
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Generating AI-powered campaign content...</p>
              </div>
            ) : (
              <div className="content-preview">
                {Object.entries(generatedContent).map(([channel, content]) => (
                  <div key={channel} className="content-section">
                    <div className="content-header">
                      <h4>
                        {deliveryChannels.find(c => c.id === channel)?.icon} 
                        {deliveryChannels.find(c => c.id === channel)?.label}
                      </h4>
                      <div className="performance-indicators">
                        <span className="perf-metric">
                          Open: {content.metadata.estimatedPerformance.openRate}%
                        </span>
                        <span className="perf-metric">
                          Click: {content.metadata.estimatedPerformance.clickRate}%
                        </span>
                        <span className="perf-metric">
                          Convert: {content.metadata.estimatedPerformance.conversionRate}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="content-body">
                      <pre>{content.script}</pre>
                    </div>
                    
                    <div className="content-actions">
                      <button className="action-btn secondary">Edit Content</button>
                      <button className="action-btn secondary">A/B Test</button>
                      <button className="action-btn secondary">Preview</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="launch-section">
              <h4>🚀 Ready to Launch?</h4>
              <p>Your campaign is ready with personalized content for all selected channels and audience segments.</p>
              
              <div className="launch-actions">
                <button className="action-btn secondary large" onClick={saveDraft}>
                  💾 Save as Draft
                </button>
                <button className="action-btn primary large" onClick={launchCampaign}>
                  🚀 Launch Campaign
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="campaign-designer">
      <div className="designer-header">
        <h2>🎨 AI-Powered Campaign Designer</h2>
        <p>Create personalized, multi-channel campaigns with predictive targeting</p>
      </div>

      {/* Progress Steps */}
      <div className="progress-steps">
        {[
          { step: 1, label: 'Setup', icon: '📋' },
          { step: 2, label: 'AI Generation', icon: '🤖' },
          { step: 3, label: 'Audience Preview', icon: '👥' },
          { step: 4, label: 'Launch', icon: '🚀' }
        ].map(({ step, label, icon }) => (
          <div 
            key={step}
            className={`progress-step ${currentStep >= step ? 'completed' : ''} ${currentStep === step ? 'active' : ''}`}
          >
            <div className="step-icon">{icon}</div>
            <div className="step-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="step-content">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      <div className="step-navigation">
        <button 
          className="nav-btn secondary"
          onClick={prevStep}
          disabled={currentStep === 1}
        >
          ← Previous
        </button>
        
        <div className="step-indicator">
          Step {currentStep} of 4
        </div>
        
        <button 
          className="nav-btn primary"
          onClick={nextStep}
          disabled={currentStep === 4 || !canProceed()}
        >
          Next →
        </button>
      </div>
    </div>
  );
}