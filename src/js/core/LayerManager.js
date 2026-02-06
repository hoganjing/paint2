/**
 * 图层管理器
 * 负责管理画布的图层系统
 */
export class LayerManager {
    constructor(canvasId) {
        // 支持传入canvas元素或canvasId
        if (typeof canvasId === 'string') {
            this.canvas = document.getElementById(canvasId);
        } else {
            this.canvas = canvasId;
        }
        
        if (!this.canvas) {
            throw new Error('找不到画布元素');
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.layers = [];
        this.currentLayerIndex = 0;
        
        // 创建背景图层
        this.addLayer('背景');
    }
    
    /**
     * 添加新图层
     * @param {string} name - 图层名称
     * @returns {number} 新图层的索引
     */
    addLayer(name = '图层') {
        const layer = {
            id: Date.now(),
            name: name,
            canvas: this.createLayerCanvas(),
            ctx: null,
            visible: true,
            opacity: 1.0,
            locked: false
        };
        
        layer.ctx = layer.canvas.getContext('2d');
        
        // 添加到图层列表
        this.layers.push(layer);
        this.currentLayerIndex = this.layers.length - 1;
        
        this.render();
        return this.currentLayerIndex;
    }
    
    /**
     * 删除图层
     * @param {number} index - 要删除的图层索引
     */
    removeLayer(index) {
        if (index >= 0 && index < this.layers.length && this.layers.length > 1) {
            this.layers.splice(index, 1);
            
            // 调整当前图层索引
            if (this.currentLayerIndex >= this.layers.length) {
                this.currentLayerIndex = this.layers.length - 1;
            }
            
            this.render();
        }
    }
    
    /**
     * 选择图层
     * @param {number} index - 要选择的图层索引
     */
    selectLayer(index) {
        if (index >= 0 && index < this.layers.length) {
            this.currentLayerIndex = index;
            this.render();
        }
    }
    
    /**
     * 获取当前图层
     * @returns {object} 当前图层对象
     */
    getCurrentLayer() {
        return this.layers[this.currentLayerIndex];
    }
    
    /**
     * 获取图层
     * @param {number} index - 图层索引
     * @returns {object} 图层对象
     */
    getLayer(index) {
        return this.layers[index];
    }
    
    /**
     * 设置图层可见性
     * @param {number} index - 图层索引
     * @param {boolean} visible - 是否可见
     */
    setLayerVisible(index, visible) {
        if (index >= 0 && index < this.layers.length) {
            this.layers[index].visible = visible;
            this.render();
        }
    }
    
    /**
     * 设置图层不透明度
     * @param {number} index - 图层索引
     * @param {number} opacity - 不透明度 (0-1)
     */
    setLayerOpacity(index, opacity) {
        if (index >= 0 && index < this.layers.length) {
            this.layers[index].opacity = Math.max(0, Math.min(1, opacity));
            this.render();
        }
    }
    
    /**
     * 重命名图层
     * @param {number} index - 图层索引
     * @param {string} name - 新名称
     */
    renameLayer(index, name) {
        if (index >= 0 && index < this.layers.length) {
            this.layers[index].name = name;
        }
    }
    
    /**
     * 移动图层
     * @param {number} fromIndex - 源索引
     * @param {number} toIndex - 目标索引
     */
    moveLayer(fromIndex, toIndex) {
        if (fromIndex >= 0 && fromIndex < this.layers.length &&
            toIndex >= 0 && toIndex < this.layers.length) {
            
            const layer = this.layers.splice(fromIndex, 1)[0];
            this.layers.splice(toIndex, 0, layer);
            
            // 调整当前图层索引
            if (this.currentLayerIndex === fromIndex) {
                this.currentLayerIndex = toIndex;
            } else if (this.currentLayerIndex > fromIndex && this.currentLayerIndex <= toIndex) {
                this.currentLayerIndex--;
            } else if (this.currentLayerIndex < fromIndex && this.currentLayerIndex >= toIndex) {
                this.currentLayerIndex++;
            }
            
            this.render();
        }
    }
    
    /**
     * 合并图层
     * @param {number} index1 - 第一个图层索引
     * @param {number} index2 - 第二个图层索引
     */
    mergeLayers(index1, index2) {
        if (index1 >= 0 && index1 < this.layers.length &&
            index2 >= 0 && index2 < this.layers.length &&
            index1 !== index2) {
            
            const layer1 = this.layers[index1];
            const layer2 = this.layers[index2];
            
            // 将layer2绘制到layer1上
            layer1.ctx.globalAlpha = layer2.opacity;
            layer1.ctx.drawImage(layer2.canvas, 0, 0);
            layer1.ctx.globalAlpha = 1.0;
            
            // 删除layer2
            this.removeLayer(Math.max(index1, index2));
            
            this.render();
        }
    }
    
    /**
     * 合并所有图层
     */
    mergeAllLayers() {
        if (this.layers.length > 1) {
            const baseLayer = this.layers[0];
            
            // 将所有图层绘制到基础图层
            for (let i = 1; i < this.layers.length; i++) {
                const layer = this.layers[i];
                if (layer.visible) {
                    baseLayer.ctx.globalAlpha = layer.opacity;
                    baseLayer.ctx.drawImage(layer.canvas, 0, 0);
                }
            }
            baseLayer.ctx.globalAlpha = 1.0;
            
            // 保留基础图层，删除其他图层
            this.layers = [baseLayer];
            this.currentLayerIndex = 0;
            
            this.render();
        }
    }
    
    /**
     * 创建图层画布
     * @returns {HTMLCanvasElement} 新的画布元素
     */
    createLayerCanvas() {
        const layerCanvas = document.createElement('canvas');
        layerCanvas.width = this.canvas.width;
        layerCanvas.height = this.canvas.height;
        
        const layerCtx = layerCanvas.getContext('2d');
        layerCtx.fillStyle = 'transparent';
        layerCtx.fillRect(0, 0, layerCanvas.width, layerCanvas.height);
        
        return layerCanvas;
    }
    
    /**
     * 渲染所有图层到主画布
     */
    render() {
        // 清空主画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 按顺序绘制可见图层
        this.layers.forEach(layer => {
            if (layer.visible) {
                this.ctx.globalAlpha = layer.opacity;
                this.ctx.drawImage(layer.canvas, 0, 0);
            }
        });
        
        // 恢复透明度
        this.ctx.globalAlpha = 1.0;
    }
    
    /**
     * 获取当前图层的绘图上下文
     * @returns {CanvasRenderingContext2D} 绘图上下文
     */
    getCurrentContext() {
        const layer = this.getCurrentLayer();
        return layer ? layer.ctx : null;
    }
    
    /**
     * 清空当前图层
     */
    clearCurrentLayer() {
        const layer = this.getCurrentLayer();
        if (layer) {
            layer.ctx.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
            this.render();
        }
    }
    
    /**
     * 清空指定图层
     * @param {number} index - 图层索引
     */
    clearLayer(index) {
        const layer = this.getLayer(index);
        if (layer) {
            layer.ctx.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
            this.render();
        }
    }
    
    /**
     * 获取图层数据URL
     * @param {number} index - 图层索引
     * @param {string} format - 图像格式
     * @returns {string} 数据URL
     */
    getLayerDataURL(index, format = 'image/png') {
        const layer = this.getLayer(index);
        return layer ? layer.canvas.toDataURL(format) : null;
    }
    
    /**
     * 获取合并后的图像数据URL
     * @param {string} format - 图像格式
     * @returns {string} 数据URL
     */
    getMergedDataURL(format = 'image/png') {
        // 先渲染到主画布
        this.render();
        return this.canvas.toDataURL(format);
    }
    
    /**
     * 导入图层图像
     * @param {number} index - 图层索引
     * @param {string} dataURL - 图像数据URL
     */
    importLayerImage(index, dataURL) {
        const layer = this.getLayer(index);
        if (layer) {
            const img = new Image();
            img.onload = () => {
                layer.ctx.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
                layer.ctx.drawImage(img, 0, 0);
                this.render();
            };
            img.src = dataURL;
        }
    }
}