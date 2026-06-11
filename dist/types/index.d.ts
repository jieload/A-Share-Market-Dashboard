export interface IndexData {
    code: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    volume: number;
    amount: number;
    date?: string;
}
export interface SectorData {
    rank: number;
    name: string;
    changePercent: number;
    volume: number;
    leadStock: string;
    hotLevel?: number;
}
export interface StockData {
    name: string;
    code: string;
    price: string | number;
    change: string | number;
    changePercent: string | number;
}
export interface FundData {
    code: string;
    name: string;
    type: string;
    estNav: string;
    nav: string;
    accumNav: string;
    change: string;
    changePercent: string;
    premium: string;
    volume: string;
    amount: string;
    scale: string;
    trackingIndex?: string;
    trackingError?: string;
    correlation?: string;
    beta?: string;
    return1y?: string;
    return3y?: string;
    maxDrawdown?: string;
    recoveryDays?: number;
    historicalData?: number[];
    drawdownData?: number[];
    sector?: string;
}
export interface MoneyFlowData {
    name: string;
    value: number;
}
export interface SentimentData {
    totalAmount: string;
    marketHeat: number;
    marginBalance: string;
    turnoverRate: string;
    advanceDecline: string;
    fearGreedIndex: number;
}
export interface NewsData {
    time: string;
    title?: string;
    content?: string;
    source?: string;
    url?: string;
    category?: string;
}
export interface DataSource {
    name: string;
    url: string;
    available: boolean | null;
}
export interface DataSources {
    [key: string]: DataSource;
}
export interface ChartDataset {
    name: string;
    data: number[];
}
export interface ChartData {
    labels: string[];
    datasets: ChartDataset[];
}
export interface CacheEntry {
    data: unknown;
    timestamp: number;
}
export interface MarketStatus {
    status: 'trading' | 'closed';
    text: string;
}
export type TimeRange = '1w' | '1m' | '3m' | '6m' | '1y' | 'all';
export type FundType = 'etf' | 'lof' | 'active';
export type SectorType = 'industry' | 'concept' | 'hot';
//# sourceMappingURL=index.d.ts.map