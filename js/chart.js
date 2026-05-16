class ChartRenderer {
    constructor() {
        this.colors = {
            primary: '#3b82f6',
            secondary: '#60a5fa',
            success: '#22c55e',
            danger: '#ef4444',
            warning: '#f59e0b',
            purple: '#a855f7',
            pink: '#ec4899'
        };
        
        this.fundColors = [
            '#3b82f6',
            '#22c55e',
            '#f59e0b',
            '#a855f7',
            '#ec4899',
            '#06b6d4',
            '#84cc16'
        ];
        
        this.gridColor = 'rgba(255, 255, 255, 0.05)';
        this.textColor = '#9ca3af';
    }

    drawPerformanceChart(canvasId, data, timeRange) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        
        canvas.width = rect.width * 2;
        canvas.height = rect.height * 2;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        
        ctx.scale(2, 2);
        
        const width = rect.width;
        const height = rect.height;
        const padding = { top: 40, right: 60, bottom: 60, left: 80 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        
        ctx.fillStyle = 'transparent';
        ctx.fillRect(0, 0, width, height);
        
        this.drawGrid(ctx, padding, chartWidth, chartHeight);
        this.drawLabels(ctx, data, padding, chartWidth, chartHeight);
        
        data.datasets.forEach((dataset, index) => {
            this.drawLine(ctx, dataset.data, padding, chartWidth, chartHeight, 
                this.fundColors[index % this.fundColors.length], index === 0);
        });
        
        if (data.datasets.length > 1) {
            this.drawLegend(ctx, data.datasets, width, height);
        }
    }

    drawGrid(ctx, padding, chartWidth, chartHeight) {
        ctx.strokeStyle = this.gridColor;
        ctx.lineWidth = 1;
        
        const gridLines = 5;
        
        for (let i = 0; i <= gridLines; i++) {
            const y = padding.top + (chartHeight / gridLines) * i;
            
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(padding.left + chartWidth, y);
            ctx.stroke();
        }
        
        const verticalLines = 6;
        for (let i = 0; i <= verticalLines; i++) {
            const x = padding.left + (chartWidth / verticalLines) * i;
            
            ctx.beginPath();
            ctx.moveTo(x, padding.top);
            ctx.lineTo(x, padding.top + chartHeight);
            ctx.stroke();
        }
    }

    drawLabels(ctx, data, padding, chartWidth, chartHeight) {
        ctx.fillStyle = this.textColor;
        ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'right';
        
        const maxValue = Math.max(...data.datasets.flatMap(d => d.data));
        const minValue = Math.min(...data.datasets.flatMap(d => d.data));
        const range = maxValue - minValue || 1;
        const gridLines = 5;
        
        for (let i = 0; i <= gridLines; i++) {
            const value = maxValue - (range / gridLines) * i;
            const y = padding.top + (chartHeight / gridLines) * i;
            
            ctx.fillText(value.toFixed(2) + '%', padding.left - 10, y + 4);
        }
        
        ctx.textAlign = 'center';
        const labels = data.labels || [];
        const step = Math.ceil(labels.length / 6);
        
        labels.forEach((label, i) => {
            if (i % step === 0 || i === labels.length - 1) {
                const x = padding.left + (chartWidth / (labels.length - 1)) * i;
                ctx.fillText(label, x, padding.top + chartHeight + 25);
            }
        });
    }

    drawLine(ctx, data, padding, chartWidth, chartHeight, color, filled = false) {
        if (data.length === 0) return;
        
        const maxValue = Math.max(...data);
        const minValue = Math.min(...data);
        const range = maxValue - minValue || 1;
        
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        
        data.forEach((value, i) => {
            const x = padding.left + (chartWidth / (data.length - 1)) * i;
            const y = padding.top + chartHeight - ((value - minValue) / range) * chartHeight;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        if (filled) {
            ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
            ctx.lineTo(padding.left, padding.top + chartHeight);
            ctx.closePath();
            
            const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
            gradient.addColorStop(0, color + '40');
            gradient.addColorStop(1, color + '05');
            
            ctx.fillStyle = gradient;
            ctx.fill();
        }
        
        const upColor = '#ef4444';
        const downColor = '#22c55e';
        
        data.forEach((value, i) => {
            if (i % 5 !== 0) return;
            
            const x = padding.left + (chartWidth / (data.length - 1)) * i;
            const y = padding.top + chartHeight - ((value - minValue) / range) * chartHeight;
            
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fillStyle = value >= data[Math.max(0, i-1)] ? upColor : downColor;
            ctx.fill();
        });
    }

    drawLegend(ctx, datasets, width, height) {
        const startX = width / 2 - (datasets.length * 100) / 2;
        let currentX = startX;
        
        datasets.forEach((dataset, index) => {
            const color = this.fundColors[index % this.fundColors.length];
            
            ctx.fillStyle = color;
            ctx.fillRect(currentX, height - 25, 12, 12);
            
            ctx.fillStyle = this.textColor;
            ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(dataset.name, currentX + 18, height - 16);
            
            currentX += 120;
        });
    }

    drawDrawdownChart(canvasId, data) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        
        canvas.width = rect.width * 2;
        canvas.height = rect.height * 2;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        
        ctx.scale(2, 2);
        
        const width = rect.width;
        const height = rect.height;
        const padding = { top: 40, right: 60, bottom: 40, left: 60 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        
        ctx.fillStyle = 'transparent';
        ctx.fillRect(0, 0, width, height);
        
        const maxDrawdown = Math.abs(Math.min(...data.datasets[0].data));
        const gridLines = 5;
        
        ctx.strokeStyle = this.gridColor;
        ctx.lineWidth = 1;
        
        for (let i = 0; i <= gridLines; i++) {
            const y = padding.top + (chartHeight / gridLines) * i;
            
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(padding.left + chartWidth, y);
            ctx.stroke();
        }
        
        ctx.fillStyle = this.textColor;
        ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'right';
        
        for (let i = 0; i <= gridLines; i++) {
            const value = 0 - (maxDrawdown / gridLines) * i;
            const y = padding.top + (chartHeight / gridLines) * i;
            ctx.fillText(value.toFixed(1) + '%', padding.left - 10, y + 4);
        }
        
        data.datasets.forEach((dataset, index) => {
            const color = this.fundColors[index % this.fundColors.length];
            
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            
            ctx.beginPath();
            
            dataset.data.forEach((value, i) => {
                const x = padding.left + (chartWidth / (dataset.data.length - 1)) * i;
                const y = padding.top + chartHeight - (Math.abs(value) / maxDrawdown) * chartHeight;
                
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
        });
        
        ctx.strokeStyle = this.gridColor;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(padding.left, padding.top + chartHeight);
        ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    drawTrackingChart(canvasId, data, indexData) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        
        canvas.width = rect.width * 2;
        canvas.height = rect.height * 2;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        
        ctx.scale(2, 2);
        
        const width = rect.width;
        const height = rect.height;
        const padding = { top: 40, right: 60, bottom: 40, left: 60 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        
        ctx.fillStyle = 'transparent';
        ctx.fillRect(0, 0, width, height);
        
        this.drawGrid(ctx, padding, chartWidth, chartHeight);
        
        data.datasets.forEach((dataset, index) => {
            const color = index === 0 ? this.colors.primary : this.colors.warning;
            this.drawLine(ctx, dataset.data, padding, chartWidth, chartHeight, color, index === 0);
        });
        
        const legend = document.getElementById('trackingLegend');
        if (legend) {
            legend.innerHTML = data.datasets.map((ds, i) => `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${i === 0 ? this.colors.primary : this.colors.warning}"></div>
                    <span>${ds.name}</span>
                </div>
            `).join('');
        }
    }

    drawMiniChart(container, data, color) {
        const canvas = document.createElement('canvas');
        canvas.className = 'mini-chart';
        canvas.width = 280;
        canvas.height = 80;
        
        const ctx = canvas.getContext('2d');
        const width = 280;
        const height = 80;
        const padding = 5;
        
        const max = Math.max(...data);
        const min = Math.min(...data);
        const range = max - min || 1;
        
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        
        data.forEach((value, i) => {
            const x = padding + (width - 2 * padding) * (i / (data.length - 1));
            const y = height - padding - ((value - min) / range) * (height - 2 * padding);
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        container.innerHTML = '';
        container.appendChild(canvas);
    }
}

const chartRenderer = new ChartRenderer();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartRenderer;
}
