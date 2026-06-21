# 📊 抖音数据追踪工具

> 自动从抖音创作者中心导出视频数据，支持 Excel 导出和页面抓取两种方式。

```
┌─────────────────────────────────────────────────────────────┐
│                      抖音数据追踪                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐  │
│   │ 登录检测 │───▶│ 数据导出 │───▶│ 数据解析 │───▶│ 数据存储 │  │
│   └─────────┘    └─────────┘    └─────────┘    └─────────┘  │
│        │              │              │              │        │
│        ▼              ▼              ▼              ▼        │
│   ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐  │
│   │ Playwright│    │ Excel  │    │ openpyxl│    │ SQLite  │  │
│   └─────────┘    └─────────┘    └─────────┘    └─────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## ✨ 功能特点

- 🔄 **自动登录**：复用 Chrome 配置文件，无需重复登录
- 📥 **Excel 导出**：直接从抖音创作者中心下载数据
- 📊 **数据解析**：自动解析 Excel 文件，提取关键指标
- 💾 **数据存储**：支持 SQLite 数据库存储历史数据
- 📈 **趋势分析**：追踪播放量、点赞、评论等指标变化

## 🚀 快速开始

### 安装依赖

```bash
# Python 版本
pip install playwright openpyxl
playwright install chromium

# Node.js 版本
npm install xlsx playwright
```

### 前置准备

1. **首次使用**需要手动登录抖音创作者中心：
   ```bash
   # 启动浏览器（会打开 Chrome 窗口）
   node src/export-data.mjs --profile ~/.hermes/chrome-profile
   
   # 在打开的 Chrome 窗口中登录 creator.douyin.com
   # 登录完成后关闭窗口，以后会自动复用登录态
   ```

2. **每次执行前**清理 Chrome 进程：
   ```bash
   taskkill //F //IM chrome.exe 2>/dev/null
   sleep 2
   rm -f ~/.hermes/chrome-profile/Singleton*
   ```

### 使用方法

#### Python 版本

```bash
python scripts/douyin_hourly.py
```

#### Node.js 版本

```bash
node src/export-data.mjs --profile ~/.hermes/chrome-profile
```

## 📁 项目结构

```
douyin-data-tracker/
├── src/
│   └── export-data.mjs          # Node.js 数据导出脚本
├── scripts/
│   └── douyin_hourly.py         # Python 数据导出脚本
├── package.json
└── README.md
```

## 📊 数据字段说明

### 投稿表现数据

| 字段 | 说明 | 示例 |
|------|------|------|
| 视频名称 | 视频标题 | 作者蒸馏skill完成... |
| 发布时间 | 发布日期时间 | 2026-04-16 22:53 |
| 播放量 | 总播放次数 | 30394 |
| 5s完播率 | 5秒完播率 | 0.3418 (34.18%) |
| 2s跳出率 | 2秒跳出率 | 0.4333 (43.33%) |
| 平均播放时长 | 平均观看时长 | 9.18秒 |

### 投稿概览数据

| 字段 | 说明 | 示例 |
|------|------|------|
| 周期内投稿量 | 统计周期内投稿数 | 8 |
| 条均点击率 | 平均点击率 | 6.97% |
| 条均5s完播率 | 平均5秒完播率 | 27.97% |
| 条均2s跳出率 | 平均2秒跳出率 | 43.81% |
| 条均播放时长 | 平均播放时长 | 5.99秒 |
| 播放量中位数 | 播放量中位数 | 2678 |
| 条均点赞数 | 平均点赞数 | 84 |
| 条均评论量 | 平均评论数 | 20 |
| 条均分享量 | 平均分享数 | 11 |

## 🔧 高级用法

### 数据库操作

```bash
# 查看所有视频数据
sqlite3 ~/.hermes/douyin_stats.db "SELECT * FROM videos;"

# 查看最近发布的视频
sqlite3 ~/.hermes/douyin_stats.db "SELECT * FROM videos ORDER BY created_at DESC LIMIT 5;"

# 统计总播放量
sqlite3 ~/.hermes/douyin_stats.db "SELECT SUM(play_count) FROM videos;"
```

### 数据分析

```bash
# 查看播放量最高的视频
sqlite3 ~/.hermes/douyin_stats.db "SELECT title, play_count FROM videos ORDER BY play_count DESC LIMIT 5;"

# 查看评论最多的视频
sqlite3 ~/.hermes/douyin_stats.db "SELECT title, comment_count FROM videos ORDER BY comment_count DESC LIMIT 5;"

# 查看收藏最多的视频
sqlite3 ~/.hermes/douyin_stats.db "SELECT title, save_count FROM videos ORDER BY save_count DESC LIMIT 5;"
```

## 📊 工作流程

```
┌─────────────────────────────────────────────────────────────┐
│                      完整工作流程                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. 清理 Chrome                                              │
│     taskkill //F //IM chrome.exe                             │
│     rm -f ~/.hermes/chrome-profile/Singleton*                │
│                         │                                   │
│                         ▼                                   │
│  2. 启动浏览器                                                │
│     Playwright launch_persistent_context                     │
│                         │                                   │
│                         ▼                                   │
│  3. 打开数据中心                                               │
│     creator.douyin.com/creator-micro/data-center/content     │
│                         │                                   │
│                         ▼                                   │
│  4. 切换到投稿作品标签                                         │
│     点击"投稿作品" tab                                       │
│                         │                                   │
│                         ▼                                   │
│  5. 导出数据                                                  │
│     点击"导出数据"按钮                                        │
│     → videos_detail.xlsx                                    │
│                         │                                   │
│                         ▼                                   │
│  6. 解析数据                                                  │
│     openpyxl/XLSX 解析 Excel                                │
│                         │                                   │
│                         ▼                                   │
│  7. 存储数据                                                  │
│     SQLite 数据库 + JSON 文件                                │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## ⚠️ 已知问题

### Python exit code 49

**问题**：在某些 Windows 环境下，Python 脚本会返回 exit code 49

**解决方案**：使用 Node.js 版本 `src/export-data.mjs`

### 导出按钮位置

**问题**：页面有多个"导出数据"按钮，需要点击正确的那个

**解决方案**：
- 第1个按钮：投稿概览（汇总数据）
- 第2个按钮：投稿表现（详细数据）
- `export-data.mjs` 自动点击第2个按钮

### 下载文件名

**问题**：下载的文件名可能是 `data.xlsx` 而不是 `videos_detail.xlsx`

**解决方案**：`export-data.mjs` 会自动重命名为 `videos_detail.xlsx`

## 🛠️ 故障排除

### 问题1：Playwright 启动失败

**症状**：`TargetClosedError` 或 `Session closed`

**原因**：Chrome 进程残留，SingletonLock 文件未清理

**解决**：
```bash
taskkill //F //IM chrome.exe
sleep 2
rm -f ~/.hermes/chrome-profile/Singleton*
```

### 问题2：未找到投稿作品标签

**症状**：`未找到投稿作品标签`

**原因**：页面结构变化或账号类型不同

**解决**：手动检查页面，确认标签位置

### 问题3：下载超时

**症状**：`Timeout 10000ms exceeded`

**原因**：网络慢或页面加载慢

**解决**：增加超时时间，或检查网络连接

## 📈 数据示例

```
┌─────────────────────────────────────────────────────────────┐
│                    视频数据示例                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. 作者蒸馏skill完成                                        │
│     播放: 30,394 | 点赞: 326 | 评论: 83 | 收藏: 269          │
│     完播率: 34.18% | 跳出率: 43.33% | 时长: 9.18秒           │
│                                                             │
│  2. 百万字长篇高质量ai小说工作流                                │
│     播放: 20,826 | 点赞: 222 | 评论: 20 | 收藏: 176          │
│     完播率: 24.97% | 跳出率: 44.95% | 时长: 5.55秒           │
│                                                             │
│  3. ai小说进展                                                │
│     播放: 4,107 | 点赞: 30 | 评论: 41 | 收藏: 11             │
│     完播率: 35.04% | 跳出率: 41.12% | 时长: 8.57秒           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 📄 License

MIT
