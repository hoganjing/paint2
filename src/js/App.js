/**
 * 主应用类
 * 负责初始化和协调各个组件
 */
import { appState } from './core/AppState.js';
import { CanvasEngine } from './core/CanvasEngine.js';
import { ToolManager } from './core/ToolManager.js';
import { LayersPanel } from './components/LayersPanel.js';
import { PressureIndicator } from './components/PressureIndicator.js';

export class DrawingApp {
    constructor() {
        this.canvasEngine = null;
        this.toolManager = null;
        this.layersPanel = null;
        this.pressureIndicator = null;
        
        this.initializeApp();
    }
    
    /**
     * 初始化应用
     */
    initializeApp() {
        // 同步初始化基本组件
        this.setupCanvas();
        
        // 延迟设置UI，确保LayerManager已创建
        setTimeout(() => {
            this.setupUI();
            this.setupEventListeners();
            this.setupKeyboardShortcuts();
            
            this.log('应用初始化完成！');
            this.logSystemInfo();
        }, 100);
    }
    
    /**
     * 设置画布
     */
    setupCanvas() {
        const canvas = document.getElementById('drawingCanvas');
        if (!canvas) {
            throw new Error('找不到画布元素');
        }
        
        // 修复：正确创建CanvasEngine实例，只传递canvasId
        this.canvasEngine = new CanvasEngine('drawingCanvas');
        
        // 创建LayerManager（这是关键的修复）
        import('./core/LayerManager.js').then(({ LayerManager }) => {
            this.layerManager = new LayerManager('drawingCanvas');
            this.canvasEngine.setLayerManager(this.layerManager);
            
            // 然后创建ToolManager
            this.toolManager = new ToolManager(this.canvasEngine);
            // 更新CanvasEngine的toolManager引用
            this.canvasEngine.toolManager = this.toolManager;
            
            console.log('🎨 画布设置完成 - CanvasEngine、LayerManager和ToolManager已初始化');
        }).catch(error => {
            console.error('❌ 初始化失败:', error);
        });
        
        console.log('🎨 画布设置完成 - CanvasEngine、LayerManager和ToolManager已初始化');
    }
    
    /**
     * 设置UI组件
     */
    setupUI() {
        // 设置图层面板
        const layersContainer = document.getElementById('layersPanel');
        if (layersContainer) {
            this.layersPanel = new LayersPanel(layersContainer, this.canvasEngine.getLayerManager());
        }
        
        // 设置压力指示器
        const pressureContainer = document.getElementById('pressureIndicatorContainer');
        if (pressureContainer) {
            this.pressureIndicator = new PressureIndicator(pressureContainer);
        }
        
        // 初始化工具按钮状态
        this.updateToolButtons();
        
        // 初始化颜色选择器
        this.initializeColorPickers();
        
        // 初始化滑块控件
        this.initializeSliders();
    }
    
    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 工具选择
        document.querySelectorAll('[data-tool]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tool = e.target.closest('[data-tool]').dataset.tool;
                this.selectTool(tool);
            });
        });
        
        // 颜色选择
        document.querySelectorAll('[data-color]').forEach(swatch => {
            swatch.addEventListener('click', (e) => {
                const color = e.target.dataset.color;
                this.selectColor(color);
            });
        });
        
        // 自定义颜色
        const customColor = document.getElementById('customColor');
        if (customColor) {
            customColor.addEventListener('change', (e) => {
                this.selectColor(e.target.value);
            });
        }
        
        // 新建画布
        const newCanvasBtn = document.getElementById('newCanvas');
        if (newCanvasBtn) {
            newCanvasBtn.addEventListener('click', () => {
                this.newCanvas();
            });
        }
        
        // 保存画布
        const saveCanvasBtn = document.getElementById('saveCanvas');
        if (saveCanvasBtn) {
            saveCanvasBtn.addEventListener('click', () => {
                this.saveCanvas();
            });
        }
        
        // 压力测试
        const testPressureBtn = document.getElementById('testPressure');
        if (testPressureBtn) {
            testPressureBtn.addEventListener('click', () => {
                this.openPressureTest();
            });
        }
    }
    
    /**
     * 设置键盘快捷键
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // 防止在输入框中触发快捷键
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }
            
            // 工具快捷键
            const toolShortcuts = {
                'b': 'brush',
                'e': 'eraser'
            };
            
            if (toolShortcuts[e.key.toLowerCase()]) {
                e.preventDefault();
                this.selectTool(toolShortcuts[e.key.toLowerCase()]);
                return;
            }
            
            // 操作快捷键
            switch(e.key) {
                case 's':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.saveCanvas();
                    }
                    break;
                case 'n':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.newCanvas();
                    }
                    break;
                case 'l':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.addLayer();
                    }
                    break;
            }
        });
    }
    
    /**
     * 初始化颜色选择器
     */
    initializeColorPickers() {
        const colors = ['#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffffff'];
        this.selectColor(colors[0]);
    }
    
    /**
     * 初始化滑块控件
     */
    initializeSliders() {
        // 画笔大小滑块
        const brushSizeSlider = document.getElementById('brushSize');
        const brushSizeValue = document.getElementById('brushSizeValue');
        
        if (brushSizeSlider && brushSizeValue) {
            brushSizeSlider.addEventListener('input', (e) => {
                const size = parseInt(e.target.value);
                appState.set('brushSize', size);
                brushSizeValue.textContent = `${size}px`;
            });
            
            // 设置初始值
            brushSizeSlider.value = appState.get('brushSize');
            brushSizeValue.textContent = `${appState.get('brushSize')}px`;
        }
        
        // 硬度滑块
        const hardnessSlider = document.getElementById('hardness');
        const hardnessValue = document.getElementById('hardnessValue');
        
        if (hardnessSlider && hardnessValue) {
            hardnessSlider.addEventListener('input', (e) => {
                const hardness = parseInt(e.target.value);
                appState.set('hardness', hardness);
                hardnessValue.textContent = `${hardness}%`;
            });
            
            // 设置初始值
            hardnessSlider.value = appState.get('hardness');
            hardnessValue.textContent = `${appState.get('hardness')}%`;
        }
    }
    
    /**
     * 选择工具
     */
    selectTool(tool) {
        appState.set('currentTool', tool);
        this.updateToolButtons();
    }
    
    /**
     * 选择颜色
     */
    selectColor(color) {
        appState.set('currentColor', color);
        
        // 更新颜色选择器UI
        document.querySelectorAll('[data-color]').forEach(swatch => {
            swatch.classList.toggle('active', swatch.dataset.color === color);
        });
        
        // 更新自定义颜色选择器
        const customColor = document.getElementById('customColor');
        if (customColor) {
            customColor.value = color;
        }
        
        // 更新状态栏
        const currentColor = document.getElementById('currentColor');
        if (currentColor) {
            currentColor.textContent = `颜色: ${color}`;
        }
    }
    
    /**
     * 更新工具按钮状态
     */
    updateToolButtons() {
        const currentTool = appState.get('currentTool');
        
        document.querySelectorAll('[data-tool]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === currentTool);
        });
        
        // 更新状态栏
        const currentToolElement = document.getElementById('currentTool');
        if (currentToolElement) {
            const toolNames = {
                'brush': '画笔',
                'eraser': '橡皮擦'
            };
            currentToolElement.textContent = `当前工具: ${toolNames[currentTool] || currentTool}`;
        }
    }
    
    /**
     * 新建画布
     */
    newCanvas() {
        if (confirm('确定要清空当前画布吗？')) {
            this.canvasEngine.clearCanvas();
        }
    }
    
    /**
     * 保存画布
     */
    saveCanvas() {
        this.canvasEngine.exportCanvas();
    }
    
    /**
     * 打开压力测试
     */
    openPressureTest() {
        window.open('pressure-test.html', '_blank');
    }
    
    /**
     * 添加图层
     */
    addLayer() {
        if (this.layersPanel) {
            this.layersPanel.addLayer();
        }
    }
    
    /**
     * 记录日志
     */
    log(message) {
        if (appState.get('debugMode')) {
            console.log(`🎨 ${message}`);
        }
    }
    
    /**
     * 记录系统信息
     */
    logSystemInfo() {
        this.log('系统信息:');
        
        if (window.PointerEvent) {
            this.log('✓ PointerEvent支持已启用');
        } else {
            this.log('✗ PointerEvent不受支持');
        }
        
        this.log('支持的功能:');
        this.log('- 数位板压力感应');
        this.log('- 图层系统');
        this.log('- 画笔和橡皮擦工具');
        this.log('- PNG格式导出');
        this.log('快捷键: B-画笔, E-橡皮擦, Ctrl+S-保存, Ctrl+N-新建, Ctrl+L-添加图层');
    }
}