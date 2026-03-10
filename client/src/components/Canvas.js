import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import './Canvas.css';

const Canvas = forwardRef(({ isDrawer, onDraw, onClear }, ref) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [tool, setTool] = useState('brush');

  const colors = [
    '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff',
    '#ffff00', '#ff00ff', '#00ffff', '#ff8800', '#8800ff',
    '#008800', '#880000', '#000088', '#888888', '#ffcc00'
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    canvas.width = 800;
    canvas.height = 500;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  useImperativeHandle(ref, () => ({
    loadCanvasData: (data) => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = data;
    }
  }));

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY
      };
    }
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e) => {
    if (!isDrawer) return;
    e.preventDefault();
    setIsDrawing(true);
    
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing || !isDrawer) return;
    e.preventDefault();
    
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    ctx.lineWidth = brushSize;
    
    if (tool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
    } else {
      ctx.strokeStyle = color;
    }
    
    ctx.lineTo(x, y);
    ctx.stroke();
    
    const imageData = canvas.toDataURL();
    onDraw(imageData);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    if (!isDrawer) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    onClear();
  };

  const handleColorChange = (newColor) => {
    setColor(newColor);
    setTool('brush');
  };

  const handleToolChange = (newTool) => {
    setTool(newTool);
  };

  return (
    <div className="canvas-wrapper">
      <div className="tools-panel">
        <div className="color-picker">
          {colors.map((c) => (
            <button
              key={c}
              className={`color-btn ${color === c && tool === 'brush' ? 'active' : ''}`}
              style={{ backgroundColor: c }}
              onClick={() => handleColorChange(c)}
              disabled={!isDrawer}
              title={c}
            />
          ))}
        </div>
        
        <div className="size-slider">
          <label>画笔大小:</label>
          <input
            type="range"
            min="1"
            max="30"
            value={brushSize}
            onChange={(e) => setBrushSize(parseInt(e.target.value))}
            disabled={!isDrawer}
          />
          <span>{brushSize}px</span>
        </div>

        <button
          className={`btn ${tool === 'brush' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => handleToolChange('brush')}
          disabled={!isDrawer}
        >
          🖌️ 画笔
        </button>
        
        <button
          className={`btn ${tool === 'eraser' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => handleToolChange('eraser')}
          disabled={!isDrawer}
        >
          🧽 橡皮擦
        </button>
        
        <button
          className="btn btn-danger"
          onClick={handleClear}
          disabled={!isDrawer}
        >
          🗑️ 清除
        </button>
      </div>
      
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
    </div>
  );
});

Canvas.displayName = 'Canvas';

export default Canvas;
