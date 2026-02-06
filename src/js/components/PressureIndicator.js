/**
 * 压力指示器组件
 * 显示当前压力感应状态
 */
import { appState } from '../core/AppState.js';

export class PressureIndicator {
    constructor(container) {
        this.container = container;
        this.setupIndicator();
        this.bindStateListeners();
    }

    /**
     * 设置指示器
     */
    setupIndicator() {
        this.container.innerHTML = `
            <div class="bg-gray-100 rounded-lg p-3 text-center">
                <div id="pressureIndicator" class="w-16 h-16 mx-auto bg-gray-300 rounded-full mb-2 transition-all duration-150 flex items-center justify-center relative">
                    <span id="pressureIndicatorText" class="text-sm font-bold text-white">0%</span>
                </div>
                <p id="pressureStatus" class="text-sm text-gray-600">准备就绪</p>
                <p id="pressureDebug" class="text-xs text-gray-400 mt-1">压力值: 0, 线宽: 8px</p>
            </div>
        `;

        this.indicator = this.container.querySelector('#pressureIndicator');
        this.indicatorText = this.container.querySelector('#pressureIndicatorText');
        this.statusText = this.container.querySelector('#pressureStatus');
        this.debugText = this.container.querySelector('#pressureDebug');
    }

    /**
     * 绑定状态监听器
     */
    bindStateListeners() {
        // 监听压力值变化
        appState.on('currentPressure', (pressure) => {
            this.updatePressureDisplay(pressure);
        });

        // 监听压力支持状态
        appState.on('pressureSupported', (supported) => {
            this.updateSupportStatus(supported);
        });

        // 监听笔刷大小变化
        appState.on('brushSize', () => {
            this.updatePressureDisplay(appState.get('currentPressure'));
        });
    }

    /**
     * 更新压力显示
     */
    updatePressureDisplay(pressure) {
        const pressurePercent = Math.round(pressure * 100);
        const brushSize = appState.get('brushSize');
        
        // 计算有效线条宽度
        const minSize = brushSize * 0.3;
        const maxSize = brushSize * 3.0;
        const effectiveSize = minSize + (maxSize - minSize) * pressure;

        // 更新指示器大小和颜色 - 使用transform避免影响布局
        const scale = 1 + (pressurePercent * 0.01); // 1.0 到 2.0 的缩放
        this.indicator.style.transform = `scale(${scale})`;
        this.indicator.style.transformOrigin = 'center center';

        // 根据压力值设置颜色（从蓝色到红色）
        const hue = 200 - (pressurePercent * 1.5); // 200° (蓝色) 到 50° (红色)
        this.indicator.style.backgroundColor = `hsl(${hue}, 100%, 50%)`;

        // 指示器文本
        this.indicatorText.textContent = `${pressurePercent}%`;
        this.indicatorText.style.color = pressurePercent > 50 ? '#ffffff' : '#000000';

        // 调试信息
        this.debugText.textContent = `压力值: ${pressure.toFixed(2)}, 线宽: ${effectiveSize.toFixed(1)}px`;

        // 记录调试信息
        if (appState.get('debugMode') && pressure > 0) {
            console.log(`🎨 压力: ${pressurePercent}%, 线宽: ${effectiveSize.toFixed(1)}px`);
        }
    }

    /**
     * 更新支持状态
     */
    updateSupportStatus(supported) {
        if (supported) {
            this.statusText.textContent = '压力感应已启用';
            this.statusText.className = 'text-sm text-green-600';
        } else {
            this.statusText.textContent = '未检测到压力支持';
            this.statusText.className = 'text-sm text-gray-600';
        }
    }
}