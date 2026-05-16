class DetailPage {
    constructor() {
        this.params = new URLSearchParams(window.location.search);
        this.type = this.params.get('type') || 'index';
        this.code = this.params.get('code') || '';
        this.name = decodeURIComponent(this.params.get('name') || '');
        
        this.init();
    }

    async init() {
        try {
            renderer.showLoading(true);
            
            await new Promise(resolve => setTimeout(resolve, 100));
            
            await this.loadContent();
            
            renderer.showLoading(false);
            this.startClock();
            this.bindTimeRangeEvents();
        } catch (error) {
            console.error('初始化错误:', error);
            renderer.showLoading(false);
            this.showError('加载失败: ' + error.message);
        }
    }

    showError(message) {
        const container = document.getElementById('mainContent');
        if (container) {
            container.innerHTML = `
                <section class="detail-section">
                    <div class="error-container">
                        <div class="error-icon">⚠️</div>
                        <div class="error-text">${message}</div>
                        <button class="action-btn primary" onclick="location.reload()">刷新页面</button>
                    </div>
                </section>
            `;
        }
    }

    startClock() {
        setInterval(() => {
            renderer.updateTime();
        }, 1000);
    }

    bindTimeRangeEvents() {
        document.querySelectorAll('.time-btn[data-range]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.time-btn[data-range]').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                const range = e.target.dataset.range;
                this.handleTimeRangeChange(range);
            });
        });
    }

    handleTimeRangeChange(range) {
        if (document.getElementById('indexHistoryChart')) {
            this.loadIndexChart(range);
        }
        if (document.getElementById('sectorChart')) {
            this.loadSectorChart(range);
        }
        if (document.getElementById('stockChart')) {
            this.loadStockChart(range);
        }
        if (document.getElementById('fundNavChart')) {
            this.loadFundNavChart(range);
        }
    }

    async loadContent() {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) {
            throw new Error('找不到主内容容器');
        }
        
        switch (this.type) {
            case 'index':
                await this.renderIndexDetail(mainContent);
                break;
            case 'sector':
                await this.renderSectorDetail(mainContent);
                break;
            case 'stock':
                await this.renderStockDetail(mainContent);
                break;
            case 'news':
                await this.renderNewsDetail(mainContent);
                break;
            case 'fund':
                await this.renderFundDetail(mainContent);
                break;
            default:
                mainContent.innerHTML = '<div class="error-message">未知的详情类型</div>';
        }
    }

    async renderIndexDetail(container) {
        const indexData = {
            'sh000001': { name: '上证指数', desc: '上海证券交易所综合股价指数', url: 'https://finance.sina.com.cn/realstock/company/sh000001/nc.shtml' },
            'sz399001': { name: '深证成指', desc: '深圳证券交易所成分股价指数', url: 'https://finance.sina.com.cn/realstock/company/sz399001/nc.shtml' },
            'sz399006': { name: '创业板指', desc: '创业板综合股价指数', url: 'https://finance.sina.com.cn/realstock/company/sz399006/nc.shtml' },
            'sh000688': { name: '科创50', desc: '科创板50成分指数', url: 'https://finance.sina.com.cn/realstock/company/sh000688/nc.shtml' },
            'sh000300': { name: '沪深300', desc: '沪深300指数', url: 'https://finance.sina.com.cn/realstock/company/sh000300/nc.shtml' },
            'sh000016': { name: '上证50', desc: '上证50指数', url: 'https://finance.sina.com.cn/realstock/company/sh000016/nc.shtml' },
            'sh000905': { name: '中证500', desc: '中证500指数', url: 'https://finance.sina.com.cn/realstock/company/sh000905/nc.shtml' },
            'sh000852': { name: '中证1000', desc: '中证1000指数', url: 'https://finance.sina.com.cn/realstock/company/sh000852/nc.shtml' }
        };

        const info = indexData[this.code] || { name: this.name, desc: '指数详情', url: '#' };
        
        container.innerHTML = `
            <section class="detail-section">
                <div class="detail-header">
                    <div class="detail-title-section">
                        <h1 class="detail-title">${info.name}</h1>
                        <span class="detail-code">${this.code}</span>
                    </div>
                    <div class="detail-actions">
                        <a href="${info.url}" target="_blank" class="action-btn primary">在新窗口查看</a>
                        <button class="action-btn secondary" onclick="window.history.back()">返回</button>
                    </div>
                </div>
                
                <div class="detail-description">
                    <p>${info.desc}</p>
                </div>

                <div class="detail-content-grid">
                    <div class="detail-card full-width">
                        <h3 class="card-title">实时行情</h3>
                        <div class="index-detail-grid" id="indexDetailGrid">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">历史走势</h3>
                        <div class="time-range-selector">
                            <button class="time-btn" data-range="1w">本周</button>
                            <button class="time-btn" data-range="1m">本月</button>
                            <button class="time-btn active" data-range="3m">3个月</button>
                            <button class="time-btn" data-range="6m">半年</button>
                            <button class="time-btn" data-range="1y">一年</button>
                            <button class="time-btn" data-range="all">全部</button>
                        </div>
                        <div class="chart-container large">
                            <canvas id="indexHistoryChart"></canvas>
                        </div>
                    </div>

                    <div class="detail-card">
                        <h3 class="card-title">成分股涨跌分布</h3>
                        <div class="distribution-chart" id="distributionChart">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">相关ETF基金</h3>
                        <div class="related-etf-grid" id="relatedETFGrid">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">相关资讯</h3>
                        <div class="related-news-list" id="relatedNewsList">
                        </div>
                    </div>
                </div>
            </section>
        `;

        await this.loadIndexData();
        setTimeout(() => {
            this.loadIndexChart();
            this.loadDistributionData();
            this.loadRelatedETF();
            this.loadRelatedNews();
        }, 100);
    }

    async loadIndexData() {
        const grid = document.getElementById('indexDetailGrid');
        try {
            const data = await dataService.fetchIndexData();
            const indexData = data.find(item => item.code === this.code);
            
            if (indexData) {
                grid.innerHTML = `
                    <div class="detail-metric">
                        <div class="metric-label">当前价格</div>
                        <div class="metric-value large">${indexData.price}</div>
                    </div>
                    <div class="detail-metric">
                        <div class="metric-label">涨跌额</div>
                        <div class="metric-value ${indexData.change >= 0 ? 'up' : 'down'}">${indexData.change >= 0 ? '+' : ''}${indexData.change}</div>
                    </div>
                    <div class="detail-metric">
                        <div class="metric-label">涨跌幅</div>
                        <div class="metric-value ${indexData.changePercent >= 0 ? 'up' : 'down'}">${indexData.changePercent >= 0 ? '+' : ''}${indexData.changePercent}%</div>
                    </div>
                    <div class="detail-metric">
                        <div class="metric-label">成交量</div>
                        <div class="metric-value">${Utils.formatVolume(indexData.volume)}</div>
                    </div>
                    <div class="detail-metric">
                        <div class="metric-label">成交额</div>
                        <div class="metric-value">${Utils.formatAmount(indexData.amount)}</div>
                    </div>
                `;
            }
        } catch (error) {
            grid.innerHTML = '<div class="error-message">数据加载失败</div>';
        }
    }

    loadIndexChart(range = '3m') {
        const canvas = document.getElementById('indexHistoryChart');
        if (!canvas) return;
        
        const timeRanges = {
            '1w': { days: 7, label: '本周' },
            '1m': { days: 30, label: '本月' },
            '3m': { days: 90, label: '3个月' },
            '6m': { days: 180, label: '半年' },
            '1y': { days: 365, label: '一年' },
            'all': { days: 730, label: '全部' }
        };
        
        const config = timeRanges[range] || timeRanges['3m'];
        const days = config.days;
        
        const data = [];
        let value = 100;
        for (let i = 0; i < days; i++) {
            value = value * (1 + (Math.random() - 0.48) * 0.02);
            data.push(parseFloat(value.toFixed(2)));
        }
        
        chartRenderer.drawPerformanceChart('indexHistoryChart', {
            labels: Array.from({length: days}, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (days - i));
                return `${date.getMonth() + 1}/${date.getDate()}`;
            }),
            datasets: [{
                name: '走势图',
                data: data
            }]
        });
        
        document.querySelectorAll('#indexHistoryChart').forEach(btn => {
            if (btn.tagName === 'BUTTON') {
                btn.classList.remove('active');
            }
        });
        const activeBtn = document.querySelector(`button[data-range="${range}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }

    loadDistributionData() {
        const container = document.getElementById('distributionChart');
        if (!container) return;

        const data = {
            up: Math.floor(Math.random() * 500 + 800),
            down: Math.floor(Math.random() * 300 + 200),
            flat: Math.floor(Math.random() * 100 + 50)
        };
        const total = data.up + data.down + data.flat;

        container.innerHTML = `
            <div class="distribution-bar">
                <div class="bar-segment up" style="width: ${(data.up / total * 100).toFixed(1)}%">
                    <span>上涨 ${data.up} 只</span>
                </div>
                <div class="bar-segment flat" style="width: ${(data.flat / total * 100).toFixed(1)}%">
                    <span>平盘 ${data.flat} 只</span>
                </div>
                <div class="bar-segment down" style="width: ${(data.down / total * 100).toFixed(1)}%">
                    <span>下跌 ${data.down} 只</span>
                </div>
            </div>
            <div class="distribution-legend">
                <div class="legend-item"><span class="dot up"></span>上涨: ${(data.up / total * 100).toFixed(1)}%</div>
                <div class="legend-item"><span class="dot flat"></span>平盘: ${(data.flat / total * 100).toFixed(1)}%</div>
                <div class="legend-item"><span class="dot down"></span>下跌: ${(data.down / total * 100).toFixed(1)}%</div>
            </div>
        `;
    }

    loadRelatedETF() {
        const grid = document.getElementById('relatedETFGrid');
        if (!grid) return;

        const etfMap = {
            'sh000001': [
                { code: '510050', name: '华夏上证50ETF' },
                { code: '510100', name: '易方达上证50ETF' }
            ],
            'sz399001': [
                { code: '159903', name: '南方深证成指ETF' }
            ],
            'sz399006': [
                { code: '159915', name: '易方达创业板ETF' },
                { code: '159952', name: '广发创业板ETF' }
            ],
            'sh000688': [
                { code: '588050', name: '工银科创50ETF' },
                { code: '588080', name: '易方达科创50ETF' }
            ],
            'sh000300': [
                { code: '510300', name: '华泰柏瑞沪深300ETF' },
                { code: '159919', name: '嘉实沪深300ETF' }
            ]
        };

        const etfs = etfMap[this.code] || [
            { code: '510300', name: '沪深300ETF' }
        ];

        grid.innerHTML = etfs.map(etf => `
            <div class="related-etf-card" onclick="location.href='detail.html?type=fund&code=${etf.code}&name=${encodeURIComponent(etf.name)}'">
                <div class="etf-name">${etf.name}</div>
                <div class="etf-code">${etf.code}</div>
            </div>
        `).join('');
    }

    loadRelatedNews() {
        const list = document.getElementById('relatedNewsList');
        if (!list) return;

        const newsItems = [
            { title: '沪指震荡上行，市场情绪回暖', time: '2024-01-15 14:30', url: 'https://finance.sina.com.cn/stock/' },
            { title: '外资持续流入A股，蓝筹股受青睐', time: '2024-01-15 13:20', url: 'https://finance.sina.com.cn/stock/' },
            { title: '政策利好频出，A股迎来开门红', time: '2024-01-15 11:45', url: 'https://finance.sina.com.cn/stock/' },
            { title: '券商看好后市行情，建议配置低估值板块', time: '2024-01-15 10:30', url: 'https://finance.sina.com.cn/stock/' }
        ];

        list.innerHTML = newsItems.map(news => `
            <div class="news-item-detail">
                <a href="${news.url}" target="_blank" class="news-title-link">${news.title}</a>
                <span class="news-time">${news.time}</span>
            </div>
        `).join('');
    }

    async renderSectorDetail(container) {
        container.innerHTML = `
            <section class="detail-section">
                <div class="detail-header">
                    <div class="detail-title-section">
                        <h1 class="detail-title">${this.name}</h1>
                        <span class="detail-badge">行业板块</span>
                    </div>
                    <div class="detail-actions">
                        <button class="action-btn secondary" onclick="window.history.back()">返回</button>
                    </div>
                </div>

                <div class="detail-content-grid">
                    <div class="detail-card full-width">
                        <h3 class="card-title">板块行情</h3>
                        <div class="sector-overview" id="sectorOverview">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">板块走势</h3>
                        <div class="time-range-selector">
                            <button class="time-btn" data-range="1w">本周</button>
                            <button class="time-btn" data-range="1m">本月</button>
                            <button class="time-btn active" data-range="3m">3个月</button>
                            <button class="time-btn" data-range="6m">半年</button>
                            <button class="time-btn" data-range="1y">一年</button>
                            <button class="time-btn" data-range="all">全部</button>
                        </div>
                        <div class="chart-container large">
                            <canvas id="sectorChart"></canvas>
                        </div>
                    </div>

                    <div class="detail-card">
                        <h3 class="card-title">资金流向</h3>
                        <div class="money-flow-detail" id="moneyFlowDetail">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">成分股票</h3>
                        <div class="sector-stocks-grid" id="sectorStocksGrid">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">相关主题基金</h3>
                        <div class="related-funds-list" id="relatedFundsList">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">板块资讯</h3>
                        <div class="sector-news" id="sectorNews">
                        </div>
                    </div>
                </div>
            </section>
        `;

        setTimeout(() => {
            this.loadSectorOverview();
            this.loadSectorChart();
            this.loadMoneyFlow();
            this.loadSectorStocks();
            this.loadRelatedFunds();
            this.loadSectorNews();
        }, 100);
    }

    loadSectorOverview() {
        const container = document.getElementById('sectorOverview');
        if (!container) return;

        const change = ((Math.random() - 0.5) * 5).toFixed(2);
        const changeClass = parseFloat(change) >= 0 ? 'up' : 'down';

        container.innerHTML = `
            <div class="overview-metrics">
                <div class="overview-metric">
                    <div class="metric-label">涨跌幅</div>
                    <div class="metric-value ${changeClass} large">${parseFloat(change) >= 0 ? '+' : ''}${change}%</div>
                </div>
                <div class="overview-metric">
                    <div class="metric-label">成交量</div>
                    <div class="metric-value">${(Math.random() * 100 + 50).toFixed(2)}亿</div>
                </div>
                <div class="overview-metric">
                    <div class="metric-label">成交额</div>
                    <div class="metric-value">${(Math.random() * 500 + 100).toFixed(2)}亿</div>
                </div>
                <div class="overview-metric">
                    <div class="metric-label">上涨股票数</div>
                    <div class="metric-value up">${Math.floor(Math.random() * 30 + 20)}</div>
                </div>
                <div class="overview-metric">
                    <div class="metric-label">下跌股票数</div>
                    <div class="metric-value down">${Math.floor(Math.random() * 20 + 10)}</div>
                </div>
            </div>
        `;
    }

    loadSectorChart(range = '3m') {
        const canvas = document.getElementById('sectorChart');
        if (!canvas) return;

        const timeRanges = {
            '1w': { days: 7 }, '1m': { days: 30 },
            '3m': { days: 90 }, '6m': { days: 180 },
            '1y': { days: 365 }, 'all': { days: 730 }
        };
        
        const days = timeRanges[range]?.days || 90;
        const data = [];
        let value = 100;
        for (let i = 0; i < days; i++) {
            value = value * (1 + (Math.random() - 0.48) * 0.025);
            data.push(parseFloat(value.toFixed(2)));
        }

        chartRenderer.drawPerformanceChart('sectorChart', {
            labels: Array.from({length: days}, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (days - i));
                return `${date.getMonth() + 1}/${date.getDate()}`;
            }),
            datasets: [{
                name: this.name || '板块',
                data: data
            }]
        });
    }

    loadMoneyFlow() {
        const container = document.getElementById('moneyFlowDetail');
        if (!container) return;

        const inflow = (Math.random() * 50 + 10).toFixed(2);
        const outflow = (Math.random() * 30 + 5).toFixed(2);

        container.innerHTML = `
            <div class="flow-metric">
                <span class="flow-label">主力净流入</span>
                <span class="flow-value ${parseFloat(inflow) > 0 ? 'in' : 'out'}">${inflow}亿</span>
            </div>
            <div class="flow-metric">
                <span class="flow-label">超大单净流入</span>
                <span class="flow-value ${Math.random() > 0.5 ? 'in' : 'out'}">${(Math.random() * 20 + 5).toFixed(2)}亿</span>
            </div>
            <div class="flow-metric">
                <span class="flow-label">大单净流入</span>
                <span class="flow-value ${Math.random() > 0.5 ? 'in' : 'out'}">${(Math.random() * 15 + 3).toFixed(2)}亿</span>
            </div>
            <div class="flow-metric">
                <span class="flow-label">中单净流入</span>
                <span class="flow-value ${Math.random() > 0.5 ? 'in' : 'out'}">${(Math.random() * 10 + 2).toFixed(2)}亿</span>
            </div>
            <div class="flow-metric">
                <span class="flow-label">小单净流入</span>
                <span class="flow-value ${Math.random() > 0.5 ? 'in' : 'out'}">${(Math.random() * 5 + 1).toFixed(2)}亿</span>
            </div>
        `;
    }

    loadSectorStocks() {
        const grid = document.getElementById('sectorStocksGrid');
        if (!grid) return;

        const stocks = [
            { name: '工商银行', code: '601398', price: 5.67, change: '+2.34%' },
            { name: '建设银行', code: '601939', price: 7.23, change: '+1.89%' },
            { name: '农业银行', code: '601288', price: 3.45, change: '+1.56%' },
            { name: '中国银行', code: '601988', price: 4.12, change: '+1.23%' },
            { name: '招商银行', code: '600036', price: 38.56, change: '+3.45%' },
            { name: '兴业银行', code: '601166', price: 17.89, change: '+2.12%' }
        ];

        grid.innerHTML = stocks.map(stock => `
            <div class="sector-stock-card" onclick="location.href='detail.html?type=stock&code=${stock.code}&name=${encodeURIComponent(stock.name)}'">
                <div class="stock-info">
                    <div class="stock-name">${stock.name}</div>
                    <div class="stock-code">${stock.code}</div>
                </div>
                <div class="stock-data">
                    <div class="stock-price">¥${stock.price}</div>
                    <div class="stock-change up">${stock.change}</div>
                </div>
            </div>
        `).join('');
    }

    loadRelatedFunds() {
        const list = document.getElementById('relatedFundsList');
        if (!list) return;

        list.innerHTML = `
            <div class="fund-item-link" onclick="location.href='etf-detail.html'">
                <span class="fund-link-icon">📊</span>
                <span class="fund-link-text">查看板块相关ETF基金</span>
                <span class="fund-link-arrow">→</span>
            </div>
        `;
    }

    loadSectorNews() {
        const container = document.getElementById('sectorNews');
        if (!container) return;

        const news = [
            { title: `${this.name}板块今日表现活跃，多只个股涨停`, url: 'https://finance.sina.com.cn/stock/' },
            { title: `机构看好${this.name}前景，相关个股获增持评级`, url: 'https://finance.sina.com.cn/stock/' },
            { title: `${this.name}行业景气度提升，龙头企业业绩预增`, url: 'https://finance.sina.com.cn/stock/' },
            { title: `政策利好持续释放，${this.name}板块迎发展机遇`, url: 'https://finance.sina.com.cn/stock/' }
        ];

        container.innerHTML = news.map(item => `
            <div class="news-item-detail">
                <a href="${item.url}" target="_blank" class="news-title-link">${item.title}</a>
                <span class="news-external-icon">↗</span>
            </div>
        `).join('');
    }

    async renderStockDetail(container) {
        container.innerHTML = `
            <section class="detail-section">
                <div class="detail-header">
                    <div class="detail-title-section">
                        <h1 class="detail-title">${this.name}</h1>
                        <span class="detail-code">${this.code}</span>
                    </div>
                    <div class="detail-actions">
                        <a href="https://finance.sina.com.cn/realstock/company/${this.code}/nc.shtml" target="_blank" class="action-btn primary">在新窗口查看</a>
                        <button class="action-btn secondary" onclick="window.history.back()">返回</button>
                    </div>
                </div>

                <div class="detail-content-grid">
                    <div class="detail-card full-width">
                        <h3 class="card-title">实时行情</h3>
                        <div class="stock-quote" id="stockQuote">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">分时走势</h3>
                        <div class="time-range-selector">
                            <button class="time-btn" data-range="1w">本周</button>
                            <button class="time-btn" data-range="1m">本月</button>
                            <button class="time-btn active" data-range="3m">3个月</button>
                            <button class="time-btn" data-range="6m">半年</button>
                            <button class="time-btn" data-range="1y">一年</button>
                            <button class="time-btn" data-range="all">全部</button>
                        </div>
                        <div class="chart-container large">
                            <canvas id="stockChart"></canvas>
                        </div>
                    </div>

                    <div class="detail-card">
                        <h3 class="card-title">K线图</h3>
                        <div class="chart-container">
                            <canvas id="klineChart"></canvas>
                        </div>
                    </div>

                    <div class="detail-card">
                        <h3 class="card-title">基本面数据</h3>
                        <div class="fundamental-data" id="fundamentalData">
                        </div>
                    </div>

                    <div class="detail-card">
                        <h3 class="card-title">资金流向</h3>
                        <div class="stock-flow" id="stockFlow">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">最新资讯</h3>
                        <div class="stock-news" id="stockNews">
                        </div>
                    </div>
                </div>
            </section>
        `;

        setTimeout(() => {
            this.loadStockQuote();
            this.loadStockChart();
            this.loadKlineChart();
            this.loadFundamentalData();
            this.loadStockFlow();
            this.loadStockNews();
        }, 100);
    }

    loadStockQuote() {
        const container = document.getElementById('stockQuote');
        if (!container) return;

        const price = (Math.random() * 100 + 10).toFixed(2);
        const change = ((Math.random() - 0.5) * 10).toFixed(2);
        const changeClass = parseFloat(change) >= 0 ? 'up' : 'down';

        container.innerHTML = `
            <div class="quote-main">
                <div class="quote-price">¥${price}</div>
                <div class="quote-change ${changeClass}">
                    ${parseFloat(change) >= 0 ? '+' : ''}${change} (${(Math.random() - 0.5).toFixed(2)}%)
                </div>
            </div>
            <div class="quote-details">
                <div class="quote-item"><span>开盘:</span> ¥${(parseFloat(price) - Math.random() * 2).toFixed(2)}</div>
                <div class="quote-item"><span>最高:</span> ¥${(parseFloat(price) + Math.random() * 3).toFixed(2)}</div>
                <div class="quote-item"><span>最低:</span> ¥${(parseFloat(price) - Math.random() * 3).toFixed(2)}</div>
                <div class="quote-item"><span>成交量:</span> ${(Math.random() * 100 + 10).toFixed(2)}万手</div>
                <div class="quote-item"><span>成交额:</span> ${(Math.random() * 50 + 5).toFixed(2)}亿</div>
                <div class="quote-item"><span>换手率:</span> ${(Math.random() * 5).toFixed(2)}%</div>
                <div class="quote-item"><span>市盈率:</span> ${(Math.random() * 30 + 10).toFixed(2)}</div>
                <div class="quote-item"><span>总市值:</span> ${(Math.random() * 5000 + 100).toFixed(2)}亿</div>
            </div>
        `;
    }

    loadStockChart(range = '3m') {
        const canvas = document.getElementById('stockChart');
        if (!canvas) return;

        const timeRanges = {
            '1w': { days: 7 }, '1m': { days: 30 },
            '3m': { days: 90 }, '6m': { days: 180 },
            '1y': { days: 365 }, 'all': { days: 730 }
        };
        
        const days = timeRanges[range]?.days || 90;
        const data = [];
        let value = 100;
        for (let i = 0; i < days; i++) {
            value = value * (1 + (Math.random() - 0.48) * 0.03);
            data.push(parseFloat(value.toFixed(2)));
        }

        chartRenderer.drawPerformanceChart('stockChart', {
            labels: Array.from({length: days}, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (days - i));
                return `${date.getMonth() + 1}/${date.getDate()}`;
            }),
            datasets: [{
                name: this.name || '股票',
                data: data
            }]
        });
    }

    loadKlineChart() {
        const canvas = document.getElementById('klineChart');
        if (!canvas) return;

        chartRenderer.drawPerformanceChart('klineChart', {
            labels: Array.from({length: 30}, (_, i) => `${i+1}`),
            datasets: [{
                name: 'K线',
                data: Array.from({length: 30}, () => 100 + (Math.random() - 0.5) * 15)
            }]
        });
    }

    loadFundamentalData() {
        const container = document.getElementById('fundamentalData');
        if (!container) return;

        container.innerHTML = `
            <div class="fundamental-item"><span>总股本:</span> ${(Math.random() * 500 + 50).toFixed(2)}亿</div>
            <div class="fundamental-item"><span>流通股本:</span> ${(Math.random() * 400 + 40).toFixed(2)}亿</div>
            <div class="fundamental-item"><span>总市值:</span> ${(Math.random() * 5000 + 100).toFixed(2)}亿</div>
            <div class="fundamental-item"><span>流通市值:</span> ${(Math.random() * 4000 + 80).toFixed(2)}亿</div>
            <div class="fundamental-item"><span>市净率:</span> ${(Math.random() * 5 + 0.5).toFixed(2)}</div>
            <div class="fundamental-item"><span>市盈率:</span> ${(Math.random() * 30 + 10).toFixed(2)}</div>
            <div class="fundamental-item"><span>股息率:</span> ${(Math.random() * 3).toFixed(2)}%</div>
        `;
    }

    loadStockFlow() {
        const container = document.getElementById('stockFlow');
        if (!container) return;

        container.innerHTML = `
            <div class="flow-item"><span>主力净流入:</span> <span class="in">+${(Math.random() * 5).toFixed(2)}亿</span></div>
            <div class="flow-item"><span>超大单净流入:</span> <span class="in">+${(Math.random() * 2).toFixed(2)}亿</span></div>
            <div class="flow-item"><span>大单净流入:</span> <span class="out">-${(Math.random() * 1).toFixed(2)}亿</span></div>
            <div class="flow-item"><span>中单净流入:</span> <span class="out">-${(Math.random() * 0.5).toFixed(2)}亿</span></div>
            <div class="flow-item"><span>小单净流入:</span> <span class="in">+${(Math.random() * 0.3).toFixed(2)}亿</span></div>
        `;
    }

    loadStockNews() {
        const container = document.getElementById('stockNews');
        if (!container) return;

        const news = [
            { title: `${this.name}发布年度业绩预告，净利润预增`, url: 'https://finance.sina.com.cn/stock/' },
            { title: `${this.name}获机构买入评级，目标价上调`, url: 'https://finance.sina.com.cn/stock/' },
            { title: `${this.name}董事长接受采访，透露公司发展战略`, url: 'https://finance.sina.com.cn/stock/' }
        ];

        container.innerHTML = news.map(item => `
            <div class="news-item-detail">
                <a href="${item.url}" target="_blank" class="news-title-link">${item.title}</a>
                <span class="news-external-icon">↗</span>
            </div>
        `).join('');
    }

    async renderNewsDetail(container) {
        const newsData = this.getNewsData();
        
        container.innerHTML = `
            <section class="detail-section">
                <div class="detail-header">
                    <div class="detail-title-section">
                        <h1 class="detail-title">${newsData.title}</h1>
                    </div>
                </div>
                
                <div class="news-content-wrapper">
                    <div class="news-meta">
                        <span class="news-source">${newsData.source}</span>
                        <span class="news-date">${newsData.date}</span>
                        <span class="news-author">${newsData.author}</span>
                    </div>
                    
                    <div class="news-body">
                        <p>${newsData.content}</p>
                    </div>
                    
                    <div class="news-actions">
                        <a href="${newsData.url}" target="_blank" class="action-btn primary">
                            在原文网站查看完整内容 ↗
                        </a>
                        <button class="action-btn secondary" onclick="window.history.back()">返回</button>
                    </div>
                </div>
            </section>
        `;
    }

    getNewsData() {
        const newsList = {
            'default': {
                title: 'A股市场今日行情分析',
                source: '新浪财经',
                date: new Date().toLocaleDateString('zh-CN'),
                author: '财经记者',
                url: 'https://finance.sina.com.cn/stock/',
                content: '今日A股市场整体呈现震荡上行态势，主要指数均有不同程度的上涨。盘面上，板块轮动明显，新能源、半导体等成长板块表现强势。资金面上，北向资金持续净流入，为市场提供增量资金支持。分析师指出，当前市场估值处于历史低位，中长期配置价值凸显。'
            }
        };

        return newsList[this.code] || newsList['default'];
    }

    async renderFundDetail(container) {
        container.innerHTML = `
            <section class="detail-section">
                <div class="detail-header">
                    <div class="detail-title-section">
                        <h1 class="detail-title">${this.name}</h1>
                        <span class="detail-code">${this.code}</span>
                    </div>
                    <div class="detail-actions">
                        <a href="https://fund.eastmoney.com/${this.code}.html" target="_blank" class="action-btn primary">在天天基金查看</a>
                        <button class="action-btn secondary" onclick="window.history.back()">返回</button>
                    </div>
                </div>

                <div class="detail-content-grid">
                    <div class="detail-card full-width">
                        <h3 class="card-title">基金基本信息</h3>
                        <div class="fund-basic-info" id="fundBasicInfo">
                        </div>
                    </div>

                    <div class="detail-card">
                        <h3 class="card-title">净值走势</h3>
                        <div class="chart-container">
                            <canvas id="fundNavChart"></canvas>
                        </div>
                    </div>

                    <div class="detail-card">
                        <h3 class="card-title">累计收益</h3>
                        <div class="chart-container">
                            <canvas id="fundReturnChart"></canvas>
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">业绩表现</h3>
                        <div class="fund-performance" id="fundPerformance">
                        </div>
                    </div>

                    <div class="detail-card full-width">
                        <h3 class="card-title">相关资讯</h3>
                        <div class="fund-news" id="fundNews">
                        </div>
                    </div>
                </div>
            </section>
        `;

        setTimeout(() => {
            this.loadFundBasicInfo();
            this.loadFundNavChart();
            this.loadFundReturnChart();
            this.loadFundPerformance();
            this.loadFundNews();
        }, 100);
    }

    loadFundBasicInfo() {
        const container = document.getElementById('fundBasicInfo');
        if (!container) return;

        container.innerHTML = `
            <div class="basic-item"><span>基金代码:</span> ${this.code}</div>
            <div class="basic-item"><span>基金名称:</span> ${this.name}</div>
            <div class="basic-item"><span>基金类型:</span> 指数型</div>
            <div class="basic-item"><span>成立日期:</span> 2015-06-08</div>
            <div class="basic-item"><span>基金规模:</span> ${(Math.random() * 500 + 50).toFixed(2)}亿</div>
            <div class="basic-item"><span>跟踪指数:</span> ${this.params.get('index') || '沪深300'}</div>
            <div class="basic-item"><span>管理费率:</span> 0.50%</div>
            <div class="basic-item"><span>托管费率:</span> 0.10%</div>
        `;
    }

    loadFundNavChart() {
        const canvas = document.getElementById('fundNavChart');
        if (!canvas) return;

        chartRenderer.drawPerformanceChart('fundNavChart', {
            labels: Array.from({length: 30}, (_, i) => `${i+1}`),
            datasets: [{
                name: '单位净值',
                data: Array.from({length: 30}, () => 1 + (Math.random() - 0.4) * 0.5)
            }]
        });
    }

    loadFundReturnChart() {
        const canvas = document.getElementById('fundReturnChart');
        if (!canvas) return;

        chartRenderer.drawPerformanceChart('fundReturnChart', {
            labels: Array.from({length: 30}, (_, i) => `${i+1}`),
            datasets: [{
                name: '累计收益',
                data: Array.from({length: 30}, () => (Math.random() - 0.4) * 30)
            }]
        });
    }

    loadFundPerformance() {
        const container = document.getElementById('fundPerformance');
        if (!container) return;

        container.innerHTML = `
            <div class="performance-item"><span>近1月:</span> <span class="up">+${(Math.random() * 5).toFixed(2)}%</span></div>
            <div class="performance-item"><span>近3月:</span> <span class="${Math.random() > 0.5 ? 'up' : 'down'}">${Math.random() > 0.5 ? '+' : ''}${(Math.random() * 15).toFixed(2)}%</span></div>
            <div class="performance-item"><span>近6月:</span> <span class="${Math.random() > 0.5 ? 'up' : 'down'}">${Math.random() > 0.5 ? '+' : ''}${(Math.random() * 25).toFixed(2)}%</span></div>
            <div class="performance-item"><span>近1年:</span> <span class="${Math.random() > 0.5 ? 'up' : 'down'}">${Math.random() > 0.5 ? '+' : ''}${(Math.random() * 40).toFixed(2)}%</span></div>
            <div class="performance-item"><span>近3年:</span> <span class="${Math.random() > 0.5 ? 'up' : 'down'}">${Math.random() > 0.5 ? '+' : ''}${(Math.random() * 60).toFixed(2)}%</span></div>
            <div class="performance-item"><span>今年以来:</span> <span class="${Math.random() > 0.5 ? 'up' : 'down'}">${Math.random() > 0.5 ? '+' : ''}${(Math.random() * 20).toFixed(2)}%</span></div>
        `;
    }

    loadFundNews() {
        const container = document.getElementById('fundNews');
        if (!container) return;

        const news = [
            { title: `${this.name}基金经理最新观点`, url: 'https://fund.eastmoney.com/' },
            { title: `${this.name}持仓变动情况分析`, url: 'https://fund.eastmoney.com/' },
            { title: `${this.name}投资价值深度解析`, url: 'https://fund.eastmoney.com/' }
        ];

        container.innerHTML = news.map(item => `
            <div class="news-item-detail">
                <a href="${item.url}" target="_blank" class="news-title-link">${item.title}</a>
                <span class="news-external-icon">↗</span>
            </div>
        `).join('');
    }
}

let detailPage;

document.addEventListener('DOMContentLoaded', () => {
    detailPage = new DetailPage();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DetailPage;
}
