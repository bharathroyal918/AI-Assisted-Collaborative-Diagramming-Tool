// import React, { useRef, useEffect, useState, useCallback } from 'react';
// import { fabric } from 'fabric';
// import { websocketService } from '../services/websocket';
// import { apiService } from '../services/api';

// const Canvas = ({ roomId, user, onUserUpdate }) => {
//   const canvasRef = useRef(null);
//   const fabricCanvasRef = useRef(null);
//   const [isConnected, setIsConnected] = useState(false);
//   const [aiProcessing, setAiProcessing] = useState(false);

//   useEffect(() => {
//     // Initialize Fabric.js canvas
//     const canvas = new fabric.Canvas(canvasRef.current, {
//       width: 800,
//       height: 600,
//       backgroundColor: '#ffffff'
//     });

//     fabricCanvasRef.current = canvas;

//     // Canvas event handlers
//     canvas.on('path:created', (e) => {
//       broadcastDrawing({
//         type: 'path:created',
//         path: e.path.toObject()
//       });
//     });

//     canvas.on('object:added', (e) => {
//       if (e.target.type !== 'path') {
//         broadcastDrawing({
//           type: 'object:added',
//           object: e.target.toObject()
//         });
//       }
//     });

//     canvas.on('object:modified', (e) => {
//       broadcastDrawing({
//         type: 'object:modified',
//         object: e.target.toObject(),
//         objectId: canvas.getObjects().indexOf(e.target)
//       });
//     });

//     // WebSocket connection
//     connectWebSocket();

//     return () => {
//       canvas.dispose();
//       websocketService.disconnect();
//     };
//   }, [roomId]);

//   const connectWebSocket = useCallback(() => {
//     websocketService.connect(roomId, {
//       onConnect: () => setIsConnected(true),
//       onDisconnect: () => setIsConnected(false),
//       onMessage: handleWebSocketMessage,
//       onUserUpdate: onUserUpdate
//     });
//   }, [roomId, onUserUpdate]);

//   const handleWebSocketMessage = useCallback((message) => {
//     const canvas = fabricCanvasRef.current;
//     if (!canvas) return;

//     switch (message.type) {
//       case 'draw':
//       case 'path:created':
//         if (message.data.path) {
//           fabric.util.enlivenObjects([message.data.path], (objects) => {
//             canvas.add(objects[0]);
//             canvas.renderAll();
//           });
//         }
//         break;

//       case 'object:added':
//         if (message.data.object) {
//           fabric.util.enlivenObjects([message.data.object], (objects) => {
//             canvas.add(objects[0]);
//             canvas.renderAll();
//           });
//         }
//         break;

//       case 'clear':
//         canvas.clear();
//         canvas.backgroundColor = '#ffffff';
//         canvas.renderAll();
//         break;

//       case 'ai_cleaned':
//         applyAICleanedData(message.data);
//         break;

//       default:
//         break;
//     }
//   }, []);

//   const broadcastDrawing = (data) => {
//     if (isConnected) {
//       websocketService.send({
//         type: 'draw',
//         data: data
//       });
//     }
//   };

//   const handleAIClean = async () => {
//     const canvas = fabricCanvasRef.current;
//     if (!canvas || aiProcessing) return;

//     setAiProcessing(true);
//     try {
//       const canvasData = {
//         elements: canvas.getObjects().map(obj => obj.toObject()),
//         width: canvas.width,
//         height: canvas.height
//       };

//       const cleanedData = await apiService.cleanDiagram(canvasData);
      
//       if (cleanedData.cleaned_elements) {
//         applyAICleanedData(cleanedData);
        
//         // Broadcast cleaned data to other users
//         websocketService.send({
//           type: 'ai_cleaned',
//           data: cleanedData
//         });
//       }
//     } catch (err) {
//       console.error("AI cleaning failed:", err);
//     } finally {
//       setAiProcessing(false);
//     }
//   };

//   const applyAICleanedData = (data) => {
//     const canvas = fabricCanvasRef.current;
//     if (!canvas) return;

//     canvas.clear();
//     if (data.cleaned_elements) {
//       fabric.util.enlivenObjects(data.cleaned_elements, (objects) => {
//         objects.forEach(obj => canvas.add(obj));
//         canvas.renderAll();
//       });
//     }
//   };

//   return (
//     <div>
//       <canvas ref={canvasRef} />
//       <button 
//         onClick={handleAIClean} 
//         disabled={aiProcessing}
//         className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
//       >
//         {aiProcessing ? "Cleaning..." : "AI Clean"}
//       </button>
//     </div>
//   );
// };

// export default Canvas;




// ---------------------------------------------------------------------------




// import React, { useRef, useEffect, useState, useCallback } from 'react';
// import './Canvas.css';

// const Canvas = ({ websocketService }) => {
//   const canvasRef = useRef(null);
//   const [isDrawing, setIsDrawing] = useState(false);
//   const [currentTool, setCurrentTool] = useState('pen');
//   const [strokeColor, setStrokeColor] = useState('#000000');
//   const [strokeWidth, setStrokeWidth] = useState(2);
//   const [paths, setPaths] = useState([]);
//   const [currentPath, setCurrentPath] = useState([]);

//   // Initialize canvas context
//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const ctx = canvas.getContext('2d');
//     ctx.lineCap = 'round';
//     ctx.lineJoin = 'round';
//     ctx.imageSmoothingEnabled = true;

//     // Set canvas size
//     const resizeCanvas = () => {
//       const rect = canvas.getBoundingClientRect();
//       canvas.width = rect.width;
//       canvas.height = rect.height;
//       redrawCanvas();
//     };

//     resizeCanvas();
//     window.addEventListener('resize', resizeCanvas);

//     return () => window.removeEventListener('resize', resizeCanvas);
//   }, []);

//   // Redraw all paths on canvas
//   const redrawCanvas = useCallback(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const ctx = canvas.getContext('2d');
//     ctx.clearRect(0, 0, canvas.width, canvas.height);

//     // Draw all completed paths
//     paths.forEach(path => {
//       if (path.points && path.points.length > 1) {
//         ctx.beginPath();
//         ctx.strokeStyle = path.color || '#000000';
//         ctx.lineWidth = path.width || 2;
//         ctx.lineCap = 'round';
//         ctx.lineJoin = 'round';

//         ctx.moveTo(path.points[0].x, path.points[0].y);
//         for (let i = 1; i < path.points.length; i++) {
//           ctx.lineTo(path.points[i].x, path.points[i].y);
//         }
//         ctx.stroke();
//       }
//     });

//     // Draw current path being drawn
//     if (currentPath.length > 1) {
//       ctx.beginPath();
//       ctx.strokeStyle = strokeColor;
//       ctx.lineWidth = strokeWidth;
//       ctx.lineCap = 'round';
//       ctx.lineJoin = 'round';

//       ctx.moveTo(currentPath[0].x, currentPath[0].y);
//       for (let i = 1; i < currentPath.length; i++) {
//         ctx.lineTo(currentPath[i].x, currentPath[i].y);
//       }
//       ctx.stroke();
//     }
//   }, [paths, currentPath, strokeColor, strokeWidth]);

//   // Redraw when paths change
//   useEffect(() => {
//     redrawCanvas();
//   }, [redrawCanvas]);

//   // Get mouse/touch position relative to canvas
//   const getCanvasPosition = (e) => {
//     const canvas = canvasRef.current;
//     const rect = canvas.getBoundingClientRect();
//     const scaleX = canvas.width / rect.width;
//     const scaleY = canvas.height / rect.height;

//     let clientX, clientY;
//     if (e.touches) {
//       clientX = e.touches[0].clientX;
//       clientY = e.touches[0].clientY;
//     } else {
//       clientX = e.clientX;
//       clientY = e.clientY;
//     }

//     return {
//       x: (clientX - rect.left) * scaleX,
//       y: (clientY - rect.top) * scaleY
//     };
//   };

//   // Start drawing
//   const startDrawing = (e) => {
//     e.preventDefault();
//     if (currentTool === 'pan') return;

//     setIsDrawing(true);
//     const pos = getCanvasPosition(e);
//     setCurrentPath([pos]);

//     // Send start drawing event via websocket
//     if (websocketService) {
//       websocketService.send({
//         type: 'draw_start',
//         data: {
//           x: pos.x,
//           y: pos.y,
//           tool: currentTool,
//           color: strokeColor,
//           width: strokeWidth
//         }
//       });
//     }
//   };

//   // Continue drawing
//   const draw = (e) => {
//     e.preventDefault();
//     if (!isDrawing || currentTool === 'pan') return;

//     const pos = getCanvasPosition(e);
//     setCurrentPath(prev => [...prev, pos]);

//     // Send drawing data via websocket
//     if (websocketService) {
//       websocketService.send({
//         type: 'draw_continue',
//         data: {
//           x: pos.x,
//           y: pos.y
//         }
//       });
//     }
//   };

//   // Stop drawing
//   const stopDrawing = (e) => {
//     e.preventDefault();
//     if (!isDrawing) return;

//     setIsDrawing(false);

//     // Add completed path to paths array
//     if (currentPath.length > 1) {
//       const newPath = {
//         points: currentPath,
//         color: strokeColor,
//         width: strokeWidth,
//         tool: currentTool,
//         id: Date.now() + Math.random()
//       };

//       setPaths(prev => [...prev, newPath]);

//       // Send completed path via websocket
//       if (websocketService) {
//         websocketService.send({
//           type: 'draw_end',
//           data: newPath
//         });
//       }
//     }

//     setCurrentPath([]);
//   };

//   // Handle websocket messages for collaborative drawing
//   useEffect(() => {
//     if (!websocketService) return;

//     const handleWebSocketMessage = (message) => {
//       switch (message.type) {
//         case 'draw_start':
//           // Handle other users starting to draw
//           break;
//         case 'draw_continue':
//           // Handle other users drawing
//           break;
//         case 'draw_end':
//           // Handle other users completing a path
//           if (message.data && message.data.points) {
//             setPaths(prev => [...prev, message.data]);
//           }
//           break;
//         case 'canvas_clear':
//           clearCanvas();
//           break;
//         default:
//           break;
//       }
//     };

//     websocketService.onMessage(handleWebSocketMessage);

//     return () => {
//       if (websocketService.offMessage) {
//         websocketService.offMessage(handleWebSocketMessage);
//       }
//     };
//   }, [websocketService]);

//   // Clear canvas
//   const clearCanvas = () => {
//     setPaths([]);
//     setCurrentPath([]);
    
//     if (websocketService) {
//       websocketService.send({
//         type: 'canvas_clear'
//       });
//     }
//   };

//   // Undo last action
//   const undoLastAction = () => {
//     setPaths(prev => prev.slice(0, -1));
    
//     if (websocketService) {
//       websocketService.send({
//         type: 'undo'
//       });
//     }
//   };

//   // AI Clean function
//   const cleanWithAI = async () => {
//     try {
//       const canvas = canvasRef.current;
//       const imageData = canvas.toDataURL();
      
//       if (websocketService) {
//         websocketService.send({
//           type: 'ai_clean_request',
//           data: {
//             imageData: imageData,
//             paths: paths
//           }
//         });
//       }
//     } catch (error) {
//       console.error('Error cleaning with AI:', error);
//     }
//   };

//   return (
//     <div className="canvas-container">
//       {/* Toolbar */}
//       <div className="toolbar">
//         <div className="tool-group">
//           <button
//             className={currentTool === 'pen' ? 'active' : ''}
//             onClick={() => setCurrentTool('pen')}
//             title="Pen Tool"
//           >
//             ✏️ Pen
//           </button>
//           <button
//             className={currentTool === 'brush' ? 'active' : ''}
//             onClick={() => setCurrentTool('brush')}
//             title="Brush Tool"
//           >
//             🖌️ Brush
//           </button>
//           <button
//             className={currentTool === 'eraser' ? 'active' : ''}
//             onClick={() => setCurrentTool('eraser')}
//             title="Eraser"
//           >
//             🧹 Eraser
//           </button>
//         </div>

//         <div className="tool-group">
//           <label>
//             Color:
//             <input
//               type="color"
//               value={strokeColor}
//               onChange={(e) => setStrokeColor(e.target.value)}
//             />
//           </label>
//           <label>
//             Width:
//             <input
//               type="range"
//               min="1"
//               max="20"
//               value={strokeWidth}
//               onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
//             />
//             <span>{strokeWidth}px</span>
//           </label>
//         </div>

//         <div className="tool-group">
//           <button onClick={undoLastAction} title="Undo">
//             ↶ Undo
//           </button>
//           <button onClick={clearCanvas} title="Clear Canvas">
//             🗑️ Clear
//           </button>
//           <button onClick={cleanWithAI} title="Clean with AI">
//             🤖 AI Clean
//           </button>
//         </div>
//       </div>

//       {/* Canvas */}
//       <canvas
//         ref={canvasRef}
//         className="drawing-canvas"
//         onMouseDown={startDrawing}
//         onMouseMove={draw}
//         onMouseUp={stopDrawing}
//         onMouseLeave={stopDrawing}
//         onTouchStart={startDrawing}
//         onTouchMove={draw}
//         onTouchEnd={stopDrawing}
//         style={{
//           cursor: currentTool === 'pan' ? 'grab' : 'crosshair'
//         }}
//       />
//     </div>
//   );
// };

// export default Canvas;



// ===========================================================================




// src/components/Canvas.jsx
import React, { useRef, useEffect, useState, useCallback } from 'react';
import './Canvas.css';

const Canvas = ({ websocketService }) => {
  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const textInputRef = useRef(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [isShaping, setIsShaping] = useState(false);
  const [currentTool, setCurrentTool] = useState('pen');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [fillColor, setFillColor] = useState('#ffffff');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [fontSize, setFontSize] = useState(16);
  const [paths, setPaths] = useState([]);
  const [shapes, setShapes] = useState([]);
  const [texts, setTexts] = useState([]);
  const [currentPath, setCurrentPath] = useState([]);
  const [startPoint, setStartPoint] = useState(null);
  const [endPoint, setEndPoint] = useState(null);
  const [selectedElements, setSelectedElements] = useState([]);
  const [isTextMode, setIsTextMode] = useState(false);
  const [textPosition, setTextPosition] = useState(null);
  const [isAiCleaning, setIsAiCleaning] = useState(false);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!canvas || !overlayCanvas) return;

    const resizeCanvases = () => {
      const container = canvas.parentElement;
      const rect = container.getBoundingClientRect();
      
      canvas.width = rect.width;
      canvas.height = rect.height - 70; // Account for toolbar
      overlayCanvas.width = canvas.width;
      overlayCanvas.height = canvas.height;
      
      redrawCanvas();
    };

    resizeCanvases();
    window.addEventListener('resize', resizeCanvases);
    return () => window.removeEventListener('resize', resizeCanvases);
  }, []);

  // Get canvas position
  const getCanvasPosition = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  // Redraw main canvas
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw paths
    paths.forEach(path => {
      if (path.points && path.points.length > 1) {
        ctx.beginPath();
        ctx.strokeStyle = path.color;
        ctx.lineWidth = path.width;
        ctx.lineCap = path.tool === 'pen' ? 'round' : 'square';
        ctx.lineJoin = path.tool === 'pen' ? 'round' : 'miter';
        
        if (path.tool === 'brush') {
          ctx.globalCompositeOperation = 'multiply';
          ctx.globalAlpha = 0.7;
        } else if (path.tool === 'eraser') {
          ctx.globalCompositeOperation = 'destination-out';
        } else {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1.0;
        }

        ctx.moveTo(path.points[0].x, path.points[0].y);
        for (let i = 1; i < path.points.length; i++) {
          if (path.tool === 'brush') {
            // Smoother brush strokes
            const xc = (path.points[i].x + path.points[i - 1].x) / 2;
            const yc = (path.points[i].y + path.points[i - 1].y) / 2;
            ctx.quadraticCurveTo(path.points[i - 1].x, path.points[i - 1].y, xc, yc);
          } else {
            ctx.lineTo(path.points[i].x, path.points[i].y);
          }
        }
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1.0;
      }
    });

    // Draw shapes
    shapes.forEach(shape => {
      ctx.strokeStyle = shape.strokeColor;
      ctx.fillStyle = shape.fillColor;
      ctx.lineWidth = shape.strokeWidth;
      ctx.globalAlpha = 1.0;

      ctx.beginPath();
      switch (shape.type) {
        case 'rectangle':
          ctx.rect(shape.x, shape.y, shape.width, shape.height);
          break;
        case 'circle':
          const radius = Math.sqrt(shape.width ** 2 + shape.height ** 2) / 2;
          ctx.arc(shape.x + shape.width / 2, shape.y + shape.height / 2, Math.abs(radius), 0, 2 * Math.PI);
          break;
        case 'line':
          ctx.moveTo(shape.x, shape.y);
          ctx.lineTo(shape.x + shape.width, shape.y + shape.height);
          break;
      }
      
      if (shape.filled && shape.type !== 'line') {
        ctx.fill();
      }
      ctx.stroke();
    });

    // Draw texts
    texts.forEach(text => {
      ctx.fillStyle = text.color;
      ctx.font = `${text.fontSize}px Arial`;
      ctx.fillText(text.content, text.x, text.y);
    });
  }, [paths, shapes, texts]);

  // Redraw overlay canvas for preview
  const redrawOverlay = useCallback(() => {
    const overlayCanvas = overlayCanvasRef.current;
    if (!overlayCanvas) return;

    const ctx = overlayCanvas.getContext('2d');
    ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

    // Draw current path preview
    if (currentPath.length > 1) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = currentTool === 'pen' ? 'round' : 'square';
      ctx.lineJoin = currentTool === 'pen' ? 'round' : 'miter';
      
      if (currentTool === 'brush') {
        ctx.globalAlpha = 0.7;
      }

      ctx.beginPath();
      ctx.moveTo(currentPath[0].x, currentPath[0].y);
      for (let i = 1; i < currentPath.length; i++) {
        if (currentTool === 'brush') {
          const xc = (currentPath[i].x + currentPath[i - 1].x) / 2;
          const yc = (currentPath[i].y + currentPath[i - 1].y) / 2;
          ctx.quadraticCurveTo(currentPath[i - 1].x, currentPath[i - 1].y, xc, yc);
        } else {
          ctx.lineTo(currentPath[i].x, currentPath[i].y);
        }
      }
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    }

    // Draw shape preview
    if (startPoint && endPoint && ['rectangle', 'circle', 'line'].includes(currentTool)) {
      ctx.strokeStyle = strokeColor;
      ctx.fillStyle = fillColor;
      ctx.lineWidth = strokeWidth;
      ctx.setLineDash([5, 5]);

      const width = endPoint.x - startPoint.x;
      const height = endPoint.y - startPoint.y;

      ctx.beginPath();
      switch (currentTool) {
        case 'rectangle':
          ctx.rect(startPoint.x, startPoint.y, width, height);
          ctx.globalAlpha = 0.3;
          ctx.fill();
          ctx.globalAlpha = 1.0;
          break;
        case 'circle':
          const radius = Math.sqrt(width ** 2 + height ** 2) / 2;
          ctx.arc(startPoint.x + width / 2, startPoint.y + height / 2, Math.abs(radius), 0, 2 * Math.PI);
          ctx.globalAlpha = 0.3;
          ctx.fill();
          ctx.globalAlpha = 1.0;
          break;
        case 'line':
          ctx.moveTo(startPoint.x, startPoint.y);
          ctx.lineTo(endPoint.x, endPoint.y);
          break;
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [currentPath, startPoint, endPoint, currentTool, strokeColor, fillColor, strokeWidth]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  useEffect(() => {
    redrawOverlay();
  }, [redrawOverlay]);

  // Mouse/Touch event handlers
  const handleStart = (e) => {
    e.preventDefault();
    const pos = getCanvasPosition(e);

    if (currentTool === 'text') {
      setTextPosition(pos);
      setIsTextMode(true);
      return;
    }

    if (currentTool === 'select') {
      // Handle selection logic here
      return;
    }

    if (['pen', 'brush', 'eraser'].includes(currentTool)) {
      setIsDrawing(true);
      setCurrentPath([pos]);
    } else if (['rectangle', 'circle', 'line'].includes(currentTool)) {
      setIsShaping(true);
      setStartPoint(pos);
      setEndPoint(pos);
    }

    // Send websocket event
    if (websocketService) {
      websocketService.send({
        type: 'draw_start',
        data: { x: pos.x, y: pos.y, tool: currentTool, color: strokeColor, width: strokeWidth }
      });
    }
  };

  const handleMove = (e) => {
    e.preventDefault();
    const pos = getCanvasPosition(e);

    if (isDrawing && ['pen', 'brush', 'eraser'].includes(currentTool)) {
      setCurrentPath(prev => [...prev, pos]);
    } else if (isShaping && ['rectangle', 'circle', 'line'].includes(currentTool)) {
      setEndPoint(pos);
    }

    if (websocketService && (isDrawing || isShaping)) {
      websocketService.send({
        type: 'draw_continue',
        data: { x: pos.x, y: pos.y }
      });
    }
  };

  const handleEnd = (e) => {
    e.preventDefault();

    if (isDrawing && currentPath.length > 1) {
      const newPath = {
        points: currentPath,
        color: strokeColor,
        width: strokeWidth,
        tool: currentTool,
        id: Date.now() + Math.random()
      };
      setPaths(prev => [...prev, newPath]);
      setCurrentPath([]);
      
      if (websocketService) {
        websocketService.send({
          type: 'draw_end',
          data: newPath
        });
      }
    }

    if (isShaping && startPoint && endPoint) {
      const newShape = {
        type: currentTool,
        x: Math.min(startPoint.x, endPoint.x),
        y: Math.min(startPoint.y, endPoint.y),
        width: Math.abs(endPoint.x - startPoint.x),
        height: Math.abs(endPoint.y - startPoint.y),
        strokeColor: strokeColor,
        fillColor: fillColor,
        strokeWidth: strokeWidth,
        filled: true,
        id: Date.now() + Math.random()
      };
      setShapes(prev => [...prev, newShape]);
      setStartPoint(null);
      setEndPoint(null);
      
      if (websocketService) {
        websocketService.send({
          type: 'shape_end',
          data: newShape
        });
      }
    }

    setIsDrawing(false);
    setIsShaping(false);
  };

  // Text input handler
  const handleTextInput = (e) => {
    if (e.key === 'Enter') {
      const textContent = e.target.value;
      if (textContent.trim() && textPosition) {
        const newText = {
          content: textContent,
          x: textPosition.x,
          y: textPosition.y,
          color: strokeColor,
          fontSize: fontSize,
          id: Date.now() + Math.random()
        };
        setTexts(prev => [...prev, newText]);
        
        if (websocketService) {
          websocketService.send({
            type: 'text_add',
            data: newText
          });
        }
      }
      setIsTextMode(false);
      setTextPosition(null);
      e.target.value = '';
    }
  };

  // Clear canvas
  const clearCanvas = () => {
    setPaths([]);
    setShapes([]);
    setTexts([]);
    setCurrentPath([]);
    
    if (websocketService) {
      websocketService.send({ type: 'canvas_clear' });
    }
  };

  // Undo function
  const undoLastAction = () => {
    if (texts.length > 0) {
      setTexts(prev => prev.slice(0, -1));
    } else if (shapes.length > 0) {
      setShapes(prev => prev.slice(0, -1));
    } else if (paths.length > 0) {
      setPaths(prev => prev.slice(0, -1));
    }
    
    if (websocketService) {
      websocketService.send({ type: 'undo' });
    }
  };

  // AI Clean function
  const cleanWithAI = async () => {
    try {
      setIsAiCleaning(true);
      const canvas = canvasRef.current;
      const imageData = canvas.toDataURL('image/png');
      
      // Send to backend for AI processing
      const response = await fetch('/api/ai-clean', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          imageData: imageData,
          paths: paths,
          shapes: shapes,
          texts: texts
        })
      });
      
      if (response.ok) {
        const cleanedData = await response.json();
        // Apply cleaned data
        if (cleanedData.paths) setPaths(cleanedData.paths);
        if (cleanedData.shapes) setShapes(cleanedData.shapes);
        if (cleanedData.texts) setTexts(cleanedData.texts);
        
        if (websocketService) {
          websocketService.send({
            type: 'ai_cleaned',
            data: cleanedData
          });
        }
      }
    } catch (error) {
      console.error('AI cleaning failed:', error);
      alert('AI cleaning failed. Please try again.');
    } finally {
      setIsAiCleaning(false);
    }
  };

  return (
    <div className="canvas-container">
      {/* Toolbar */}
      <div className="toolbar">
        <div className="tool-group">
          <button
            className={currentTool === 'select' ? 'active' : ''}
            onClick={() => setCurrentTool('select')}
            title="Select Tool"
          >
            👆 Select
          </button>
          <button
            className={currentTool === 'pen' ? 'active' : ''}
            onClick={() => setCurrentTool('pen')}
            title="Pen Tool"
          >
            ✏️ Pen
          </button>
          <button
            className={currentTool === 'brush' ? 'active' : ''}
            onClick={() => setCurrentTool('brush')}
            title="Brush Tool"
          >
            🖌️ Brush
          </button>
          <button
            className={currentTool === 'eraser' ? 'active' : ''}
            onClick={() => setCurrentTool('eraser')}
            title="Eraser"
          >
            🧹 Eraser
          </button>
        </div>

        <div className="tool-group">
          <button
            className={currentTool === 'rectangle' ? 'active' : ''}
            onClick={() => setCurrentTool('rectangle')}
            title="Rectangle"
          >
            ⬜ Rectangle
          </button>
          <button
            className={currentTool === 'circle' ? 'active' : ''}
            onClick={() => setCurrentTool('circle')}
            title="Circle"
          >
            ⭕ Circle
          </button>
          <button
            className={currentTool === 'line' ? 'active' : ''}
            onClick={() => setCurrentTool('line')}
            title="Line"
          >
            📏 Line
          </button>
          <button
            className={currentTool === 'text' ? 'active' : ''}
            onClick={() => setCurrentTool('text')}
            title="Text"
          >
            📝 Text
          </button>
        </div>

        <div className="tool-group">
          <label>
            Stroke:
            <input
              type="color"
              value={strokeColor}
              onChange={(e) => setStrokeColor(e.target.value)}
            />
          </label>
          <label>
            Fill:
            <input
              type="color"
              value={fillColor}
              onChange={(e) => setFillColor(e.target.value)}
            />
          </label>
          <label>
            Width:
            <input
              type="range"
              min="1"
              max="50"
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
            />
            <span>{strokeWidth}px</span>
          </label>
          {currentTool === 'text' && (
            <label>
              Font Size:
              <input
                type="range"
                min="12"
                max="72"
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value))}
              />
              <span>{fontSize}px</span>
            </label>
          )}
        </div>

        <div className="tool-group">
          <button onClick={undoLastAction} title="Undo">
            ↶ Undo
          </button>
          <button onClick={clearCanvas} title="Clear Canvas">
            🗑️ Clear
          </button>
          <button 
            onClick={cleanWithAI} 
            disabled={isAiCleaning}
            title="Clean with AI"
            className={isAiCleaning ? 'ai-loading' : ''}
          >
            🤖 {isAiCleaning ? 'Cleaning...' : 'AI Clean'}
          </button>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="canvas-area">
        <canvas
          ref={canvasRef}
          className="drawing-canvas"
        />
        <canvas
          ref={overlayCanvasRef}
          className="overlay-canvas"
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          style={{
            cursor: getCursor(currentTool)
          }}
        />
        
        {/* Text Input */}
        {isTextMode && textPosition && (
          <input
            ref={textInputRef}
            type="text"
            className="text-input"
            style={{
              position: 'absolute',
              left: textPosition.x,
              top: textPosition.y,
              fontSize: `${fontSize}px`,
              color: strokeColor,
              background: 'transparent',
              border: '1px dashed #ccc',
              outline: 'none'
            }}
            autoFocus
            onKeyPress={handleTextInput}
            onBlur={() => setIsTextMode(false)}
          />
        )}
      </div>
    </div>
  );
};

// Helper function for cursor styles
const getCursor = (tool) => {
  const cursors = {
    select: 'default',
    pen: 'crosshair',
    brush: 'crosshair',
    eraser: 'crosshair',
    rectangle: 'crosshair',
    circle: 'crosshair',
    line: 'crosshair',
    text: 'text'
  };
  return cursors[tool] || 'default';
};

export default Canvas;