# 股票市场数据看板 - 技术架构文档

## 1. 架构设计

```
┌──────────────────────────────────────────────────────────────┐
│                        前端展示层                            │
│   ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────────┐   │
│   │指数卡片 │ │板块排行 │ │基金详情 │ │ 涨幅/跌幅榜    │   │
│   └─────────┘ └─────────┘ └─────────┘ └─────────────────┘   │
├──────────────────────────────────────────────────────────────┤
│                      数据处理层                              │
│   ┌──────────────┐ ┌──────────────┐ ┌────────────────────┐  │
│   │ 数据解析器   │ │ 格式化工具   │ │ 缓存管理 (local)  │  │
│   └──────────────┘ └──────────────┘ └────────────────────┘  │
├──────────────────────────────────────────────────────────────┤
│                      API网关层                               │
│   ┌──────────────────────────────────────────────────────┐  │
│   │              CORS Proxy / 数据适配器                   │  │
│   └──────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────┤
│                      数据源层                                │
│   ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │
│   │akshare│ │腾讯财经│ │同花顺  │ │iwencai │ │mootdx │  │
│   └────────┘ └────────┘ └────────┘ └────────┘ └────────┘  │
└──────────────────────────────────────────────────────────────┘
```

## 2. 技术选型

| 技术类别 | 选用方案 | 说明 |
|---------|---------|------|
| 前端框架 | HTML5 + CSS3 + JavaScript ES6+ | 轻量级，无需构建工具 |
| 样式方案 | CSS Grid + Flexbox | 现代布局技术 |
| 数据请求 | Fetch API | 异步网络请求 |
| 定时任务 | setInterval | 自动刷新实现 |
| 本地存储 | localStorage | 用户配置持久化 |
| 数据可视化 | 原生CSS + Canvas | 轻量级图表 |

## 3. 页面路由

| 路由 | 用途 | 加载组件 |
|-----|------|---------|
| /index.html | 主看板页面 | 全量模块加载 |

## 4. API接口定义

### 4.1 指数行情接口

**请求示例**：
```javascript
// 腾讯财经实时指数
const url = `https://qt.gtimg.cn/q=sh000001,sz399001,sz399006,sh000688`;
```

**响应格式**：
```javascript
// 解析后数据格式
{
  code: "sh000001",
  name: "上证指数",
  price: 3150.25,
  change: 25.34,
  changePercent: 0.81,
  volume: 285634521,
  amount: 34567890123
}
```

### 4.2 板块数据接口

**akshare板块排行**：
```javascript
// 行业板块涨跌
GET https://akapi.akunit.cn/stock/sector/ranking
```

### 4.3 基金数据接口

**ETF基金列表**：
```javascript
// akshare ETF基金数据
GET https://akapi.akunit.cn/fund/etf/list
```

## 5. 核心模块设计

### 5.1 数据服务模块 (DataService)

```javascript
class DataService {
  // 获取指数数据
  async fetchIndexData()
  
  // 获取板块排行
  async fetchSectorRanking()
  
  // 获取涨幅榜
  async fetchTopGainers()
  
  // 获取跌幅榜
  async fetchTopLosers()
  
  // 获取基金数据
  async fetchFundData()
  
  // 获取资金流向
  async fetchMoneyFlow()
}
```

### 5.2 渲染引擎模块 (Renderer)

```javascript
class Renderer {
  // 渲染指数卡片
  renderIndexCards(data)
  
  // 渲染板块排行
  renderSectorRanking(data)
  
  // 渲染排行榜
  renderTopLists(gainers, losers)
  
  // 渲染基金表格
  renderFundTable(data)
  
  // 更新单个卡片
  updateCard(id, data)
}
```

### 5.3 定时任务管理器 (TaskManager)

```javascript
class TaskManager {
  // 启动自动刷新
  startAutoRefresh(interval)
  
  // 停止刷新
  stopRefresh()
  
  // 执行单次更新
  async refresh()
}
```

## 6. 数据模型

### 6.1 指数数据模型

```typescript
interface IndexData {
  code: string;           // 指数代码
  name: string;           // 指数名称
  price: number;          // 当前价格
  change: number;         // 涨跌额
  changePercent: number;  // 涨跌幅%
  volume: number;        // 成交量(手)
  amount: number;        // 成交额(元)
  date: string;          // 日期时间
}
```

### 6.2 板块数据模型

```typescript
interface SectorData {
  name: string;          // 板块名称
  changePercent: number; // 涨跌幅%
  volume: number;        // 成交量
  leadStocks: string[];  // 领涨股票
  hotLevel: number;      // 热度指数
}
```

### 6.3 基金数据模型

```typescript
interface FundData {
  code: string;          // 基金代码
  name: string;          // 基金名称
  type: string;          // 基金类型 ETF/LOF/普通
  nav: number;           // 单位净值
  estNav: number;        // 实时估值
  premium: number;       // 溢价率%
  volume: number;        // 成交量
  amount: number;        // 成交额
  scale: number;         // 基金规模(亿)
}
```

## 7. 错误处理策略

| 错误类型 | 处理方式 | 用户提示 |
|---------|---------|---------|
| 网络超时 | 重试3次，间隔2秒 | "数据加载中..." |
| API不可用 | 切换备用数据源 | 使用缓存数据 |
| 数据解析错误 | 降级显示 | "部分数据暂不可用" |
| CORS限制 | 使用代理或模拟数据 | "演示模式" |

## 8. 性能指标

| 指标 | 目标值 | 说明 |
|-----|-------|------|
| 首屏加载 | < 2秒 | 主要卡片渲染完成 |
| 数据刷新 | < 500ms | API响应时间 |
| 动画帧率 | 60fps | 流畅动画效果 |
| 内存占用 | < 100MB | 浏览器内存使用 |

## 9. 文件结构

```
c:\Users\Administrator\Desktop\trae/
├── index.html              # 主页面
├── css/
│   └── style.css           # 样式文件
├── js/
│   ├── main.js             # 入口文件
│   ├── dataService.js      # 数据服务
│   ├── renderer.js         # 渲染引擎
│   └── utils.js            # 工具函数
└── assets/
    └── (图标资源)
```
