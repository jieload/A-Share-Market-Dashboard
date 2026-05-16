class ETFDashboard {
    constructor() {
        this.funds = [];
        this.filteredFunds = [];
        this.comparisonFunds = [];
        this.selectedFund = null;
        this.currentTimeRange = '3m';
        this.trackingIndex = '000001';
        
        this.init();
    }

    async init() {
        this.bindEvents();
        renderer.showLoading(true);
        
        try {
            await this.loadData();
            renderer.showLoading(false);
            Utils.showToast('数据加载成功', 'success');
        } catch (error) {
            console.error('数据加载失败:', error);
            renderer.showLoading(false);
            Utils.showToast('数据加载失败', 'error');
        }
    }

    bindEvents() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.handleRefresh());
        }

        const sectorSelect = document.getElementById('sectorSelect');
        if (sectorSelect) {
            sectorSelect.addEventListener('change', (e) => this.filterFunds());
        }

        const fundTypeSelect = document.getElementById('fundTypeSelect');
        if (fundTypeSelect) {
            fundTypeSelect.addEventListener('change', (e) => this.filterFunds());
        }

        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => this.sortFunds(e.target.value));
        }

        const searchBtn = document.getElementById('searchBtn');
        const fundSearch = document.getElementById('fundSearch');
        if (searchBtn && fundSearch) {
            searchBtn.addEventListener('click', () => this.searchFunds(fundSearch.value));
            fundSearch.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.searchFunds(fundSearch.value);
            });
        }

        const addToCompare = document.getElementById('openComparison');
        if (addToCompare) {
            addToCompare.addEventListener('click', () => this.openComparison());
        }

        const closeSidebar = document.getElementById('closeSidebar');
        if (closeSidebar) {
            closeSidebar.addEventListener('click', () => this.closeComparison());
        }

        const timeBtns = document.querySelectorAll('.time-btn');
        timeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                timeBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentTimeRange = e.target.dataset.range;
                this.updateCharts();
            });
        });

        const trackingIndexSelect = document.getElementById('trackingIndexSelect');
        if (trackingIndexSelect) {
            trackingIndexSelect.addEventListener('change', (e) => {
                this.trackingIndex = e.target.value;
                this.updateTrackingChart();
            });
        }
    }

    async loadData() {
        this.funds = this.generateETFData();
        this.filteredFunds = [...this.funds];
        this.renderFundGrid();
        this.updateCharts();
        this.updateComparison();
    }

    generateETFData() {
        const etfData = [
            { code: '510300', name: '华泰柏瑞沪深300ETF', sector: 'index', trackingIndex: '000300', scale: 798.56 },
            { code: '510050', name: '华夏上证50ETF', sector: 'index', trackingIndex: '000016', scale: 567.23 },
            { code: '159915', name: '易方达创业板ETF', sector: 'index', trackingIndex: '399006', scale: 456.78 },
            { code: '510500', name: '南方中证500ETF', sector: 'index', trackingIndex: '000905', scale: 389.45 },
            { code: '512660', name: '国泰中证军工ETF', sector: 'military', trackingIndex: '000905', scale: 123.56 },
            { code: '512880', name: '国泰中证全指证券公司ETF', sector: 'securities', trackingIndex: '000905', scale: 287.34 },
            { code: '512760', name: '华夏国证半导体芯片ETF', sector: 'semiconductor', trackingIndex: '000985', scale: 234.89 },
            { code: '159941', name: '广发纳斯达克100ETF', sector: 'tech', trackingIndex: 'NDX100', scale: 178.45 },
            { code: '518880', name: '华安黄金ETF', sector: 'commodity', trackingIndex: 'AU9999', scale: 145.67 },
            { code: '510900', name: '易方达恒生国企ETF', sector: 'index', trackingIndex: 'HSCEI', scale: 156.23 },
            { code: '161725', name: '招商中证白酒指数', sector: 'food_wine', trackingIndex: '000996', scale: 456.78 },
            { code: '512100', name: '国泰国证房地产ETF', sector: 'real_estate', trackingIndex: '000005', scale: 89.34 }
        ];

        return etfData.map(fund => {
            const baseNav = 1 + Math.random() * 3;
            const changePercent = (Math.random() - 0.5) * 20;
            
            return {
                ...fund,
                type: '指数型',
                estNav: baseNav.toFixed(4),
                nav: (baseNav - 0.001 + Math.random() * 0.002).toFixed(4),
                accumNav: (baseNav + Math.random() * 2).toFixed(4),
                change: changePercent.toFixed(2),
                changePercent: changePercent.toFixed(2),
                premium: ((Math.random() - 0.5) * 2).toFixed(2),
                volume: (Math.random() * 10000).toFixed(2),
                amount: (Math.random() * 50000).toFixed(2),
                trackingError: (Math.random() * 0.5).toFixed(3),
                correlation: (0.95 + Math.random() * 0.04).toFixed(3),
                beta: (0.9 + Math.random() * 0.2).toFixed(3),
                return1y: ((Math.random() - 0.3) * 30).toFixed(2),
                return3y: ((Math.random() - 0.2) * 50).toFixed(2),
                maxDrawdown: (-Math.random() * 30).toFixed(2),
                recoveryDays: Math.floor(Math.random() * 200 + 50),
                historicalData: this.generateHistoricalData(),
                drawdownData: this.generateDrawdownData()
            };
        });
    }

    generateHistoricalData() {
        const data = [];
        let value = 100;
        
        for (let i = 0; i < 365; i++) {
            const change = (Math.random() - 0.48) * 3;
            value = value * (1 + change / 100);
            data.push(parseFloat(value.toFixed(2)));
        }
        
        return data;
    }

    generateDrawdownData() {
        const data = [];
        let value = 100;
        let maxValue = 100;
        
        for (let i = 0; i < 365; i++) {
            const change = (Math.random() - 0.5) * 4;
            value = Math.max(1, value * (1 + change / 100));
            maxValue = Math.max(maxValue, value);
            
            const drawdown = ((value - maxValue) / maxValue) * 100;
            data.push(parseFloat(drawdown.toFixed(2)));
        }
        
        return data;
    }

    filterFunds() {
        const sector = document.getElementById('sectorSelect')?.value;
        const type = document.getElementById('fundTypeSelect')?.value;
        const search = document.getElementById('fundSearch')?.value.toLowerCase();
        
        this.filteredFunds = this.funds.filter(fund => {
            if (sector && fund.sector !== sector) return false;
            if (type && fund.type !== type) return false;
            if (search && !fund.name.toLowerCase().includes(search) && !fund.code.includes(search)) return false;
            return true;
        });
        
        this.sortFunds(document.getElementById('sortSelect')?.value || 'scale');
    }

    sortFunds(sortBy) {
        const sortFunctions = {
            scale: (a, b) => b.scale - a.scale,
            return1y: (a, b) => parseFloat(b.return1y) - parseFloat(a.return1y),
            return3y: (a, b) => parseFloat(b.return3y) - parseFloat(a.return3y),
            tracking_error: (a, b) => parseFloat(a.trackingError) - parseFloat(b.trackingError),
            premium: (a, b) => Math.abs(parseFloat(b.premium)) - Math.abs(parseFloat(a.premium))
        };
        
        const sortFn = sortFunctions[sortBy] || sortFunctions.scale;
        this.filteredFunds.sort(sortFn);
        
        this.renderFundGrid();
    }

    searchFunds(term) {
        if (!term) {
            this.filteredFunds = [...this.funds];
        } else {
            const lowerTerm = term.toLowerCase();
            this.filteredFunds = this.funds.filter(fund => 
                fund.name.toLowerCase().includes(lowerTerm) || 
                fund.code.includes(term)
            );
        }
        
        this.renderFundGrid();
    }

    renderFundGrid() {
        const grid = document.getElementById('fundGrid');
        const countEl = document.getElementById('fundCount');
        
        if (countEl) {
            countEl.textContent = `共 ${this.filteredFunds.length} 只基金`;
        }
        
        if (!grid) return;
        
        grid.innerHTML = this.filteredFunds.map(fund => {
            const changeColor = parseFloat(fund.change) >= 0 ? 'positive' : 'negative';
            const isSelected = this.selectedFund?.code === fund.code;
            
            return `
                <div class="fund-card ${isSelected ? 'selected' : ''}" data-code="${fund.code}">
                    <div class="fund-card-header">
                        <div class="fund-card-title">
                            <div class="fund-card-name">${fund.name}</div>
                            <div class="fund-card-code">${fund.code}</div>
                        </div>
                        <div class="fund-card-badge">${fund.type}</div>
                    </div>
                    <div class="fund-card-metrics">
                        <div class="metric-item">
                            <div class="metric-item-label">最新净值</div>
                            <div class="metric-item-value">${fund.nav}</div>
                        </div>
                        <div class="metric-item">
                            <div class="metric-item-label">日涨跌幅</div>
                            <div class="metric-item-value ${changeColor}">${parseFloat(fund.change) >= 0 ? '+' : ''}${fund.changePercent}%</div>
                        </div>
                        <div class="metric-item">
                            <div class="metric-item-label">近1年收益</div>
                            <div class="metric-item-value ${parseFloat(fund.return1y) >= 0 ? 'positive' : 'negative'}">${parseFloat(fund.return1y) >= 0 ? '+' : ''}${fund.return1y}%</div>
                        </div>
                        <div class="metric-item">
                            <div class="metric-item-label">基金规模</div>
                            <div class="metric-item-value">${fund.scale}亿</div>
                        </div>
                    </div>
                    <div class="fund-card-chart" id="miniChart_${fund.code}"></div>
                    <div class="fund-card-footer">
                        <div class="fund-card-tracking">跟踪指数: <span>${fund.trackingIndex}</span></div>
                        <div class="fund-card-actions">
                            <button class="btn-compare" onclick="event.stopPropagation(); etfDashboard.toggleComparison('${fund.code}')">
                                ${this.comparisonFunds.find(f => f.code === fund.code) ? '已添加' : '添加对比'}
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        this.filteredFunds.forEach(fund => {
            const chartContainer = document.getElementById(`miniChart_${fund.code}`);
            if (chartContainer) {
                const color = parseFloat(fund.change) >= 0 ? '#22c55e' : '#ef4444';
                chartRenderer.drawMiniChart(chartContainer, fund.historicalData.slice(-30), color);
            }
        });
        
        grid.querySelectorAll('.fund-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.btn-compare')) {
                    const code = card.dataset.code;
                    const fund = this.funds.find(f => f.code === code);
                    if (fund) {
                        window.location.href = `detail.html?type=fund&code=${fund.code}&name=${encodeURIComponent(fund.name)}`;
                    }
                }
            });
        });
    }

    selectFund(code) {
        this.selectedFund = this.funds.find(f => f.code === code);
        
        document.querySelectorAll('.fund-card').forEach(card => {
            card.classList.toggle('selected', card.dataset.code === code);
        });
        
        this.updateCharts();
    }

    toggleComparison(code) {
        const fund = this.funds.find(f => f.code === code);
        if (!fund) return;
        
        const index = this.comparisonFunds.findIndex(f => f.code === code);
        
        if (index >= 0) {
            this.comparisonFunds.splice(index, 1);
            Utils.showToast(`已移除 ${fund.name}`, 'info');
        } else {
            if (this.comparisonFunds.length >= 4) {
                Utils.showToast('最多只能对比4只基金', 'error');
                return;
            }
            this.comparisonFunds.push(fund);
            Utils.showToast(`已添加 ${fund.name} 到对比区`, 'success');
        }
        
        this.renderFundGrid();
        this.updateComparison();
        this.updateCharts();
    }

    addToComparison() {
        if (this.selectedFund) {
            this.toggleComparison(this.selectedFund.code);
        } else {
            Utils.showToast('请先选择一只基金', 'info');
        }
    }

    clearComparison() {
        this.comparisonFunds = [];
        this.renderFundGrid();
        this.updateComparison();
        this.updateCharts();
        Utils.showToast('已清空对比列表', 'info');
    }

    openComparison() {
        const sidebar = document.getElementById('comparisonSidebar');
        if (sidebar) {
            sidebar.classList.add('active');
        }
    }

    closeComparison() {
        const sidebar = document.getElementById('comparisonSidebar');
        if (sidebar) {
            sidebar.classList.remove('active');
        }
    }

    updateComparison() {
        const container = document.getElementById('comparisonFunds');
        if (!container) return;
        
        if (this.comparisonFunds.length === 0) {
            container.innerHTML = `
                <div class="comparison-placeholder">
                    <span class="placeholder-icon">📊</span>
                    <span class="placeholder-text">从下方列表添加基金</span>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.comparisonFunds.map(fund => {
            const changeColor = parseFloat(fund.change) >= 0 ? 'positive' : 'negative';
            return `
                <div class="comparison-fund-item">
                    <div class="fund-item-info">
                        <div class="fund-item-name" style="font-weight: 700; color: #f9fafb; font-size: 14px;">${fund.name}</div>
                        <div class="fund-item-code" style="color: #60a5fa; font-size: 12px;">${fund.code}</div>
                        <div class="fund-item-return ${changeColor}" style="font-size: 16px; font-weight: 700;">${parseFloat(fund.change) >= 0 ? '+' : ''}${fund.changePercent}%</div>
                    </div>
                    <button class="fund-item-remove" onclick="event.stopPropagation(); etfDashboard.toggleComparison('${fund.code}')" style="padding: 6px 12px; background: rgba(239, 68, 68, 0.1); border: none; border-radius: 6px; color: #ef4444; font-size: 12px; cursor: pointer;">移除</button>
                </div>
            `;
        }).join('');
    }

    updateCharts() {
        this.updatePerformanceChart();
        this.updateDrawdownChart();
        this.updateTrackingChart();
        this.updateMetricsTable();
    }

    updatePerformanceChart() {
        const fundsToShow = this.comparisonFunds.length > 0 ? 
            this.comparisonFunds.slice(0, 4) : 
            (this.selectedFund ? [this.selectedFund] : this.funds.slice(0, 2));
        
        const timeRanges = {
            '1w': 7,
            '1m': 30,
            '3m': 90,
            '6m': 180,
            '1y': 365,
            'all': 730
        };
        
        const days = timeRanges[this.currentTimeRange] || 365;
        
        const datasets = fundsToShow.map((fund, index) => {
            const data = fund.historicalData.slice(-days).map(v => 
                parseFloat(((v - 100) / 100 * 100).toFixed(2))
            );
            
            return {
                name: fund.name,
                data: data
            };
        });
        
        const labels = [];
        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - (days - i));
            labels.push(`${date.getMonth() + 1}/${date.getDate()}`);
        }
        
        chartRenderer.drawPerformanceChart('perfCanvas', { labels, datasets }, this.currentTimeRange);
        
        const legend = document.getElementById('perfLegend');
        if (legend) {
            legend.innerHTML = datasets.map((ds, i) => `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${chartRenderer.fundColors[i]}"></div>
                    <span>${ds.name}</span>
                </div>
            `).join('');
        }
    }

    updateDrawdownChart() {
        const fundsToShow = this.comparisonFunds.length > 0 ? 
            this.comparisonFunds.slice(0, 2) : 
            (this.selectedFund ? [this.selectedFund] : this.funds.slice(0, 1));
        
        const timeRanges = {
            '1w': 7,
            '1m': 30,
            '3m': 90,
            '6m': 180,
            '1y': 365,
            'all': 730
        };
        
        const days = timeRanges[this.currentTimeRange] || 365;
        
        const datasets = fundsToShow.map((fund, index) => ({
            name: fund.name,
            data: fund.drawdownData.slice(-days)
        }));
        
        chartRenderer.drawDrawdownChart('drawdownCanvas', { datasets });
        
        const legend = document.getElementById('drawdownLegend');
        if (legend) {
            legend.innerHTML = datasets.map((ds, i) => `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${chartRenderer.fundColors[i]}"></div>
                    <span>${ds.name}</span>
                </div>
            `).join('');
        }
    }

    updateTrackingChart() {
        if (!this.selectedFund && this.comparisonFunds.length === 0) return;
        
        const fund = this.selectedFund || this.comparisonFunds[0];
        
        const fundData = fund.historicalData.map(v => 
            parseFloat(((v - 100) / 100 * 100).toFixed(2))
        );
        
        const indexData = [];
        let indexValue = 100;
        for (let i = 0; i < fundData.length; i++) {
            indexValue = indexValue * (1 + (Math.random() - 0.48) * 0.03);
            indexData.push(parseFloat(((indexValue - 100) / 100 * 100).toFixed(2)));
        }
        
        const datasets = [
            { name: fund.name, data: fundData },
            { name: '跟踪指数', data: indexData }
        ];
        
        const labels = fundData.map((_, i) => i.toString());
        
        chartRenderer.drawTrackingChart('trackingCanvas', { labels, datasets }, indexData);
        
        document.getElementById('trackingError').textContent = fund.trackingError + '%';
        document.getElementById('trackingDiff').textContent = 
            (parseFloat(fund.return1y) - 5.2).toFixed(2) + '%';
        document.getElementById('correlation').textContent = fund.correlation;
        document.getElementById('beta').textContent = fund.beta;
    }

    updateMetricsTable() {
        const tbody = document.getElementById('metricsTableBody');
        if (!tbody) return;
        
        const fundsToCompare = this.comparisonFunds.length > 0 ? 
            this.comparisonFunds.slice(0, 3) : 
            (this.selectedFund ? [this.selectedFund] : []);
        
        const metrics = [
            { label: '最新净值', key: 'nav' },
            { label: '日涨跌幅', key: 'changePercent', suffix: '%', colored: true },
            { label: '近1年收益', key: 'return1y', suffix: '%', colored: true },
            { label: '近3年收益', key: 'return3y', suffix: '%', colored: true },
            { label: '最大回撤', key: 'maxDrawdown', suffix: '%' },
            { label: '恢复天数', key: 'recoveryDays', suffix: '天' },
            { label: '跟踪误差', key: 'trackingError', suffix: '%' },
            { label: '相关系数', key: 'correlation' },
            { label: 'Beta值', key: 'beta' },
            { label: '基金规模', key: 'scale', suffix: '亿' }
        ];
        
        const headers = [
            ...fundsToCompare.map(f => `<th class="fund-header">${f.name}</th>`),
            '<th class="index-header">跟踪指数</th>'
        ];
        
        const rows = metrics.map(metric => {
            const cells = fundsToCompare.map(f => {
                let value = f[metric.key];
                if (metric.suffix && typeof value === 'string') {
                    const num = parseFloat(value);
                    value = (num >= 0 && metric.colored ? '+' : '') + value + metric.suffix;
                }
                const colorClass = metric.colored && parseFloat(f[metric.key]) >= 0 ? 'positive' : 
                                  metric.colored && parseFloat(f[metric.key]) < 0 ? 'negative' : '';
                return `<td class="${colorClass}">${value}</td>`;
            });
            
            const indexValue = metric.key === 'nav' ? '1.0000' :
                               metric.key === 'correlation' ? '1.0000' :
                               metric.key === 'beta' ? '1.0000' : '--';
            
            return `
                <tr>
                    <td>${metric.label}</td>
                    ${cells.join('')}
                    <td class="index-header">${indexValue}</td>
                </tr>
            `;
        }).join('');
        
        document.querySelector('.metrics-table thead tr').innerHTML = 
            `<th>指标名称</th>${headers.join('')}`;
        
        tbody.innerHTML = rows;
    }

    async handleRefresh() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.classList.add('loading');
        }
        
        try {
            await this.loadData();
            Utils.showToast('数据已刷新', 'success');
        } catch (error) {
            console.error('刷新失败:', error);
            Utils.showToast('刷新失败', 'error');
        } finally {
            if (refreshBtn) {
                refreshBtn.classList.remove('loading');
            }
        }
    }
}

let etfDashboard;

document.addEventListener('DOMContentLoaded', () => {
    etfDashboard = new ETFDashboard();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ETFDashboard;
}
