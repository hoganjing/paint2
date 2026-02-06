/**
 * 应用状态管理
 * 负责管理整个应用的状态数据
 */
export class AppState {
    constructor() {
        this.state = {
            // 工具相关
            currentTool: 'brush',
            currentColor: '#000000',
            brushSize: 8,
            hardness: 80,
            pressureSensitivity: 15,
            
            // 绘图状态
            isDrawing: false,
            currentPressure: 0,
            pressureSupported: false,
            
            // 画布状态
            zoom: 1,
            pan: { x: 0, y: 0 },
            
            // 图层相关
            currentLayerIndex: 0,
            layers: [],
            
            // 历史记录
            history: [],
            historyIndex: -1,
            
            // 调试模式
            debugMode: true
        };
        
        this.listeners = new Map();
    }
    
    // 获取状态
    get(key) {
        return key ? this.state[key] : { ...this.state };
    }
    
    // 设置状态
    set(key, value) {
        if (typeof key === 'object') {
            // 批量更新
            Object.assign(this.state, key);
            // 触发所有相关监听器
            Object.keys(key).forEach(k => this.notifyListeners(k));
        } else {
            // 单个更新
            this.state[key] = value;
            this.notifyListeners(key);
        }
    }
    
    // 添加状态监听器
    on(key, callback) {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, []);
        }
        this.listeners.get(key).push(callback);
    }
    
    // 移除状态监听器
    off(key, callback) {
        if (this.listeners.has(key)) {
            const callbacks = this.listeners.get(key);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }
    
    // 通知监听器
    notifyListeners(key) {
        if (this.listeners.has(key)) {
            this.listeners.get(key).forEach(callback => {
                callback(this.state[key], this.state);
            });
        }
        
        // 通知全局监听器
        if (this.listeners.has('*')) {
            this.listeners.get('*').forEach(callback => {
                callback(key, this.state[key], this.state);
            });
        }
    }
    
    // 重置状态
    reset() {
        this.state = {
            currentTool: 'brush',
            currentColor: '#000000',
            brushSize: 8,
            hardness: 80,
            isDrawing: false,
            currentPressure: 0,
            pressureSupported: false,
            zoom: 1,
            pan: { x: 0, y: 0 },
            currentLayerIndex: 0,
            layers: [],
            history: [],
            historyIndex: -1,
            debugMode: this.state.debugMode
        };
        
        // 通知所有监听器
        this.notifyListeners('*');
    }
}

// 导出单例实例
export const appState = new AppState();