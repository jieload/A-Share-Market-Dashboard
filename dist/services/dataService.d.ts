import type { IndexData, SectorData, StockData, FundData, MoneyFlowData, SentimentData, NewsData } from '../types';
declare class DataService {
    private cache;
    private cacheTimeout;
    private retryCount;
    private retryDelay;
    private requestTimeout;
    private dataSources;
    private preferredSource;
    constructor();
    checkDataSources(): Promise<Record<string, boolean>>;
    getAvailableSources(): Array<{
        key: string;
        name: string;
        url: string;
        available: boolean | null;
    }>;
    getPreferredSource(): import("../types").DataSource;
    fetchWithTimeout(url: string, options?: RequestInit, timeout?: number): Promise<string>;
    delay(ms: number): Promise<void>;
    getCache(key: string): unknown | null;
    setCache(key: string, data: unknown): void;
    fetchIndexData(): Promise<IndexData[]>;
    parseTencentIndex(text: string, indices: Array<{
        name: string;
        code: string;
    }>): IndexData[];
    fetchSectorRanking(type?: string): Promise<SectorData[]>;
    parseTencentSector(text: string, type: string): SectorData[];
    getLeadStock(sectorName: string): string;
    fetchTopGainers(): Promise<StockData[]>;
    fetchTopLosers(): Promise<StockData[]>;
    generateTopStocks(type: string): StockData[];
    fetchLimitUpList(): Promise<StockData[]>;
    generateLimitUpStocks(): StockData[];
    fetchFundData(type?: string): Promise<FundData[]>;
    getFundList(type: string): FundData[];
    fetchMoneyFlow(): Promise<MoneyFlowData[]>;
    fetchSentimentData(): Promise<SentimentData>;
    fetchMarketNews(): Promise<NewsData[]>;
    fetchAllMockData(): {
        indices: IndexData[];
        sectors: SectorData[];
        gainers: StockData[];
        losers: StockData[];
        limitUps: StockData[];
        funds: FundData[];
        moneyFlow: MoneyFlowData[];
        sentiment: SentimentData;
        news: NewsData[];
    };
    fetchAllData(timeout?: number): Promise<{
        indices: unknown;
        sectors: unknown;
        gainers: unknown;
        losers: unknown;
        limitUps: unknown;
        funds: unknown;
        moneyFlow: unknown;
        sentiment: unknown;
        news: NewsData[];
    }>;
    clearCache(): void;
}
declare const dataService: DataService;
export { DataService, dataService };
//# sourceMappingURL=dataService.d.ts.map