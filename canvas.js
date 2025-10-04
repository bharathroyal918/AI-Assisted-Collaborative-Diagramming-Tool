export class CanvasService {
  constructor(fabricCanvas) {
    this.canvas = fabricCanvas;
  }

  exportToImage() {
    return this.canvas.toDataURL({
      format: 'png',
      quality: 1.0
    });
  }

  importFromImage(imageUrl) {
    return new Promise((resolve, reject) => {
      fabric.Image.fromURL(imageUrl, (img) => {
        this.canvas.add(img);
        this.canvas.renderAll();
        resolve(img);
      }, { crossOrigin: 'anonymous' });
    });
  }

  addShape(type, options = {}) {
    let shape;
    
    switch (type) {
      case 'rectangle':
        shape = new fabric.Rect({
          left: 100,
          top: 100,
          width: 100,
          height: 60,
          fill: 'transparent',
          stroke: '#000000',
          strokeWidth: 2,
          ...options
        });
        break;
      
      case 'circle':
        shape = new fabric.Circle({
          left: 100,
          top: 100,
          radius: 50,
          fill: 'transparent',
          stroke: '#000000',
          strokeWidth: 2,
          ...options
        });
        break;
      
      case 'triangle':
        shape = new fabric.Triangle({
          left: 100,
          top: 100,
          width: 100,
          height: 100,
          fill: 'transparent',
          stroke: '#000000',
          strokeWidth: 2,
          ...options
        });
        break;
      
      default:
        return null;
    }

    this.canvas.add(shape);
    this.canvas.setActiveObject(shape);
    this.canvas.renderAll();
    return shape;
  }

  addText(text = 'Click to edit', options = {}) {
    const textObj = new fabric.IText(text, {
      left: 100,
      top: 100,
      fontFamily: 'Arial',
      fontSize: 16,
      fill: '#000000',
      ...options
    });

    this.canvas.add(textObj);
    this.canvas.setActiveObject(textObj);
    this.canvas.renderAll();
    return textObj;
  }

  addArrow(x1, y1, x2, y2) {
    const line = new fabric.Line([x1, y1, x2, y2], {
      stroke: '#000000',
      strokeWidth: 2,
      selectable: true
    });

    // Add arrowhead
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLength = 15;
    
    const arrowHead = new fabric.Polygon([
      { x: 0, y: 0 },
      { x: -headLength, y: headLength / 2 },
      { x: -headLength, y: -headLength / 2 }
    ], {
      left: x2,
      top: y2,
      angle: (angle * 180) / Math.PI,
      fill: '#000000',
      selectable: false
    });

    const group = new fabric.Group([line, arrowHead], {
      selectable: true
    });

    this.canvas.add(group);
    return group;
  }

  alignObjects(alignment) {
    const activeObjects = this.canvas.getActiveObjects();
    if (activeObjects.length < 2) return;

    const activeSelection = this.canvas.getActiveObject();
    const bounds = activeSelection.getBoundingRect();

    activeObjects.forEach(obj => {
      switch (alignment) {
        case 'left':
          obj.set('left', bounds.left);
          break;
        case 'center':
          obj.set('left', bounds.left + bounds.width / 2 - obj.getBoundingRect().width / 2);
          break;
        case 'right':
          obj.set('left', bounds.left + bounds.width - obj.getBoundingRect().width);
          break;
        case 'top':
          obj.set('top', bounds.top);
          break;
        case 'middle':
          obj.set('top', bounds.top + bounds.height / 2 - obj.getBoundingRect().height / 2);
          break;
        case 'bottom':
          obj.set('top', bounds.top + bounds.height - obj.getBoundingRect().height);
          break;
      }
      obj.setCoords();
    });

    this.canvas.renderAll();
  }

  distributeObjects(direction) {
    const activeObjects = this.canvas.getActiveObjects();
    if (activeObjects.length < 3) return;

    const sorted = [...activeObjects].sort((a, b) => {
      const boundsA = a.getBoundingRect();
      const boundsB = b.getBoundingRect();
      return direction === 'horizontal' ? 
        boundsA.left - boundsB.left : 
        boundsA.top - boundsB.top;
    });

    const first = sorted[0].getBoundingRect();
    const last = sorted[sorted.length - 1].getBoundingRect();
    const totalSpace = direction === 'horizontal' ? 
      (last.left + last.width) - first.left :
      (last.top + last.height) - first.top;
    
    const totalObjectSize = sorted.reduce((sum, obj) => {
      const bounds = obj.getBoundingRect();
      return sum + (direction === 'horizontal' ? bounds.width : bounds.height);
    }, 0);

    const spacing = (totalSpace - totalObjectSize) / (sorted.length - 1);
    let currentPos = direction === 'horizontal' ? first.left : first.top;

    sorted.forEach((obj, index) => {
      if (index === 0) return;
      
      if (direction === 'horizontal') {
        obj.set('left', currentPos);
        currentPos += obj.getBoundingRect().width + spacing;
      } else {
        obj.set('top', currentPos);
        currentPos += obj.getBoundingRect().height + spacing;
      }
      
      obj.setCoords();
    });

    this.canvas.renderAll();
  }
}