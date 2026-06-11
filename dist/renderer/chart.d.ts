import type { ChartData } from '../types';
declare class ChartRenderer {
    private colors;
    private fundColors;
    private gridColor;
    private textColor;
    constructor();
    drawPerformanceChart(canvasId: string, data: ChartData, timeRange?: string): void;
    private drawGrid;
    private drawLabels;
    private drawLine;
    private drawLegend;
    drawDrawdownChart(canvasId: string, data: ChartData): void;
    drawTrackingChart(canvasId: string, data: ChartData, indexData?: number[]): void;
    drawMiniChart(container: HTMLElement, data: number[], color: string): void;
}
declare const chartRenderer: ChartRenderer;
export { ChartRenderer, chartRenderer };
//# sourceMappingURL=chart.d.ts.map