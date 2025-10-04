// frontend/src/services/aiService.js
class AIService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
  }

  /**
   * Clean diagram elements using AI
   * @param {Array} elements - Array of diagram elements
   * @param {Object} options - Cleaning options
   * @returns {Promise<Object>} - Cleaned elements response
   */
  async cleanDiagram(elements, options = {}) {
    try {
      // Validate elements format
      const validatedElements = this.validateElements(elements);
      
      const requestPayload = {
        elements: validatedElements,
        canvas_width: options.canvasWidth || 800,
        canvas_height: options.canvasHeight || 600,
        alignment_type: options.alignmentType || 'auto'
      };

      console.log('Sending AI clean request:', requestPayload);

      const response = await fetch(`${this.baseURL}/api/ai-clean`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestPayload)
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('AI clean request failed:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        
        throw new Error(`AI cleaning failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('AI clean response:', result);
      
      return result;

    } catch (error) {
      console.error('Error in cleanDiagram:', error);
      throw error;
    }
  }

  /**
   * Validate and normalize elements format
   * @param {Array} elements - Raw elements from canvas
   * @returns {Array} - Validated elements
   */
  validateElements(elements) {
    if (!Array.isArray(elements)) {
      throw new Error('Elements must be an array');
    }

    return elements.map(element => ({
      id: element.id || Math.random().toString(36).substr(2, 9),
      type: element.type || 'rectangle',
      x: Number(element.x) || 0,
      y: Number(element.y) || 0,
      width: Number(element.width) || 100,
      height: Number(element.height) || 100,
      properties: element.properties || {}
    }));
  }

  /**
   * Test AI cleaning service
   * @returns {Promise<Object>} - Test result
   */
  async testAIClean() {
    try {
      const response = await fetch(`${this.baseURL}/api/ai-clean/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Test failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error in testAIClean:', error);
      throw error;
    }
  }
}

export default new AIService();

// frontend/src/components/DiagramCanvas.jsx
import React, { useState, useCallback } from 'react';
import aiService from './aiService';

const DiagramCanvas = ({ elements, onElementsUpdate, canvasWidth = 800, canvasHeight = 600 }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAIClean = useCallback(async (alignmentType = 'auto') => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('Starting AI clean with elements:', elements);
      
      if (!elements || elements.length === 0) {
        throw new Error('No elements to clean. Please add some shapes first.');
      }

      const result = await aiService.cleanDiagram(elements, {
        canvasWidth,
        canvasHeight,
        alignmentType
      });

      if (result.success && result.cleaned_elements) {
        onElementsUpdate(result.cleaned_elements);
        console.log('AI cleaning completed successfully');
      } else {
        throw new Error(result.message || 'AI cleaning failed');
      }

    } catch (err) {
      console.error('AI cleaning error:', err);
      setError(err.message || 'An error occurred during AI cleaning');
    } finally {
      setIsLoading(false);
    }
  }, [elements, canvasWidth, canvasHeight, onElementsUpdate]);

  const handleTestAI = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await aiService.testAIClean();
      console.log('AI test completed:', result);
      
      if (result.success && result.cleaned_elements) {
        onElementsUpdate(result.cleaned_elements);
      }
    } catch (err) {
      console.error('AI test error:', err);
      setError(err.message || 'AI test failed');
    } finally {
      setIsLoading(false);
    }
  }, [onElementsUpdate]);

  return (
    <div className="diagram-canvas">
      {/* AI Controls */}
      <div className="ai-controls" style={{ margin: '10px 0' }}>
        <button 
          onClick={() => handleAIClean('auto')}
          disabled={isLoading || !elements?.length}
          className="ai-clean-btn"
        >
          {isLoading ? 'Cleaning...' : 'AI Auto Clean'}
        </button>
        
        <button 
          onClick={() => handleAIClean('grid')}
          disabled={isLoading || !elements?.length}
          className="ai-clean-btn"
        >
          Grid Align
        </button>
        
        <button 
          onClick={() => handleAIClean('vertical')}
          disabled={isLoading || !elements?.length}
          className="ai-clean-btn"
        >
          Vertical Align
        </button>
        
        <button 
          onClick={() => handleAIClean('horizontal')}
          disabled={isLoading || !elements?.length}
          className="ai-clean-btn"
        >
          Horizontal Align
        </button>
        
        <button 
          onClick={handleTestAI}
          disabled={isLoading}
          className="ai-test-btn"
        >
          Test AI
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="error-message" style={{ 
          color: 'red', 
          margin: '10px 0', 
          padding: '5px', 
          backgroundColor: '#ffe6e6',
          border: '1px solid #ff9999',
          borderRadius: '4px'
        }}>
          Error: {error}
        </div>
      )}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="loading-indicator" style={{ 
          margin: '10px 0', 
          padding: '10px',
          backgroundColor: '#e6f3ff',
          border: '1px solid #66ccff',
          borderRadius: '4px'
        }}>
          Processing AI cleaning...
        </div>
      )}

      {/* Canvas content here */}
      <svg 
        width={canvasWidth} 
        height={canvasHeight} 
        style={{ border: '1px solid #ccc', backgroundColor: '#f9f9f9' }}
      >
        {elements?.map(element => (
          <g key={element.id}>
            {element.type === 'rectangle' && (
              <rect
                x={element.x}
                y={element.y}
                width={element.width}
                height={element.height}
                fill="lightblue"
                stroke="navy"
                strokeWidth="2"
              />
            )}
            {element.type === 'circle' && (
              <circle
                cx={element.x + element.width / 2}
                cy={element.y + element.height / 2}
                r={Math.min(element.width, element.height) / 2}
                fill="lightcoral"
                stroke="darkred"
                strokeWidth="2"
              />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};

export default DiagramCanvas;