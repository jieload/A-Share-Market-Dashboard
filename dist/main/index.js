import { dataService } from '../services/dataService';
import { renderer } from '../renderer/renderer';
import { Utils } from '../utils';
class StockDashboard {
    constructor() {
        this.autoRefreshInterval = 15000;
        this.refreshTimer = null;
        this.isAutoRefreshEnabled = true;
        this.currentSectorType = 'industry';
        this.currentFundType = 'etf';
        this.limitUpCount = 45;
        this.limitDownCount = 8;
        this.previousData = null;
        this.currentFunds = [];
        this.init();
    }
    async init() {
        this.bindEvents();
        this.startClock();
        const mockData = dataService.fetchAllMockData();
        this.renderAllData(mockData);
        renderer.showLoading(false);
        this.currentFunds = mockData.funds;
        Utils.showToast('数据加载中...', 'info');
        try {
            await this.loadAllData();
            this.startAutoRefresh();
            Utils.showToast('数据更新成功', 'success');
        }
        catch {
            console.warn('实时数据加载失败，使用模拟数据');
        }
    }
    bindEvents() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.handleManualRefresh());
        }
        const autoRefreshCheck = document.getElementById('autoRefreshCheck');
        if (autoRefreshCheck) {
            autoRefreshCheck.addEventListener('change', (e) => {
                const target = e.target;
                this.isAutoRefreshEnabled = target.checked;
                if (this.isAutoRefreshEnabled) {
                    this.startAutoRefresh();
                }
                else {
                    this.stopAutoRefresh();
                }
            });
        }
        const intervalSelect = document.getElementById('refreshInterval');
        if (intervalSelect) {
            intervalSelect.addEventListener('change', (e) => {
                const target = e.target;
                this.autoRefreshInterval = parseInt(target.value) * 1000;
                if (this.isAutoRefreshEnabled) {
                    this.startAutoRefresh();
                }
            });
        }
        const sectorTabs = document.querySelectorAll('.sector-section .tab-btn');
        sectorTabs.forEach(tab => {
            tab.addEventListener('click', (e) => this.handleSectorTabClick(e));
        });
        const fundTabs = document.querySelectorAll('.fund-section .tab-btn');
        fundTabs.forEach(tab => {
            tab.addEventListener('click', (e) => this.handleFundTabClick(e));
        });
        const fundSearch = document.getElementById('fundSearch');
        if (fundSearch) {
            fundSearch.addEventListener('input', Utils.debounce((e) => {
                const target = e.target;
                this.filterFunds(target.value);
            }, 300));
        }
        const fundTypeFilter = document.getElementById('fundTypeFilter');
        if (fundTypeFilter) {
            fundTypeFilter.addEventListener('change', (e) => {
                const target = e.target;
                this.filterFundsByType(target.value);
            });
        }
    }
    async handleManualRefresh() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.classList.add('loading');
        }
        try {
            await this.loadAllData();
            Utils.showToast('数据已刷新', 'success');
        }
        catch (error) {
            console.error('手动刷新失败:', error);
            Utils.showToast('刷新失败，请重试', 'error');
        }
        finally {
            if (refreshBtn) {
                refreshBtn.classList.remove('loading');
            }
        }
    }
    async handleSectorTabClick(e) {
        const tabs = document.querySelectorAll('.sector-section .tab-btn');
        tabs.forEach(tab => tab.classList.remove('active'));
        const target = e.target;
        target.classList.add('active');
        const type = target.dataset.type || '';
        this.currentSectorType = type;
        try {
            const sectors = await dataService.fetchSectorRanking(type);
            renderer.renderSectorRanking(sectors, type);
        }
        catch (error) {
            console.error('切换板块类型失败:', error);
        }
    }
    async handleFundTabClick(e) {
        const tabs = document.querySelectorAll('.fund-section .tab-btn');
        tabs.forEach(tab => tab.classList.remove('active'));
        const target = e.target;
        target.classList.add('active');
        const type = target.dataset.type || '';
        this.currentFundType = type;
        try {
            const funds = await dataService.fetchFundData(type);
            this.currentFunds = funds;
            renderer.renderFundTable(funds);
        }
        catch (error) {
            console.error('切换基金类型失败:', error);
        }
    }
    filterFunds(searchTerm) {
        if (!this.currentFunds)
            return;
        const filtered = this.currentFunds.filter(fund => {
            const term = searchTerm.toLowerCase();
            return fund.code.toLowerCase().includes(term) ||
                fund.name.toLowerCase().includes(term);
        });
        renderer.renderFundTable(filtered);
    }
    filterFundsByType(type) {
        if (!this.currentFunds)
            return;
        if (!type) {
            renderer.renderFundTable(this.currentFunds);
            return;
        }
        const typeMap = {
            'index': '指数型',
            'stock': '股票型',
            'bond': '债券型',
            'money': '货币型'
        };
        const typeName = typeMap[type];
        const filtered = this.currentFunds.filter(fund => fund.type.includes(typeName));
        renderer.renderFundTable(filtered);
    }
    renderAllData(data) {
        renderer.renderIndexCards(data.indices);
        renderer.renderSectorRanking(data.sectors, this.currentSectorType);
        renderer.renderStockList(data.gainers, 'topGainers', 'gainers');
        renderer.renderStockList(data.losers, 'topLosers', 'losers');
        renderer.renderLimitUpList(data.limitUps, this.limitUpCount, this.limitDownCount);
        renderer.renderFundTable(data.funds);
        renderer.renderMoneyFlow(data.moneyFlow);
        renderer.renderSentiment(data.sentiment);
        renderer.renderNews(data.news);
        renderer.updateTime();
        renderer.updateMarketStatus();
        this.previousData = data;
        this.currentFunds = data.funds;
    }
    async loadAllData() {
        try {
            const data = await dataService.fetchAllData();
            this.renderAllData(data);
            this.updateLimitCounts();
        }
        catch (error) {
            console.error('加载数据失败:', error);
            throw error;
        }
    }
    updateLimitCounts() {
        const baseUp = 40 + Math.floor(Math.random() * 20);
        const baseDown = 5 + Math.floor(Math.random() * 10);
        this.limitUpCount = baseUp + Math.floor(Math.random() * 5 - 2);
        this.limitDownCount = baseDown + Math.floor(Math.random() * 3 - 1);
    }
    startAutoRefresh() {
        this.stopAutoRefresh();
        this.refreshTimer = setInterval(async () => {
            if (this.isAutoRefreshEnabled && Utils.getMarketStatus().status === 'trading') {
                try {
                    await this.refreshData();
                }
                catch (error) {
                    console.error('自动刷新失败:', error);
                }
            }
        }, this.autoRefreshInterval);
    }
    stopAutoRefresh() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
            this.refreshTimer = null;
        }
    }
    async refreshData() {
        try {
            const data = await dataService.fetchAllData();
            if (this.previousData) {
                renderer.highlightChangedValues(data.indices, this.previousData.indices, 'indices');
                renderer.highlightChangedValues(data.funds, this.previousData.funds, 'funds');
            }
            this.renderAllData(data);
            this.updateLimitCounts();
            renderer.renderLimitUpList(data.limitUps, this.limitUpCount, this.limitDownCount);
        }
        catch (error) {
            console.warn('数据刷新失败:', error);
        }
    }
    startClock() {
        setInterval(() => {
            renderer.updateTime();
            renderer.updateMarketStatus();
        }, 1000);
    }
    destroy() {
        this.stopAutoRefresh();
        dataService.clearCache();
    }
}
let dashboard = null;
document.addEventListener('DOMContentLoaded', () => {
    dashboard = new StockDashboard();
});
window.addEventListener('beforeunload', () => {
    if (dashboard) {
        dashboard.destroy();
    }
});
window.showFundDetail = function (code) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>基金详情 - ${code}</h3>
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
      </div>
      <div class="modal-body">
        <p>基金详细信息展示区域</p>
        <p>代码: ${code}</p>
      </div>
    </div>
  `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
};
export { StockDashboard };
//# sourceMappingURL=index.js.map