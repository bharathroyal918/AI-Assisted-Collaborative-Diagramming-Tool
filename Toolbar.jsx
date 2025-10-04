import React, { useState } from 'react';

const Toolbar = () => {
  const [selectedTool, setSelectedTool] = useState('select');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(2);

  const tools = [
    { id: 'select', name: 'Select', icon: '↖' },
    { id: 'draw', name: 'Draw', icon: '✏' },
    { id: 'rectangle', name: 'Rectangle', icon: '▭' },
    { id: 'circle', name: 'Circle', icon: '○' },
    { id: 'text', name: 'Text', icon: 'T' }
  ];

  return (
    <div className="toolbar">
      <h3>Tools</h3>
      <div className="tool-grid">
        {tools.map(tool => (
          <button
            key={tool.id}
            className={`tool-item ${selectedTool === tool.id ? 'active' : ''}`}
            onClick={() => setSelectedTool(tool.id)}
            title={tool.name}
          >
            <span className="tool-icon">{tool.icon}</span>
            <span className="tool-name">{tool.name}</span>
          </button>
        ))}
      </div>
      
      <div className="tool-options">
        <div className="option-group">
          <label>Color:</label>
          <input
            type="color"
            value={strokeColor}
            onChange={(e) => setStrokeColor(e.target.value)}
          />
        </div>
        
        <div className="option-group">
          <label>Width:</label>
          <input
            type="range"
            min="1"
            max="10"
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(e.target.value)}
          />
          <span>{strokeWidth}px</span>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;