const Utils = {
    formatNumber(num, decimals = 2) {
        if (num === null || num === undefined || isNaN(Number(num)))
            return '--';
        return Number(num).toFixed(decimals);
    },
    formatPrice(price) {
        if (!price && price !== 0)
            return '--';
        return Number(price).toFixed(2);
    },
    formatChange(change) {
        if (!change && change !== 0)
            return '--';
        const sign = Number(change) >= 0 ? '+' : '';
        return sign + Number(change).toFixed(2);
    },
    formatPercent(percent) {
        if (!percent && percent !== 0)
            return '--';
        const sign = Number(percent) >= 0 ? '+' : '';
        return sign + Number(percent).toFixed(2) + '%';
    },
    formatVolume(volume) {
        if (!volume)
            return '--';
        const num = Number(volume);
        if (num >= 100000000) {
            return (num / 100000000).toFixed(2) + '亿';
        }
        else if (num >= 10000) {
            return (num / 10000).toFixed(2) + '万';
        }
        return num.toLocaleString();
    },
    formatAmount(amount) {
        if (!amount)
            return '--';
        const num = Number(amount);
        if (num >= 100000000) {
            return (num / 100000000).toFixed(2) + '亿';
        }
        else if (num >= 10000) {
            return (num / 10000).toFixed(2) + '万';
        }
        return num.toLocaleString();
    },
    formatMoneyFlow(value) {
        if (!value)
            return '--';
        const num = Number(value);
        const absValue = Math.abs(num);
        let formatted;
        if (absValue >= 100000000) {
            formatted = (absValue / 100000000).toFixed(2) + '亿';
        }
        else if (absValue >= 10000) {
            formatted = (absValue / 10000).toFixed(2) + '万';
        }
        else {
            formatted = absValue.toFixed(2);
        }
        return num >= 0 ? '+' + formatted : '-' + formatted;
    },
    formatTime(date) {
        const d = date || new Date();
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    },
    formatDate(date) {
        const d = date || new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },
    getMarketStatus() {
        const now = new Date();
        const day = now.getDay();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const currentTime = hours * 60 + minutes;
        if (day === 0 || day === 6) {
            return { status: 'closed', text: '周末休市' };
        }
        if (currentTime >= 9 * 60 + 30 && currentTime < 11 * 60 + 30) {
            return { status: 'trading', text: '盘中 - 上午' };
        }
        if (currentTime >= 13 * 60 && currentTime < 15 * 60) {
            return { status: 'trading', text: '盘中 - 下午' };
        }
        if (currentTime >= 9 * 60 && currentTime < 9 * 60 + 30) {
            return { status: 'trading', text: '集合竞价' };
        }
        if (currentTime >= 11 * 60 + 30 && currentTime < 13 * 60) {
            return { status: 'trading', text: '午间休市' };
        }
        return { status: 'closed', text: '已休市' };
    },
    getChangeClass(change) {
        const num = Number(change);
        if (num > 0)
            return 'up';
        if (num < 0)
            return 'down';
        return 'flat';
    },
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    throttle(func, limit) {
        let inThrottle = false;
        return function (...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => { inThrottle = false; }, limit);
            }
        };
    },
    generateMockData(type, count = 10) {
        const mockData = [];
        const sectors = [
            '银行', '证券', '保险', '房地产', '白酒', '新能源', '半导体',
            '医药', '军工', '软件服务', '通信设备', '汽车', '家电', '化工'
        ];
        const stocks = [
            { name: '工商银行', code: '601398' },
            { name: '建设银行', code: '601939' },
            { name: '中国平安', code: '601318' },
            { name: '贵州茅台', code: '600519' },
            { name: '宁德时代', code: '300750' },
            { name: '比亚迪', code: '002594' },
            { name: '中信证券', code: '600030' },
            { name: '东方财富', code: '300059' },
            { name: '隆基绿能', code: '601012' },
            { name: '招商银行', code: '600036' },
            { name: '五粮液', code: '000858' },
            { name: '恒瑞医药', code: '600276' }
        ];
        const fundTypes = ['指数型', '股票型', '债券型', '货币型', '混合型'];
        switch (type) {
            case 'index': {
                const indices = [
                    { name: '上证指数', code: 'sh000001', base: 3150 },
                    { name: '深证成指', code: 'sz399001', base: 10500 },
                    { name: '创业板指', code: 'sz399006', base: 2100 },
                    { name: '科创50', code: 'sh000688', base: 780 },
                    { name: '沪深300', code: 'sh000300', base: 3800 },
                    { name: '中证500', code: 'sh000905', base: 5600 },
                    { name: '上证50', code: 'sh000016', base: 2500 },
                    { name: '中证1000', code: 'sh000852', base: 6800 }
                ];
                return indices.map(idx => ({
                    ...idx,
                    price: idx.base + (Math.random() - 0.5) * idx.base * 0.02,
                    change: (Math.random() - 0.5) * 50,
                    changePercent: (Math.random() - 0.5) * 3,
                    volume: Math.floor(Math.random() * 500000000) + 100000000,
                    amount: Math.floor(Math.random() * 50000000000) + 10000000000
                }));
            }
            case 'sector': {
                const shuffledSectors = [...sectors].sort(() => Math.random() - 0.5);
                return shuffledSectors.slice(0, count).map((sector, i) => ({
                    rank: i + 1,
                    name: sector,
                    changePercent: (Math.random() - 0.5) * 6,
                    volume: Math.floor(Math.random() * 1000000000) + 100000000,
                    leadStock: stocks[Math.floor(Math.random() * stocks.length)].name
                }));
            }
            case 'gainers': {
                const sortedByGain = [...stocks].sort(() => Math.random() - 0.5);
                return sortedByGain.slice(0, count).map(stock => ({
                    ...stock,
                    price: (Math.random() * 200 + 10).toFixed(2),
                    change: (Math.random() * 15 + 5).toFixed(2),
                    changePercent: (Math.random() * 15 + 5).toFixed(2)
                }));
            }
            case 'losers': {
                const sortedByLoss = [...stocks].sort(() => Math.random() - 0.5);
                return sortedByLoss.slice(0, count).map(stock => ({
                    ...stock,
                    price: (Math.random() * 200 + 10).toFixed(2),
                    change: (-Math.random() * 15 - 5).toFixed(2),
                    changePercent: (-Math.random() * 15 - 5).toFixed(2)
                }));
            }
            case 'limitUp': {
                return stocks.slice(0, 8).map(stock => ({
                    ...stock,
                    changePercent: '10.00'
                }));
            }
            case 'fund': {
                const fundNames = [
                    '华夏上证50ETF', '华泰柏瑞沪深300ETF', '易方达创业板ETF',
                    '嘉实沪深300ETF', '南方中证500ETF', '国泰中证全指证券公司ETF',
                    '华夏国证半导体芯片ETF', '广发纳斯达克100ETF', '华安黄金ETF',
                    '易方达恒生国企ETF', '富国中证军工ETF', '招商中证白酒指数'
                ];
                return fundNames.slice(0, 12).map((name, i) => ({
                    code: String(500000 + i * 100 + Math.floor(Math.random() * 99)).padStart(6, '0'),
                    name: name,
                    type: fundTypes[Math.floor(Math.random() * fundTypes.length)],
                    estNav: (1 + Math.random() * 3).toFixed(4),
                    nav: (1 + Math.random() * 3).toFixed(4),
                    accumNav: (1.5 + Math.random() * 3).toFixed(4),
                    change: ((Math.random() - 0.5) * 5).toFixed(2),
                    premium: ((Math.random() - 0.5) * 2).toFixed(2),
                    volume: (Math.random() * 10000).toFixed(2),
                    amount: (Math.random() * 50000).toFixed(2),
                    scale: (Math.random() * 500 + 10).toFixed(2)
                }));
            }
            case 'moneyFlow': {
                const flowSectors = ['银行', '证券', '白酒', '新能源', '医药', '科技'];
                return flowSectors.slice(0, 6).map(name => ({
                    name: name,
                    value: (Math.random() - 0.5) * 2000000000
                }));
            }
            case 'sentiment': {
                return {
                    totalAmount: (Math.random() * 5000 + 3000).toFixed(0) + '亿',
                    marketHeat: Math.floor(Math.random() * 100),
                    marginBalance: (Math.random() * 15000 + 15000).toFixed(0) + '亿',
                    turnoverRate: (Math.random() * 3 + 0.5).toFixed(2) + '%',
                    advanceDecline: (Math.random() * 2 + 0.5).toFixed(2),
                    fearGreedIndex: Math.floor(Math.random() * 40) + 30
                };
            }
            case 'news': {
                const newsTemplates = [
                    { title: '沪指收涨0.89%，成交额突破5000亿', category: 'market', source: '新浪财经' },
                    { title: '创业板指涨超2%，科技股集体反弹', category: 'market', source: '东方财富' },
                    { title: '北向资金净流入超100亿，创近期新高', category: 'capital', source: '同花顺' },
                    { title: '央行逆回购操作净投放500亿', category: 'policy', source: '央行官网' },
                    { title: '宁德时代业绩预增，股价创历史新高', category: 'stock', source: '证券时报' },
                    { title: '半导体板块涨停潮，机构看好后市行情', category: 'sector', source: '中国证券报' },
                    { title: '茅台股价突破2000元，白酒板块集体走强', category: 'sector', source: '上海证券报' },
                    { title: '新能源汽车销量大增，产业链个股受益', category: 'industry', source: '经济参考报' },
                    { title: '券商板块异动，龙头股集体拉升', category: 'sector', source: '每日经济新闻' },
                    { title: '科创50指数大涨3%，科技成长股受追捧', category: 'market', source: '第一财经' },
                    { title: '锂电池概念持续火爆，多股创历史新高', category: 'concept', source: '证券日报' },
                    { title: '银行板块估值修复行情启动', category: 'sector', source: '金融时报' },
                    { title: '医药板块集体回调，机构调仓换股', category: 'sector', source: '21世纪经济报道' },
                    { title: '光伏产业高景气，龙头公司业绩大增', category: 'industry', source: '财新网' },
                    { title: '军工板块表现强势，多股涨停', category: 'sector', source: '上海证券报' }
                ];
                const shuffled = [...newsTemplates].sort(() => Math.random() - 0.5);
                return shuffled.slice(0, 8).map((news, i) => {
                    const newsId = Math.floor(Math.random() * 90000000) + 10000000;
                    const timestamp = Date.now() - Math.floor(Math.random() * 3600000);
                    const date = new Date(timestamp);
                    const hours = String(date.getHours()).padStart(2, '0');
                    const minutes = String(date.getMinutes()).padStart(2, '0');
                    const baseUrls = {
                        '新浪财经': `https://finance.sina.com.cn/stock/marketresearch/${newsId}.shtml`,
                        '东方财富': `https://finance.eastmoney.com/news/${news.category}/${newsId}.html`,
                        '同花顺': `https://www.10jqka.com.cn/news/detail/${newsId}`,
                        '央行官网': `https://www.pbc.gov.cn/zhengcehuobisi/125207/125213/125440/125497/${newsId}/index.html`,
                        '证券时报': `https://www.stcn.com/article/detail/${newsId}.html`,
                        '中国证券报': `http://www.zqsb.com.cn/news/detail/${newsId}`,
                        '上海证券报': `http://www.cnstock.com/news/${news.category}/${newsId}.htm`,
                        '经济参考报': `http://www.jjckb.cn/${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}/content_${newsId}.htm`,
                        '每日经济新闻': `https://www.nbd.com.cn/articles/${newsId}`,
                        '第一财经': `https://www.yicai.com/news/${newsId}.html`,
                        '证券日报': `http://zqrb.cnstock.com/article/detail/${newsId}.htm`,
                        '金融时报': `http://www.financialnews.com.cn/money/${news.category}/${newsId}.shtml`,
                        '21世纪经济报道': `http://www.21jingji.com/article/${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}/${newsId}.html`,
                        '财新网': `https://science.caixin.com/${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}/article${newsId}.shtml`
                    };
                    return {
                        time: `${hours}:${minutes}`,
                        title: news.title,
                        source: news.source,
                        url: baseUrls[news.source] || `https://finance.sina.com.cn/stock/${newsId}.shtml`,
                        category: news.category
                    };
                });
            }
            default:
                return [];
        }
    },
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container)
            return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => { toast.remove(); }, 300);
        }, 3000);
    },
    localStorage: {
        get(key, defaultValue = null) {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            }
            catch {
                return defaultValue;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            }
            catch {
                return false;
            }
        },
        remove(key) {
            try {
                localStorage.removeItem(key);
                return true;
            }
            catch {
                return false;
            }
        }
    }
};
export { Utils };
//# sourceMappingURL=index.js.map