import type { MarketStatus } from '../types';
declare const Utils: {
    formatNumber(num: number | string | null | undefined, decimals?: number): string;
    formatPrice(price: number | string | null | undefined): string;
    formatChange(change: number | string | null | undefined): string;
    formatPercent(percent: number | string | null | undefined): string;
    formatVolume(volume: number | string | null | undefined): string;
    formatAmount(amount: number | string | null | undefined): string;
    formatMoneyFlow(value: number | string | null | undefined): string;
    formatTime(date?: Date): string;
    formatDate(date?: Date): string;
    getMarketStatus(): MarketStatus;
    getChangeClass(change: number | string | null | undefined): string;
    debounce(func: (...args: unknown[]) => void, wait: number): (...args: unknown[]) => void;
    throttle<T extends (...args: unknown[]) => void>(func: T, limit: number): (...args: Parameters<T>) => void;
    generateMockData(type: string, count?: number): unknown;
    showToast(message: string, type?: "info" | "success" | "error"): void;
    localStorage: {
        get<T = unknown>(key: string, defaultValue?: T): T;
        set<T = unknown>(key: string, value: T): boolean;
        remove(key: string): boolean;
    };
};
export { Utils };
//# sourceMappingURL=index.d.ts.map