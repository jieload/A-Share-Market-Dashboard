import type { IndexData, SectorData, StockData, FundData, MoneyFlowData, SentimentData, NewsData } from '../types';
declare class Renderer {
    private previousData;
    constructor();
    renderIndexCards(indices: IndexData[]): void;
    renderSectorRanking(sectors: SectorData[], type?: string): void;
    renderStockList(stocks: StockData[], containerId: string, type?: string): void;
    renderLimitUpList(limitUps: StockData[], limitUpCount: number, limitDownCount: number): void;
    renderFundTable(funds: FundData[]): void;
    renderMoneyFlow(flowData: MoneyFlowData[]): void;
    renderSentiment(sentiment: SentimentData): void;
    renderNews(newsList: NewsData[]): void;
    updateMarketStatus(): void;
    updateTime(): void;
    animateValueChange(container: HTMLElement): void;
    highlightChangedValues(newData: unknown[], oldData: unknown[], type: string): void;
    showLoading(show?: boolean): void;
}
declare const renderer: Renderer;
declare function showFundDetail(code: string): void;
export { Renderer, renderer, showFundDetail };
//# sourceMappingURL=renderer.d.ts.map