class Renderer {
    constructor() {
        this.previousData = new Map();
    }

    renderIndexCards(indices) {
        const container = document.getElementById('indexGrid');
        if (!container) return;

        container.innerHTML = indices.map(index => {
            const changeClass = Utils.getChangeClass(index.change);
            const changeSign = index.change >= 0 ? '+' : '';
            
            return `
                <div class="index-card ${changeClass}" data-code="${index.code}" onclick="location.href='detail.html?type=index&code=${index.code}&name=${encodeURIComponent(index.name)}'">
                    <div class="index-name">${index.name}</div>
                    <div class="index-code">${index.code}</div>
                    <div class="index-price">${Utils.formatPrice(index.price)}</div>
                    <div class="index-change">
                        <span class="change-value ${changeClass}">${changeSign}${Utils.formatChange(index.change)}</span>
                        <span class="change-percent ${changeClass}">${Utils.formatPercent(index.changePercent)}</span>
                    </div>
                    <div class="index-volume">
                        <span>成交量: ${Utils.formatVolume(index.volume)}</span>
                        <span>成交额: ${Utils.formatAmount(index.amount)}</span>
                    </div>
                </div>
            `;
        }).join('');

        this.animateValueChange(container);
    }

    renderSectorRanking(sectors, type = 'industry') {
        const listContainer = document.getElementById('sectorList');
        if (!listContainer) return;

        listContainer.innerHTML = sectors.map((sector, index) => {
            const changeClass = Utils.getChangeClass(sector.changePercent);
            
            return `
                <div class="ranking-item" data-rank="${index + 1}" onclick="location.href='detail.html?type=sector&code=${encodeURIComponent(sector.name)}&name=${encodeURIComponent(sector.name)}'">
                    <span class="rank-num ${index < 3 ? `top-${index + 1}` : ''}">${index + 1}</span>
                    <span class="sector-name">${sector.name}</span>
                    <span class="sector-change ${changeClass}">${Utils.formatPercent(sector.changePercent)}</span>
                    <span class="sector-volume">${Utils.formatVolume(sector.volume)}</span>
                    <span class="lead-stock">${sector.leadStock}</span>
                </div>
            `;
        }).join('');
    }

    renderStockList(stocks, containerId, type = 'normal') {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = stocks.slice(0, 10).map(stock => {
            const change = parseFloat(stock.change);
            const changeClass = Utils.getChangeClass(change);
            const changeSign = change >= 0 ? '+' : '';
            
            return `
                <div class="stock-item" data-code="${stock.code}" onclick="location.href='detail.html?type=stock&code=${stock.code}&name=${encodeURIComponent(stock.name)}'">
                    <div class="stock-info">
                        <span class="stock-name">${stock.name}</span>
                        <span class="stock-code">${stock.code}</span>
                    </div>
                    <div class="stock-price">
                        <span class="price-value">${Utils.formatPrice(stock.price)}</span>
                        <span class="price-change ${changeClass}">${changeSign}${Utils.formatPercent(parseFloat(stock.changePercent))}</span>
                    </div>
                </div>
            `;
        }).join('');

        this.animateValueChange(container);
    }

    renderLimitUpList(limitUps, limitUpCount, limitDownCount) {
        const listContainer = document.getElementById('limitUpList');
        const countUp = document.getElementById('limitUpCount');
        const countDown = document.getElementById('limitDownCount');
        const ratioEl = document.getElementById('upDownRatio');

        if (countUp) {
            countUp.textContent = limitUpCount;
            countUp.className = 'mood-value up';
        }
        
        if (countDown) {
            countDown.textContent = limitDownCount;
            countDown.className = 'mood-value down';
        }
        
        if (ratioEl) {
            const ratio = limitUpCount / (limitDownCount || 1);
            ratioEl.textContent = ratio.toFixed(2);
            ratioEl.className = 'mood-value ' + (ratio > 1 ? 'up' : ratio < 1 ? 'down' : '');
        }

        if (listContainer) {
            listContainer.innerHTML = limitUps.slice(0, 8).map(stock => {
                return `
                    <div class="stock-item" data-code="${stock.code}" onclick="location.href='detail.html?type=stock&code=${stock.code}&name=${encodeURIComponent(stock.name)}'">
                        <div class="stock-info">
                            <span class="stock-name">${stock.name}</span>
                            <span class="stock-code">${stock.code}</span>
                        </div>
                        <div class="stock-price">
                            <span class="price-change up">+${stock.changePercent}%</span>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    renderFundTable(funds) {
        const tbody = document.getElementById('fundTableBody');
        if (!tbody) return;

        tbody.innerHTML = funds.map(fund => {
            const change = parseFloat(fund.change);
            const changeClass = Utils.getChangeClass(change);
            const premium = parseFloat(fund.premium);
            const premiumClass = premium > 0 ? 'premium-positive' : premium < 0 ? 'premium-negative' : '';
            
            return `
                <tr data-code="${fund.code}" onclick="location.href='detail.html?type=fund&code=${fund.code}&name=${encodeURIComponent(fund.name)}'">
                    <td><span class="fund-code">${fund.code}</span></td>
                    <td><span class="fund-name" title="${fund.name}">${fund.name}</span></td>
                    <td><span class="fund-type">${fund.type}</span></td>
                    <td class="nav-value">${fund.estNav}</td>
                    <td class="nav-value">${fund.nav}</td>
                    <td class="nav-value">${fund.accumNav}</td>
                    <td class="change-cell ${changeClass}">${Utils.formatPercent(change)}</td>
                    <td class="${premiumClass}">${premium > 0 ? '+' : ''}${fund.premium}%</td>
                    <td>${fund.volume}</td>
                    <td>${fund.amount}</td>
                    <td>${fund.scale}</td>
                    <td><button class="action-btn" onclick="event.stopPropagation(); location.href='detail.html?type=fund&code=${fund.code}&name=${encodeURIComponent(fund.name)}'">详情</button></td>
                </tr>
            `;
        }).join('');

        this.animateValueChange(tbody);
    }

    renderMoneyFlow(flowData) {
        const container = document.getElementById('flowContent');
        if (!container) return;

        const sorted = [...flowData].sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
        
        container.innerHTML = sorted.map(item => {
            const isPositive = item.value >= 0;
            return `
                <div class="flow-item">
                    <span class="flow-name">${item.name}</span>
                    <span class="flow-value ${isPositive ? 'in' : 'out'}">
                        ${Utils.formatMoneyFlow(item.value)}
                    </span>
                </div>
            `;
        }).join('');
    }

    renderSentiment(sentiment) {
        const fields = [
            { id: 'totalAmount', value: sentiment.totalAmount },
            { id: 'marketHeat', value: sentiment.marketHeat },
            { id: 'marginBalance', value: sentiment.marginBalance },
            { id: 'turnoverRate', value: sentiment.turnoverRate },
            { id: 'advanceDecline', value: sentiment.advanceDecline },
            { id: 'fearGreedIndex', value: sentiment.fearGreedIndex }
        ];

        fields.forEach(field => {
            const el = document.getElementById(field.id);
            if (el) {
                const oldValue = el.textContent;
                el.textContent = field.value;
                
                if (oldValue !== field.value && oldValue !== '--') {
                    el.classList.add('price-updated');
                    setTimeout(() => el.classList.remove('price-updated'), 300);
                }
            }
        });
    }

    renderNews(newsList) {
        const container = document.getElementById('newsList');
        if (!container) return;

        container.innerHTML = newsList.map(news => `
            <div class="news-item">
                <span class="news-time">${news.time}</span>
                <a href="${news.url || 'https://finance.sina.com.cn/stock/'}" target="_blank" class="news-content">${news.title || news.content}</a>
                <span class="news-source">${news.source || ''}</span>
            </div>
        `).join('');
    }

    updateMarketStatus() {
        const status = Utils.getMarketStatus();
        const indicator = document.getElementById('marketStatus');
        const text = document.getElementById('marketStatusText');

        if (indicator) {
            indicator.className = 'status-indicator';
            if (status.status === 'trading') {
                indicator.classList.add('trading');
            } else {
                indicator.classList.add('closed');
            }
        }

        if (text) {
            text.textContent = status.text;
        }
    }

    updateTime() {
        const timeEl = document.getElementById('lastUpdateTime');
        if (timeEl) {
            timeEl.textContent = Utils.formatTime(new Date());
        }
    }

    animateValueChange(container) {
        if (!container) return;
        
        const animatedElements = container.querySelectorAll('[class*="change"]:not([class*="change-cell"]), .price-value, .index-price');
        
        animatedElements.forEach(el => {
            el.classList.add('price-updated');
            setTimeout(() => el.classList.remove('price-updated'), 300);
        });
    }

    highlightChangedValues(newData, oldData, type) {
        if (!oldData) return;

        switch (type) {
            case 'indices':
                newData.forEach((item, index) => {
                    if (oldData[index] && item.price !== oldData[index].price) {
                        const card = document.querySelector(`.index-card[data-code="${item.code}"] .index-price`);
                        if (card) {
                            card.classList.add('price-updated');
                            setTimeout(() => card.classList.remove('price-updated'), 300);
                        }
                    }
                });
                break;
                
            case 'funds':
                newData.forEach(item => {
                    const oldItem = oldData.find(f => f.code === item.code);
                    if (oldItem && item.estNav !== oldItem.estNav) {
                        const row = document.querySelector(`tr[data-code="${item.code}"] .nav-value`);
                        if (row) {
                            row.classList.add('price-updated');
                            setTimeout(() => row.classList.remove('price-updated'), 300);
                        }
                    }
                });
                break;
        }
    }

    showLoading(show = true) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.toggle('hidden', !show);
        }
    }
}

const renderer = new Renderer();

function showFundDetail(code) {
    Utils.showToast(`查看基金 ${code} 详情`, 'info');
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
