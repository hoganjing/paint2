/**
 * 橡皮擦工具
 * 实现橡皮擦功能
 */
import { appState } from '../core/AppState.js';

export class EraserTool {
    constructor(canvasEngine) {
        this.canvasEngine = canvasEngine;
        this.layerManager = canvasEngine.getLayerManager();
        this.originalCompositeOperation = null;
    }

    /**
     * 激活工具
     */
    activate() {
        appState.set('currentTool', 'eraser');
        this.canvasEngine.updateCursor('eraser');
        
        // 保存原始的合成操作
        const ctx = this.layerManager.getCurrentContext();
        if (ctx) {
            this.originalCompositeOperation = ctx.globalCompositeOperation;
            ctx.globalCompositeOperation = 'destination-out';
        }
    }

    /**
     * 取消激活
     */
    deactivate() {
        // 恢复原始的合成操作
        const ctx = this.layerManager.getCurrentContext();
        if (ctx && this.originalCompositeOperation) {
            ctx.globalCompositeOperation = this.originalCompositeOperation;
        }
    }

    /**
     * 处理鼠标按下事件
     */
    handleMouseDown(e) {
        const coords = this.canvasEngine.getCanvasCoordinates(e);
        this.canvasEngine.startDrawing(coords.x, coords.y);
    }

    /**
     * 处理鼠标移动事件
     */
    handleMouseMove(e) {
        if (!appState.get('isDrawing')) return;
        
        const coords = this.canvasEngine.getCanvasCoordinates(e);
        this.canvasEngine.draw(coords.x, coords.y);
    }

    /**
     * 处理鼠标释放事件
     */
    handleMouseUp(e) {
        this.canvasEngine.stopDrawing();
    }

    /**
     * 设置橡皮擦大小
     */
    setSize(size) {
        appState.set('brushSize', size);
    }
}