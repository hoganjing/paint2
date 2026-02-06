/**
 * 图层面板组件
 * 负责显示和管理图层
 */
import { appState } from '../core/AppState.js';

export class LayersPanel {
    constructor(container, layerManager) {
        this.container = container;
        this.layerManager = layerManager;
        
        this.setupPanel();
        this.bindEvents();
        this.updateLayersList();
    }
    
    /**
     * 设置面板
     */
    setupPanel() {
        this.container.innerHTML = `
            <div class="space-y-4">
                <div class="flex items-center justify-between">
                    <h3 class="text-sm font-semibold text-gray-500 uppercase tracking-wider">图层</h3>
                    <div class="flex space-x-1">
                        <button class="layer-btn p-1 hover:bg-gray-200 rounded" data-action="add" title="添加图层">
                            <i class="fa fa-plus text-xs"></i>
                        </button>
                        <button class="layer-btn p-1 hover:bg-gray-200 rounded" data-action="merge" title="合并图层">
                            <i class="fa fa-object-group text-xs"></i>
                        </button>
                    </div>
                </div>
                
                <div id="layersList" class="space-y-1 max-h-64 overflow-y-auto">
                    <!-- 图层列表将在这里动态生成 -->
                </div>
                
                <div class="pt-2 border-t border-gray-200">
                    <div class="flex items-center space-x-2 text-xs text-gray-500">
                        <i class="fa fa-info-circle"></i>
                        <span>当前图层: <span id="currentLayerName">背景</span></span>
                    </div>
                </div>
            </div>
        `;
        
        this.layersList = this.container.querySelector('#layersList');
        this.currentLayerName = this.container.querySelector('#currentLayerName');
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 添加图层按钮
        this.container.querySelector('[data-action="add"]').addEventListener('click', () => {
            this.addLayer();
        });
        
        // 合并图层按钮
        this.container.querySelector('[data-action="merge"]').addEventListener('click', () => {
            this.mergeLayers();
        });
    }
    
    /**
     * 更新图层列表
     */
    updateLayersList() {
        const layers = this.layerManager.layers;
        const currentIndex = this.layerManager.currentLayerIndex;
        
        this.layersList.innerHTML = '';
        
        // 反向显示图层（顶部图层显示在最上面）
        for (let i = layers.length - 1; i >= 0; i--) {
            const layer = layers[i];
            const isCurrent = i === currentIndex;
            
            const layerElement = this.createLayerElement(layer, i, isCurrent);
            this.layersList.appendChild(layerElement);
        }
        
        // 更新当前图层名称显示
        if (layers[currentIndex]) {
            this.currentLayerName.textContent = layers[currentIndex].name;
        }
    }
    
    /**
     * 创建图层元素
     */
    createLayerElement(layer, index, isCurrent) {
        const layerElement = document.createElement('div');
        layerElement.className = `flex items-center p-1.5 rounded text-sm ${isCurrent ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-100'}`;
        layerElement.dataset.layerIndex = index;
        
        layerElement.innerHTML = `
            <div class="flex items-center space-x-1.5 flex-1">
                <button class="layer-visibility p-1 rounded hover:bg-gray-200" data-layer-index="${index}">
                    <i class="fa ${layer.visible ? 'fa-eye' : 'fa-eye-slash'} text-gray-600"></i>
                </button>
                
                <div class="flex-1 min-w-0">
                    <div class="flex items-center space-x-1">
                        <span class="layer-name truncate ${layer.locked ? 'text-gray-400' : 'text-gray-800'}" 
                              data-layer-index="${index}" 
                              title="${layer.name}">
                            ${layer.name}
                        </span>
                        ${layer.locked ? '<i class="fa fa-lock text-gray-400 text-xs"></i>' : ''}
                    </div>
                </div>
                
                <div class="flex items-center space-x-1">
                    <div class="w-8 h-4 bg-gray-200 rounded overflow-hidden">
                        <div class="h-full bg-blue-500" style="width: ${layer.opacity * 100}%"></div>
                    </div>
                    
                    <div class="flex space-x-0.5">
                        <button class="layer-action p-0.5 rounded hover:bg-gray-200" data-action="duplicate" data-layer-index="${index}" title="复制图层">
                            <i class="fa fa-clone text-xs text-gray-500"></i>
                        </button>
                        <button class="layer-action p-0.5 rounded hover:bg-gray-200" data-action="delete" data-layer-index="${index}" title="删除图层">
                            <i class="fa fa-trash text-xs text-gray-500"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // 图层点击事件（选择图层）
        layerElement.addEventListener('click', (e) => {
            // 如果点击的是操作按钮，不选择图层
            if (e.target.closest('.layer-action') || e.target.closest('.layer-visibility')) {
                return;
            }
            
            this.selectLayer(index);
        });
        
        // 图层名称双击事件（重命名）
        const layerName = layerElement.querySelector('.layer-name');
        layerName.addEventListener('dblclick', () => {
            this.renameLayer(index);
        });
        
        // 可见性切换
        const visibilityBtn = layerElement.querySelector('.layer-visibility');
        visibilityBtn.addEventListener('click', () => {
            this.toggleLayerVisibility(index);
        });
        
        // 操作按钮事件
        layerElement.querySelectorAll('.layer-action').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                this.handleLayerAction(action, index);
            });
        });
        
        return layerElement;
    }
    
    /**
     * 选择图层
     */
    selectLayer(index) {
        this.layerManager.selectLayer(index);
        this.updateLayersList();
    }
    
    /**
     * 添加图层
     */
    addLayer() {
        const layerCount = this.layerManager.layers.length;
        const layerName = `图层 ${layerCount}`;
        this.layerManager.addLayer(layerName);
        this.updateLayersList();
    }
    
    /**
     * 删除图层
     */
    deleteLayer(index) {
        if (this.layerManager.layers.length <= 1) {
            alert('不能删除唯一的图层！');
            return;
        }
        
        if (confirm('确定要删除这个图层吗？')) {
            this.layerManager.removeLayer(index);
            this.updateLayersList();
        }
    }
    
    /**
     * 重命名图层
     */
    renameLayer(index) {
        const layer = this.layerManager.getLayer(index);
        if (!layer) return;
        
        const newName = prompt('请输入新的图层名称:', layer.name);
        if (newName && newName.trim()) {
            this.layerManager.renameLayer(index, newName.trim());
            this.updateLayersList();
        }
    }
    
    /**
     * 切换图层可见性
     */
    toggleLayerVisibility(index) {
        const layer = this.layerManager.getLayer(index);
        if (layer) {
            this.layerManager.setLayerVisible(index, !layer.visible);
            this.updateLayersList();
        }
    }
    
    /**
     * 复制图层
     */
    duplicateLayer(index) {
        const layer = this.layerManager.getLayer(index);
        if (!layer) return;
        
        const newLayerIndex = this.layerManager.addLayer(`${layer.name} 副本`);
        const newLayer = this.layerManager.getLayer(newLayerIndex);
        
        // 复制图层内容
        newLayer.ctx.drawImage(layer.canvas, 0, 0);
        newLayer.opacity = layer.opacity;
        newLayer.visible = layer.visible;
        
        this.layerManager.render();
        this.updateLayersList();
    }
    
    /**
     * 合并图层
     */
    mergeLayers() {
        const layers = this.layerManager.layers;
        if (layers.length <= 1) {
            alert('没有可合并的图层！');
            return;
        }
        
        if (confirm('确定要合并所有图层吗？此操作无法撤销。')) {
            this.layerManager.mergeAllLayers();
            this.updateLayersList();
        }
    }
    
    /**
     * 处理图层操作
     */
    handleLayerAction(action, index) {
        switch (action) {
            case 'delete':
                this.deleteLayer(index);
                break;
            case 'duplicate':
                this.duplicateLayer(index);
                break;
            default:
                break;
        }
    }
    
    /**
     * 刷新面板
     */
    refresh() {
        this.updateLayersList();
    }
}