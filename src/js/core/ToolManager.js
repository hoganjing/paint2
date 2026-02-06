/**
 * 工具管理器
 * 负责管理各种绘图工具
 */
import { BrushTool } from '../tools/BrushTool.js';
import { EraserTool } from '../tools/EraserTool.js';
import { appState } from './AppState.js';

export class ToolManager {
    constructor(canvasEngine) {
        this.canvasEngine = canvasEngine;
        this.currentTool = null;
        this.tools = {};
        
        this.initializeTools();
        this.setupEventListeners();
    }
    
    /**
     * 初始化工具
     */
    initializeTools() {
        this.tools = {
            'brush': new BrushTool(this.canvasEngine),
            'eraser': new EraserTool(this.canvasEngine)
        };
        
        // 默认激活画笔工具
        this.activateTool('brush');
    }
    
    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 监听工具变化
        appState.on('currentTool', (toolName) => {
            this.activateTool(toolName);
        });
    }
    
    /**
     * 激活工具
     */
    activateTool(toolName) {
        if (!this.tools[toolName]) {
            console.warn(`工具 ${toolName} 不存在`);
            return;
        }
        
        // 取消激活当前工具
        if (this.currentTool) {
            this.currentTool.deactivate();
        }
        
        // 激活新工具
        this.currentTool = this.tools[toolName];
        this.currentTool.activate();
        
        console.log(`🎨 激活工具: ${toolName}`);
    }
    
    /**
     * 获取当前工具
     */
    getCurrentTool() {
        return this.currentTool;
    }
    
    /**
     * 获取工具
     */
    getTool(toolName) {
        return this.tools[toolName];
    }
    
    /**
     * 注册新工具
     */
    registerTool(toolName, toolInstance) {
        this.tools[toolName] = toolInstance;
    }
    
    /**
     * 处理鼠标事件
     */
    handleMouseEvent(eventName, e) {
        if (this.currentTool && typeof this.currentTool[`handle${eventName}`] === 'function') {
            this.currentTool[`handle${eventName}`](e);
        }
    }
}