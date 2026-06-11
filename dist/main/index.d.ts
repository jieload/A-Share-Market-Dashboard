declare class StockDashboard {
    private autoRefreshInterval;
    private refreshTimer;
    private isAutoRefreshEnabled;
    private currentSectorType;
    private currentFundType;
    private limitUpCount;
    private limitDownCount;
    private previousData;
    private currentFunds;
    constructor();
    init(): Promise<void>;
    private bindEvents;
    private handleManualRefresh;
    private handleSectorTabClick;
    private handleFundTabClick;
    private filterFunds;
    private filterFundsByType;
    private renderAllData;
    private loadAllData;
    private updateLimitCounts;
    private startAutoRefresh;
    private stopAutoRefresh;
    private refreshData;
    private startClock;
    destroy(): void;
}
export { StockDashboard };
//# sourceMappingURL=index.d.ts.map