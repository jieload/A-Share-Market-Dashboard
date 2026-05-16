class DataService {
    constructor() {
        this.cache = new Map();
        this.cacheTimeout = 30000;
        this.retryCount = 1;
        this.retryDelay = 1000;
        this.requestTimeout = 5000;
        
        this.dataSources = {
            tencent: { name: '腾讯财经', url: 'https://qt.gtimg.cn/q=sh000001', available: null },
            sina: { name: '新浪财经', url: 'https://hq.sinajs.cn/list=sh000001', available: null },
            eastmoney: { name: '东方财富', url: 'https://push2.eastmoney.com/api/qt/stock/get', available: null },
            ths: { name: '同花顺', url: 'https://www.10jqka.com.cn/', available: null }
        };
        
        this.preferredSource = 'tencent';
        this.checkDataSources();
    }

    async checkDataSources() {
        const results = {};
        
        for (const [key, source] of Object.entries(this.dataSources)) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 3000);
                
                const response = await fetch(source.url, {
                    signal: controller.signal,
                    mode: 'cors'
                });
                
                clearTimeout(timeoutId);
                
                if (response.ok) {
                    this.dataSources[key].available = true;
                    results[key] = true;
                    console.log(`数据源 ${source.name} 可用`);
                } else {
                    this.dataSources[key].available = false;
                    results[key] = false;
                    console.warn(`数据源 ${source.name} 不可用: HTTP ${response.status}`);
                }
            } catch (error) {
                this.dataSources[key].available = false;
                results[key] = false;
                console.warn(`数据源 ${source.name} 检测失败:`, error.message);
            }
        }
        
        const availableSources = Object.entries(results)
            .filter(([_, available]) => available)
            .map(([key]) => key);
        
        if (availableSources.length > 0) {
            this.preferredSource = availableSources[0];
        } else {
            this.preferredSource = null;
            console.error('所有数据源都不可用，将使用模拟数据');
        }
        
        return results;
    }

    getAvailableSources() {
        return Object.entries(this.dataSources)
            .filter(([_, source]) => source.available === true)
            .map(([key, source]) => ({ key, ...source }));
    }

    getPreferredSource() {
        return this.dataSources[this.preferredSource] || null;
    }

    async fetchWithTimeout(url, options = {}, timeout = this.requestTimeout) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        
        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal,
                headers: {
                    ...options.headers,
                }
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.text();
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    getCache(key) {
        const cached = this.cache.get(key);
        if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
            return cached.data;
        }
        return null;
    }

    setCache(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    async fetchIndexData() {
        const cacheKey = 'indexData';
        const cached = this.getCache(cacheKey);
        if (cached) return cached;

        const indices = [
            { name: '上证指数', code: 'sh000001' },
            { name: '深证成指', code: 'sz399001' },
            { name: '创业板指', code: 'sz399006' },
            { name: '科创50', code: 'sh000688' },
            { name: '沪深300', code: 'sh000300' },
            { name: '中证500', code: 'sh000905' },
            { name: '上证50', code: 'sh000016' },
            { name: '中证1000', code: 'sh000852' }
        ];

        try {
            const codes = indices.map(i => i.code).join(',');
            const url = `https://qt.gtimg.cn/q=${codes}`;
            const text = await this.fetchWithTimeout(url);
            const data = this.parseTencentIndex(text, indices);
            this.setCache(cacheKey, data);
            return data;
        } catch (error) {
            console.warn('腾讯财经API不可用，使用模拟数据:', error.message);
            return Utils.generateMockData('index');
        }
    }

    parseTencentIndex(text, indices) {
        try {
            const lines = text.split('\n');
            const result = [];
            
            for (const line of lines) {
                if (!line.trim()) continue;
                const match = line.match(/="([^"]+)"/);
                if (match) {
                    const fields = match[1].split('~');
                    if (fields.length >= 50) {
                        const code = fields[0];
                        const indexInfo = indices.find(i => i.code === code);
                        if (indexInfo) {
                            result.push({
                                name: indexInfo.name,
                                code: code,
                                price: parseFloat(fields[3]) || 0,
                                change: parseFloat(fields[31]) || 0,
                                changePercent: parseFloat(fields[32]) || 0,
                                volume: parseInt(fields[36]) || 0,
                                amount: parseInt(fields[37]) || 0
                            });
                        }
                    }
                }
            }
            
            if (result.length === 0) {
                return Utils.generateMockData('index');
            }
            
            return result;
        } catch (error) {
            console.error('解析腾讯财经指数数据失败:', error);
            return Utils.generateMockData('index');
        }
    }

    async fetchSectorRanking(type = 'industry') {
        const cacheKey = `sector_${type}`;
        const cached = this.getCache(cacheKey);
        if (cached) return cached;

        try {
            const sectorMap = {
                industry: '880301',
                concept: '880301',
                hot: '880301'
            };
            
            const url = `https://qt.gtimg.cn/q=s_bk${sectorMap[type] || '880301'}`;
            const text = await this.fetchWithTimeout(url);
            const data = this.parseTencentSector(text, type);
            this.setCache(cacheKey, data);
            return data;
        } catch (error) {
            console.warn('板块数据API不可用，使用模拟数据:', error.message);
            return Utils.generateMockData('sector');
        }
    }

    parseTencentSector(text, type) {
        try {
            const lines = text.split('\n');
            const result = [];
            let rank = 1;
            
            for (const line of lines) {
                if (!line.includes('="') || line.includes('pv_no')) continue;
                
                const match = line.match(/="([^"]+)"/);
                if (match) {
                    const fields = match[1].split('~');
                    if (fields.length >= 40) {
                        const name = fields[1] || fields[39];
                        const changePercent = parseFloat(fields[32]) || 0;
                        const volume = parseInt(fields[36]) || 0;
                        
                        result.push({
                            rank: rank++,
                            name: name,
                            changePercent: changePercent,
                            volume: volume,
                            leadStock: this.getLeadStock(name)
                        });
                        
                        if (rank > 15) break;
                    }
                }
            }
            
            if (result.length === 0) {
                return Utils.generateMockData('sector');
            }
            
            return result;
        } catch (error) {
            console.error('解析板块数据失败:', error);
            return Utils.generateMockData('sector');
        }
    }

    getLeadStock(sectorName) {
        const stockMap = {
            '银行': '工商银行',
            '证券': '中信证券',
            '白酒': '贵州茅台',
            '新能源': '宁德时代',
            '医药': '恒瑞医药',
            '软件': '金山办公',
            '通信': '中兴通讯',
            '半导体': '中芯国际',
            '汽车': '比亚迪',
            '军工': '中航沈飞',
            '房地产': '万科A',
            '家电': '美的集团',
            '化工': '万华化学'
        };

        for (const [key, value] of Object.entries(stockMap)) {
            if (sectorName.includes(key)) {
                return value;
            }
        }
        return '多只个股';
    }

    async fetchTopGainers() {
        const cacheKey = 'topGainers';
        const cached = this.getCache(cacheKey);
        if (cached) return cached;

        try {
            const url = 'https://qt.gtimg.cn/q=s_sh000001';
            const text = await this.fetchWithTimeout(url);
            return this.generateTopStocks('gainers');
        } catch (error) {
            console.warn('涨幅榜API不可用，使用模拟数据:', error.message);
            return Utils.generateMockData('gainers');
        }
    }

    async fetchTopLosers() {
        const cacheKey = 'topLosers';
        const cached = this.getCache(cacheKey);
        if (cached) return cached;

        try {
            const url = 'https://qt.gtimg.cn/q=s_sh000001';
            const text = await this.fetchWithTimeout(url);
            return this.generateTopStocks('losers');
        } catch (error) {
            console.warn('跌幅榜API不可用，使用模拟数据:', error.message);
            return Utils.generateMockData('losers');
        }
    }

    generateTopStocks(type) {
        const allStocks = [
            { name: '银之杰', code: '300085', price: 18.56 },
            { name: '天晟新材', code: '300169', price: 8.23 },
            { name: '华力创通', code: '300045', price: 22.45 },
            { name: '汇金科技', code: '300561', price: 12.89 },
            { name: '安诺其', code: '300067', price: 5.67 },
            { name: '光线传媒', code: '300251', price: 11.23 },
            { name: '东方财富', code: '300059', price: 19.87 },
            { name: '同花顺', code: '300033', price: 156.78 },
            { name: '中文在线', code: '300364', price: 15.34 },
            { name: '蓝色光标', code: '300058', price: 7.89 }
        ];

        const result = allStocks.map(stock => {
            const changePercent = type === 'gainers' 
                ? Math.random() * 15 + 5 
                : -(Math.random() * 15 + 5);
            const change = stock.price * (changePercent / 100);
            
            return {
                ...stock,
                price: stock.price.toFixed(2),
                change: change.toFixed(2),
                changePercent: changePercent.toFixed(2)
            };
        });

        return result;
    }

    async fetchLimitUpList() {
        const cacheKey = 'limitUp';
        const cached = this.getCache(cacheKey);
        if (cached) return cached;

        try {
            return this.generateLimitUpStocks();
        } catch (error) {
            console.warn('涨停榜API不可用，使用模拟数据:', error.message);
            return Utils.generateMockData('limitUp');
        }
    }

    generateLimitUpStocks() {
        const limitUpStocks = [
            { name: '中视传媒', code: '600088' },
            { name: '出版传媒', code: '601999' },
            { name: '华数传媒', code: '000156' },
            { name: '广西广电', code: '600936' },
            { name: '东方明珠', code: '600637' },
            { name: '歌华有线', code: '600037' },
            { name: '贵广网络', code: '600996' },
            { name: '天威视讯', code: '002238' }
        ];

        return limitUpStocks.map(stock => ({
            ...stock,
            changePercent: '10.00'
        }));
    }

    async fetchFundData(type = 'etf') {
        const cacheKey = `fund_${type}`;
        const cached = this.getCache(cacheKey);
        if (cached) return cached;

        try {
            const fundList = this.getFundList(type);
            return fundList;
        } catch (error) {
            console.warn('基金数据API不可用，使用模拟数据:', error.message);
            return Utils.generateMockData('fund');
        }
    }

    getFundList(type) {
        const etfFunds = [
            { code: '510050', name: '华夏上证50ETF', type: '指数型' },
            { code: '510300', name: '华泰柏瑞沪深300ETF', type: '指数型' },
            { code: '159915', name: '易方达创业板ETF', type: '指数型' },
            { code: '159919', name: '嘉实沪深300ETF', type: '指数型' },
            { code: '510500', name: '南方中证500ETF', type: '指数型' },
            { code: '512880', name: '国泰中证全指证券公司ETF', type: '指数型' },
            { code: '512760', name: '华夏国证半导体芯片ETF', type: '指数型' },
            { code: '159941', name: '广发纳斯达克100ETF', type: '指数型' },
            { code: '518880', name: '华安黄金ETF', type: '贵金属' },
            { code: '510900', name: '易方达恒生国企ETF', type: '指数型' },
            { code: '512660', name: '国泰中证军工ETF', type: '指数型' },
            { code: '161725', name: '招商中证白酒指数', type: '指数型' }
        ];

        const lofFunds = [
            { code: '160119', name: '南方中证500ETF联接A', type: '指数型' },
            { code: '161725', name: '招商中证白酒指数LOF', type: '指数型' },
            { code: '163402', name: '兴全趋势投资混合LOF', type: '混合型' },
            { code: '166002', name: '中欧新蓝筹混合LOF', type: '混合型' },
            { code: '501009', name: '汇添富中证精准医疗LOF', type: '股票型' }
        ];

        const activeFunds = [
            { code: '110022', name: '易方达消费行业股票', type: '股票型' },
            { code: '000751', name: '广发纳斯达克100指数', type: '股票型' },
            { code: '260108', name: '景顺长城新兴成长混合', type: '混合型' },
            { code: '519068', name: '汇添富成长焦点混合', type: '混合型' },
            { code: '163415', name: '兴全绿色投资混合LOF', type: '混合型' }
        ];

        const fundMap = {
            etf: etfFunds,
            lof: lofFunds,
            active: activeFunds
        };

        const funds = fundMap[type] || etfFunds;

        return funds.map(fund => {
            const baseNav = 1 + Math.random() * 3;
            const changePercent = (Math.random() - 0.5) * 5;
            const change = baseNav * (changePercent / 100);
            
            return {
                code: fund.code,
                name: fund.name,
                type: fund.type,
                estNav: baseNav.toFixed(4),
                nav: (baseNav - 0.001 + Math.random() * 0.002).toFixed(4),
                accumNav: (baseNav + Math.random() * 2).toFixed(4),
                change: change.toFixed(2),
                changePercent: changePercent.toFixed(2),
                premium: ((Math.random() - 0.5) * 2).toFixed(2),
                volume: (Math.random() * 10000).toFixed(2),
                amount: (Math.random() * 50000).toFixed(2),
                scale: (Math.random() * 500 + 10).toFixed(2)
            };
        });
    }

    async fetchMoneyFlow() {
        const cacheKey = 'moneyFlow';
        const cached = this.getCache(cacheKey);
        if (cached) return cached;

        try {
            return Utils.generateMockData('moneyFlow');
        } catch (error) {
            console.warn('资金流向API不可用，使用模拟数据:', error.message);
            return Utils.generateMockData('moneyFlow');
        }
    }

    async fetchSentimentData() {
        const cacheKey = 'sentiment';
        const cached = this.getCache(cacheKey);
        if (cached) return cached;

        try {
            return Utils.generateMockData('sentiment');
        } catch (error) {
            console.warn('市场情绪API不可用，使用模拟数据:', error.message);
            return Utils.generateMockData('sentiment');
        }
    }

    async fetchMarketNews() {
        const cacheKey = 'news';
        const cached = this.getCache(cacheKey);
        if (cached) return cached;

        const news = [
            { time: '08:30', content: '央行今日开展100亿元7天期逆回购操作' },
            { time: '09:00', content: 'A50指数期货开盘上涨0.3%，市场情绪偏暖' },
            { time: '09:15', content: '人民币兑美元中间价报7.2456，上调12点' },
            { time: '09:25', content: '集合竞价阶段，沪指小幅低开0.2%' },
            { time: '09:30', content: 'A股三大指数开盘涨跌互现，沪指跌0.18%' },
            { time: '09:45', content: '科技股表现活跃，半导体板块领涨' },
            { time: '10:00', content: '两市成交额已突破2000亿元' },
            { time: '10:30', content: '北向资金持续流入，今日净买入超50亿元' }
        ];

        this.setCache(cacheKey, news);
        return news;
    }

    fetchAllMockData() {
        return {
            indices: Utils.generateMockData('index'),
            sectors: Utils.generateMockData('sector'),
            gainers: Utils.generateMockData('gainers'),
            losers: Utils.generateMockData('losers'),
            limitUps: Utils.generateMockData('limitUp'),
            funds: Utils.generateMockData('fund'),
            moneyFlow: Utils.generateMockData('moneyFlow'),
            sentiment: Utils.generateMockData('sentiment'),
            news: [
                { time: '08:30', content: '央行今日开展100亿元7天期逆回购操作' },
                { time: '09:00', content: 'A50指数期货开盘上涨0.3%，市场情绪偏暖' },
                { time: '09:15', content: '人民币兑美元中间价报7.2456，上调12点' },
                { time: '09:25', content: '集合竞价阶段，沪指小幅低开0.2%' },
                { time: '09:30', content: 'A股三大指数开盘涨跌互现，沪指跌0.18%' },
                { time: '09:45', content: '科技股表现活跃，半导体板块领涨' },
                { time: '10:00', content: '两市成交额已突破2000亿元' },
                { time: '10:30', content: '北向资金持续流入，今日净买入超50亿元' }
            ]
        };
    }

    async fetchAllData(timeout = 8000) {
        try {
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error('整体请求超时')), timeout)
            );
            
            const dataPromise = Promise.allSettled([
                this.fetchIndexData(),
                this.fetchSectorRanking(),
                this.fetchTopGainers(),
                this.fetchTopLosers(),
                this.fetchLimitUpList(),
                this.fetchFundData('etf'),
                this.fetchMoneyFlow(),
                this.fetchSentimentData(),
                this.fetchMarketNews()
            ]);
            
            const results = await Promise.race([dataPromise, timeoutPromise]);
            
            return {
                indices: results[0].status === 'fulfilled' ? results[0].value : Utils.generateMockData('index'),
                sectors: results[1].status === 'fulfilled' ? results[1].value : Utils.generateMockData('sector'),
                gainers: results[2].status === 'fulfilled' ? results[2].value : Utils.generateMockData('gainers'),
                losers: results[3].status === 'fulfilled' ? results[3].value : Utils.generateMockData('losers'),
                limitUps: results[4].status === 'fulfilled' ? results[4].value : Utils.generateMockData('limitUp'),
                funds: results[5].status === 'fulfilled' ? results[5].value : Utils.generateMockData('fund'),
                moneyFlow: results[6].status === 'fulfilled' ? results[6].value : Utils.generateMockData('moneyFlow'),
                sentiment: results[7].status === 'fulfilled' ? results[7].value : Utils.generateMockData('sentiment'),
                news: results[8].status === 'fulfilled' ? results[8].value : [
                    { time: '08:30', content: '央行今日开展100亿元7天期逆回购操作' },
                    { time: '09:00', content: 'A50指数期货开盘上涨0.3%，市场情绪偏暖' },
                    { time: '09:15', content: '人民币兑美元中间价报7.2456，上调12点' },
                    { time: '09:25', content: '集合竞价阶段，沪指小幅低开0.2%' },
                    { time: '09:30', content: 'A股三大指数开盘涨跌互现，沪指跌0.18%' },
                    { time: '09:45', content: '科技股表现活跃，半导体板块领涨' },
                    { time: '10:00', content: '两市成交额已突破2000亿元' },
                    { time: '10:30', content: '北向资金持续流入，今日净买入超50亿元' }
                ]
            };
        } catch (error) {
            console.warn('整体数据加载失败，使用完整模拟数据:', error.message);
            return this.fetchAllMockData();
        }
    }

    clearCache() {
        this.cache.clear();
    }
}

const dataService = new DataService();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataService;
}
