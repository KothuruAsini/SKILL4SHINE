import React, { useState } from 'react';
import { Check, FileText, Settings, Layout, Palette } from 'lucide-react';
import './TemplateSelector.css';

const TEMPLATES = [
  {
    id: 'Classic',
    initial: 'C',
    name: 'Classic',
    description: 'Clean, professional design suitable for most industries'
  },
  {
    id: 'Engineering Classic',
    initial: 'E',
    name: 'Engineering Classic',
    description: 'Traditional engineering resume format'
  },
  {
    id: 'Engineering Resumes',
    initial: 'E',
    name: 'Engineering Modern',
    description: 'Modern engineering-focused layout'
  },
  {
    id: 'ModernCV',
    initial: 'M',
    name: 'ModernCV',
    description: 'Contemporary design with sidebar elements'
  },
  {
    id: 'SB2Nov',
    initial: 'S',
    name: 'SB2Nov',
    description: 'Compact, ATS-friendly format'
  }
];

const TemplateSelector = ({ currentTemplate, onSelect }) => {
  const [activeTab, setActiveTab] = useState('Templates');

  return (
    <div className="template-selector">
      {/* Tabs */}
      <div className="template-tabs">
        <button 
          onClick={() => setActiveTab('Design')}
          className={`template-tab ${activeTab === 'Design' ? 'active' : ''}`}
        >
          <Settings size={16} /> Design
        </button>
        <button 
          onClick={() => setActiveTab('Templates')}
          className={`template-tab ${activeTab === 'Templates' ? 'active' : ''}`}
        >
          <FileText size={16} /> Templates
        </button>
      </div>

      {/* Toolbar */}
      <div className="template-toolbar">
        <button className="toolbar-btn">
          <Layout size={16} />
        </button>
        <button className="toolbar-btn">
          <Palette size={16} />
        </button>
        <button className="toolbar-btn">
          <Settings size={16} />
        </button>
      </div>

      {/* Content */}
      <div className="template-content">
        {activeTab === 'Templates' && (
          <div className="template-list">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => onSelect(tpl.id)}
                className={`template-card ${currentTemplate === tpl.id ? 'active' : ''}`}
              >
                {currentTemplate === tpl.id && (
                  <div className="template-check">
                    <Check size={12} />
                  </div>
                )}
                
                <div className={`template-initial ${currentTemplate === tpl.id ? 'active' : ''}`}>
                  {tpl.initial}
                </div>
                
                <div className="template-info">
                  <div className="template-name">{tpl.name}</div>
                  <p className="template-description">{tpl.description}</p>
                </div>
              </button>
            ))}
          </div>
        )}
        
        {activeTab === 'Design' && (
          <div className="design-placeholder">
            <div className="design-icon">
              <Palette size={32} />
            </div>
            <p>Layout customization and color themes coming soon in Elite Pro.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplateSelector;
