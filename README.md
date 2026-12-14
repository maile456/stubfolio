# 票迹 Stubfolio

**实体质感电子票根纪念夹 & 3:4 年度票根海报墙生成器**  
*A tactile, local-first digital ticket stub archive & HD annual poster wall studio — zero login, zero watermarks, forever free.*

👉 **在线直接用 / Live Demo**: [https://maile456.github.io/stubfolio/](https://maile456.github.io/stubfolio/)

---

## 为什么做「票迹 Stubfolio」？

纸质电影票放半年就褪色成白纸，电子票躺在订单里再也懒得翻；市面上的电子票根小程序和手账 App 要么强制微信登录、年费动辄几十上百，要么导出图片贴满丑陋水印。

**票迹 Stubfolio** 是一个纯前端、100% 本地存储的开源网页应用。打开浏览器 3 秒即可把看过的电影、听过的现场、逛过的美术馆、飞过的航班与坐过的铁道，印成真正带有**半圆检票缺口、锯齿撕裂虚线、纸张纤维微噪点、真实条形码与倾斜橡皮印章**的高质感电子票根，并一键拼成 **3:4 小红书高清年度票根墙**。

---

## 核心亮点 · Highlights

- **五大实体印刷级票种版式 (5 Authentic Printcraft Archetypes)**
  - **电影胶片票 (`Cinema`)**：左侧 35mm 胶片齿孔饰条 + 制式角标（`4K RESTORED` / `35MM FILM` / `IMAX`）
  - **演出入场券 (`Concert`)**：极简声波微饰 + 场馆分区排座与现场氛围排版
  - **美术馆典藏票 (`Exhibition`)**：纵向美术馆色条脊柱 + 衬线展名 + 预约编号
  - **极简航旅登机牌 (`Flight`)**：大号机场三字码（`PVG ✈ KIX`）+ 虚线航迹与航班/登机口信息
  - **城际铁道漫游票 (`Transit`)**：复古双线框车票版式 + 始发/终到站与车次座席
- **真实物理级「检票撕副券」仪式感 (Punch, Tear & Stamp Ritual)**
  - 点击「检票撕副券」，右侧副券沿虚线微微错位撕开，票面砰地盖上带日期的倾斜橡皮印章，并由 Web Audio API 实时合成清脆纸张撕裂与盖章音效（可随时静音或一键复原）。
- **3D 微倾预览 + 翻转票背写私密手账 (3D Tilt & Flip-to-Back Notes)**
  - 单票详情支持悬停 3D 光泽微倾，点击「翻面写记忆」即可在纸质背面记录散场感想、同行人与 1–5 星心动指数。
- **纯原生 Canvas 2D 超清无水印导出 (Crisp 2x HD PNG Export)**
  - 不依赖脆弱的 DOM 截屏库，自研矢量级 Canvas 2D 渲染引擎，零错位、零模糊、零水印：
    - **单张票根导出**：支持「画框明信片 PNG」或「透明背景手账贴纸 PNG」（直接拖进 GoodNotes / Notability / Procreate！）
    - **年度票根海报墙工坊**：一键切换 `3:4`（小红书封面 1200×1600）、`9:16`（手机锁屏壁纸 1080×1920）、`1:1`（黑胶方图 1200×1200），内置**散落手账墙 / 典藏画廊矩阵 / 35mm 电影胶片长卷**三大版式与四种桌面纸张材质。
- **开箱即美 & 隐私至上 (Instant Demo & 100% Local-First)**
  - 内置 8 张 2026 精选示范票根，打开即刻体验；支持上传自己的电影剧照或现场实拍图（纯本地压缩不上传云端）；4 套克制桌面主题（美术馆暖白 / 深夜放映厅 / 京都抹茶垫 / 银盐暗房灰）+ 8 款特种纸色系 + 中英双语一键切换。
  - 所有数据 100% 存储在浏览器 `localStorage`，支持 JSON 一键备份与迁移。

---

## English Overview

**Stubfolio** is a zero-login, privacy-first, open-source web studio for collecting tactile digital ticket stubs — **Cinema, Concert, Museum Exhibition, Flight Boarding Pass, and Rail Pass** — and exporting watermark-free 2x HD PNG keepsakes and annual ticket poster walls.

### Key Capabilities
- **Tactile Printcraft UI**: True CSS-masked circular punch notches, perforated tear seams, subtle paper fiber grain, deterministic serial barcodes, and 8 curated archival paper stocks.
- **Interactive Rituals**: Punch & tear stubs apart with tilted rubber stamps and procedural Web Audio paper-tear SFX; 3D-flip any stub to write private backside memories, companions, and ratings.
- **Native Canvas 2D HD Studio**: Export individual framed stubs, transparent PNG stickers, or `3:4` / `9:16` / `1:1` annual poster walls in *Flatlay Collage*, *Archival Grid*, or *35mm Film Strip* layouts.
- **100% Offline & Portable**: Stored strictly in `localStorage` with one-click JSON export/import and client-side photo compression. No accounts, no tracking, MIT licensed.

---

## 本地开发与测试 · Development

```bash
# 1. 安装依赖 / Install dependencies
npm install

# 2. 启动开发服务器 / Start dev server
npm run dev

# 3. 运行自动化测试 / Run Vitest automated tests
npm test

# 4. 类型检查与生产构建 / Typecheck & production build
npm run typecheck
npm run build
```

---

## 开源协议 · License

[MIT License](./LICENSE) — 自由使用、修改与自托管。
