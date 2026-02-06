/**
 * 画笔工具
 * 实现基本的画笔功能
 */
import { appState } from '../core/AppState.js';

export class BrushTool {
    constructor(canvasEngine) {
        this.canvasEngine = canvasEngine;
        this.layerManager = canvasEngine.getLayerManager();
    }

    /**
     * 激活工具
     */
    activate() {
        appState.set('currentTool', 'brush');
        this.canvasEngine.updateCursor('brush');
    }

    /**
     * 取消激活
     */
    deactivate() {
        // 画笔工具不需要特殊的清理操作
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
     * 设置画笔大小
     */
    setSize(size) {
        appState.set('brushSize', size);
    }

    /**
     * 设置画笔颜色
     */
    setColor(color) {
        appState.set('currentColor', color);
    }

    /**
     * 设置画笔硬度
     */
    setHardness(hardness) {
        appState.set('hardness', hardness);
    }
}