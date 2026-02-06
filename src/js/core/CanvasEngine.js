import appState from './AppState.js';

/**
 * 画布引擎类
 * 负责处理画布的渲染和交互
 */
class CanvasEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.layerManager = null;
        this.toolManager = null;
        this.isInitialized = false;
        
        // 画布尺寸 - 增大画布区域
        this.canvasWidth = 1200;
        this.canvasHeight = 800;
        
        // 压力处理参数
        this.pressureConfig = {
            minPressure: 0.05,      // 最小压力阈值
            pressureHoldTime: 100,  // 压力保持时间(ms)
            pressureDecay: 0.95,    // 压力衰减因子
            maxPressureHold: 5      // 最大压力保持次数
        };
        
        // 状态管理
        this.isDrawing = false;
        this.lastPressure = 0;
        this.pressureHoldCount = 0;
        this.lastDrawTime = 0;
        this.lastDrawPoint = null;
        
        this.init();
    }
    
    /**
     * 初始化画布引擎
     */
    init() {
        if (!this.canvas) {
            console.error('❌ 找不到画布元素:', this.canvasId);
            return;
        }
        
        this.setupCanvas();
        this.bindEvents();
        this.isInitialized = true;
        
        console.log('🎨 画布引擎初始化完成');
        console.log('⚙️  压力配置:', this.pressureConfig);
    }
    
    /**
     * 设置画布
     */
    setupCanvas() {
        // 设置画布尺寸
        this.canvas.width = this.canvasWidth;
        this.canvas.height = this.canvasHeight;
        
        // 设置画布样式
        this.canvas.style.border = '1px solid #ddd';
        this.canvas.style.cursor = 'crosshair';
        this.canvas.style.display = 'block';
        
        // 设置初始样式
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = 2;
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        if (!this.canvas) return;
        
        // 支持触摸设备
        this.canvas.style.touchAction = 'none';
        
        // 指针事件
        if (window.PointerEvent) {
            this.canvas.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
            this.canvas.addEventListener('pointermove', (e) => this.handlePointerMove(e));
            this.canvas.addEventListener('pointerup', (e) => this.handlePointerUp(e));
            this.canvas.addEventListener('pointerleave', (e) => this.handlePointerUp(e));
            this.canvas.addEventListener('pointercancel', (e) => this.handlePointerUp(e));
            
            console.log('🎯 已启用PointerEvent事件监听');
        } else {
            // 回退到鼠标事件
            this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
            this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
            this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
            this.canvas.addEventListener('mouseleave', (e) => this.handleMouseUp(e));
            
            console.log('🎯 已启用MouseEvent事件监听');
        }
        
        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }
    
    /**
     * 设置图层管理器
     */
    setLayerManager(layerManager) {
        this.layerManager = layerManager;
    }
    
    /**
     * 设置工具管理器
     */
    setToolManager(toolManager) {
        this.toolManager = toolManager;
    }
    
    /**
     * 获取画布坐标
     */
    getCanvasCoordinates(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
        const y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
        return { x, y };
    }
    
    /**
     * 简化的压力处理函数
     */
    processPressure(rawPressure, deviceType) {
        let processedPressure = rawPressure;
        
        // 对于手写笔设备
        if (deviceType === 'pen') {
            console.log(`🎨 处理手写笔压力 - 原始压力: ${rawPressure.toFixed(3)}, 设备: ${deviceType}`);
            
            // 只在有真实压力时才处理
            if (rawPressure > 0) {
                this.pressureHoldCount = 0;
                this.lastPressure = rawPressure;
                processedPressure = rawPressure;
                console.log(`🎨 手写笔真实压力: ${rawPressure.toFixed(3)}`);
            } else {
                // 压力为0时，快速衰减
                if (this.lastPressure > 0) {
                    this.pressureHoldCount++;
                    if (this.pressureHoldCount <= 2) { // 只保持2帧
                        processedPressure = this.lastPressure * 0.5;
                        console.log(`🎨 压力保持 #${this.pressureHoldCount}: ${processedPressure.toFixed(3)}`);
                    } else {
                        processedPressure = 0;
                        this.pressureHoldCount = 0;
                        this.lastPressure = 0;
                        console.log(`🎨 压力归零`);
                    }
                } else {
                    processedPressure = 0;
                }
            }
            
            // 只有在有压力时才应用最小阈值
            if (processedPressure > 0) {
                processedPressure = Math.max(processedPressure, this.pressureConfig.minPressure);
            }
            console.log(`🎨 处理后压力: ${processedPressure.toFixed(3)}`);
        } else {
            // 非手写笔设备
            processedPressure = 1;
            console.log(`🎨 非手写笔设备压力: ${processedPressure}`);
        }
        
        return processedPressure;
    }
    
    /**
     * 处理指针按下事件
     */
    handlePointerDown(e) {
        e.preventDefault();
        
        const deviceType = e.pointerType || 'unknown';
        const coords = this.getCanvasCoordinates(e);
        const rawPressure = e.pressure !== undefined ? e.pressure : 1;
        
        console.log(`🎨 指针按下 - 设备: ${deviceType}, 原始压力: ${rawPressure.toFixed(3)}, 坐标: (${Math.round(coords.x)}, ${Math.round(coords.y)})`);
        
        // 处理压力值
        const processedPressure = this.processPressure(rawPressure, deviceType);
        
        // 更新应用状态
        appState.set('pressureSupported', e.pressure !== undefined);
        appState.set('currentPressure', processedPressure);
        appState.set('currentDeviceType', deviceType);
        
        // 开始绘制
        this.startDrawing(coords.x, coords.y, processedPressure);
    }
    
    /**
     * 处理指针移动事件
     */
    handlePointerMove(e) {
        e.preventDefault();
        
        const deviceType = e.pointerType || 'unknown';
        const coords = this.getCanvasCoordinates(e);
        const rawPressure = e.pressure !== undefined ? e.pressure : 0;
        
        // 处理压力值
        const processedPressure = this.processPressure(rawPressure, deviceType);
        
        // 更新应用状态
        appState.set('currentPressure', processedPressure);
        
        // 检查是否应该绘制
        const shouldDraw = processedPressure > 0;
        
        console.log(`🎨 指针移动 - 设备: ${deviceType}, 压力: ${processedPressure.toFixed(3)}, 坐标: (${Math.round(coords.x)}, ${Math.round(coords.y)})`);
        
        if (shouldDraw) {
            this.draw(coords.x, coords.y, processedPressure);
        } else {
            this.updateCoordinatesDisplay(coords.x, coords.y);
        }
    }
    
    /**
     * 处理指针释放事件
     */
    handlePointerUp(e) {
        e.preventDefault();
        
        const deviceType = e.pointerType || 'unknown';
        console.log(`🎨 指针释放 - 设备: ${deviceType}`);
        
        // 停止绘制
        this.stopDrawing();
        
        // 重置压力相关状态
        setTimeout(() => {
            this.lastPressure = 0;
            this.pressureHoldCount = 0;
            appState.set('currentPressure', 0);
        }, this.pressureConfig.pressureHoldTime);
    }
    
    /**
     * 处理鼠标按下事件
     */
    handleMouseDown(e) {
        e.preventDefault();
        
        const coords = this.getCanvasCoordinates(e);
        const deviceType = 'mouse';
        
        appState.set('currentPressure', 1.0);
        appState.set('currentDeviceType', deviceType);
        
        this.startDrawing(coords.x, coords.y, 1.0);
    }
    
    /**
     * 处理鼠标移动事件
     */
    handleMouseMove(e) {
        e.preventDefault();
        
        const coords = this.getCanvasCoordinates(e);
        
        if (this.isDrawing) {
            this.draw(coords.x, coords.y, 1.0);
        } else {
            this.updateCoordinatesDisplay(coords.x, coords.y);
        }
    }
    
    /**
     * 处理鼠标释放事件
     */
    handleMouseUp(e) {
        e.preventDefault();
        this.stopDrawing();
    }
    
    /**
     * 处理键盘事件
     */
    handleKeyDown(e) {
        // 撤销 (Ctrl+Z)
        if (e.ctrlKey && e.key === 'z') {
            e.preventDefault();
            this.undo();
        }
        
        // 重做 (Ctrl+Y)
        if (e.ctrlKey && e.key === 'y') {
            e.preventDefault();
            this.redo();
        }
        
        // 清空画布 (Ctrl+Shift+Z)
        if (e.ctrlKey && e.shiftKey && e.key === 'Z') {
            e.preventDefault();
            this.clearCanvas();
        }
    }
    
    /**
     * 开始绘制
     */
    startDrawing(x, y, pressure = 1) {
        this.isDrawing = true;
        this.lastDrawPoint = { x, y, pressure };
        this.lastDrawTime = Date.now();
        
        // 直接在CanvasEngine中设置绘制路径起点
        const ctx = this.layerManager.getCurrentContext();
        if (ctx) {
            // 启用压感效果：根据压力值动态调整线条宽度
            const baseWidth = appState.get('brushSize') || 2;
            const pressureMultiplier = appState.get('pressureSensitivity') || 10;
            ctx.lineWidth = baseWidth + (pressure * pressureMultiplier);
            ctx.strokeStyle = appState.get('currentColor') || '#000000';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            // 开始新的路径并移动到起点
            ctx.beginPath();
            ctx.moveTo(x, y);
            
            console.log(`🎨 开始绘制路径 - 起点: (${Math.round(x)}, ${Math.round(y)})`);
        }
        
        // 通知工具管理器开始绘制
        if (this.toolManager) {
            this.toolManager.startDrawing(x, y, pressure);
        }
        
        console.log(`🎨 开始绘制 - 压力: ${pressure.toFixed(3)}, 坐标: (${Math.round(x)}, ${Math.round(y)})`);
    }
    
    /**
     * 绘制
     */
    draw(x, y, pressure = 1) {
        if (!this.isDrawing) {
            // 如果不在绘制状态但有压力，开始新的绘制
            if (pressure > 0) {
                this.startDrawing(x, y, pressure);
                return;
            }
            return;
        }
        
        // 计算时间差，避免过于频繁的绘制
        const currentTime = Date.now();
        const timeDiff = currentTime - this.lastDrawTime;
        
        // 限制绘制频率，避免性能问题
        if (timeDiff < 5) { // 每5ms最多绘制一次
            return;
        }
        
        // 直接在CanvasEngine中处理绘制
        const ctx = this.layerManager.getCurrentContext();
        if (ctx) {
            // 启用压感效果：根据压力值动态调整线条宽度
            const baseWidth = appState.get('brushSize') || 2;
            const pressureMultiplier = appState.get('pressureSensitivity') || 10;
            ctx.lineWidth = baseWidth + (pressure * pressureMultiplier); // 压力影响线条粗细
            ctx.strokeStyle = appState.get('currentColor') || '#000000';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            // 绘制线条
            ctx.lineTo(x, y);
            ctx.stroke();
            
            console.log(`🎨 绘制线条 - 压力: ${pressure.toFixed(3)}, 固定线条宽度: ${ctx.lineWidth}, 坐标: (${Math.round(x)}, ${Math.round(y)})`);
        }
        
        this.lastDrawPoint = { x, y, pressure };
        this.lastDrawTime = currentTime;
    }
    
    /**
     * 停止绘制
     */
    stopDrawing() {
        if (this.isDrawing) {
            this.isDrawing = false;
            
            // 通知工具管理器停止绘制
            if (this.toolManager) {
                this.toolManager.stopDrawing();
            }
            
            console.log('🎨 停止绘制');
        }
    }
    
    /**
     * 更新坐标显示
     */
    updateCoordinatesDisplay(x, y) {
        const coordsDisplay = document.getElementById('coordinates-display');
        if (coordsDisplay) {
            coordsDisplay.textContent = `坐标: (${Math.round(x)}, ${Math.round(y)})`;
        }
    }
    
    /**
     * 清空画布
     */
    clearCanvas() {
        if (this.layerManager) {
            this.layerManager.clearCurrentLayer();
        }
    }
    
    /**
     * 撤销
     */
    undo() {
        if (this.layerManager) {
            this.layerManager.undo();
        }
    }
    
    /**
     * 重做
     */
    redo() {
        if (this.layerManager) {
            this.layerManager.redo();
        }
    }
    
    /**
     * 调整画布尺寸
     */
    resizeCanvas(width, height) {
        this.canvasWidth = width;
        this.canvasHeight = height;
        this.canvas.width = width;
        this.canvas.height = height;
        
        // 重新渲染所有图层
        if (this.layerManager) {
            this.layerManager.resize(width, height);
        }
    }
    
    /**
     * 设置压力配置
     */
    setPressureConfig(config) {
        this.pressureConfig = { ...this.pressureConfig, ...config };
        console.log('⚙️ 更新压力配置:', this.pressureConfig);
    }
    
    /**
     * 获取压力配置
     */
    getPressureConfig() {
        return { ...this.pressureConfig };
    }
    
    /**
     * 获取图层管理器
     */
    getLayerManager() {
        return this.layerManager;
    }
    
    /**
     * 获取工具管理器
     */
    getToolManager() {
        return this.toolManager;
    }
    
    /**
     * 获取画布
     */
    getCanvas() {
        return this.canvas;
    }
    
    /**
     * 获取画布上下文
     */
    getContext() {
        return this.ctx;
    }
    
    /**
     * 销毁画布引擎
     */
    destroy() {
        if (this.canvas) {
            this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
            this.canvas.removeEventListener('pointermove', this.handlePointerMove);
            this.canvas.removeEventListener('pointerup', this.handlePointerUp);
            this.canvas.removeEventListener('pointerleave', this.handlePointerUp);
            this.canvas.removeEventListener('pointercancel', this.handlePointerUp);
            
            this.canvas.removeEventListener('mousedown', this.handleMouseDown);
            this.canvas.removeEventListener('mousemove', this.handleMouseMove);
            this.canvas.removeEventListener('mouseup', this.handleMouseUp);
            this.canvas.removeEventListener('mouseleave', this.handleMouseUp);
        }
        
        document.removeEventListener('keydown', this.handleKeyDown);
        
        console.log('🎨 画布引擎已销毁');
    }
}

export default CanvasEngine;