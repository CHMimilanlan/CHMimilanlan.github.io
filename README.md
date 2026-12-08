# Hanmo Chen · Personal Observatory

按「光迹」设计语言制作的个人网站：暖白背景、纯白卡片和石墨文字，以墨绿突出研究与主要操作、陶土色强调联系入口、香槟金点缀荣誉。News 保留四色分类方块。包含个人介绍、教育与工作经历、学术论文，以及独立的摄影合集页。当前版使用清晰的章节标题和研究方向卡片，所有内容完整显示。

本次已恢复改版前的设计，并新增 News 时间线、StereoBind 官方 Code 链接，以及更明确的 About 研究方向。回溯前的 PHASE 版本完整备份位于项目上级目录的 `backups/hanmo-website-phase-before-restore-20261205-214718.zip`，旁边的 JSON 文件记录了校验值。

## 本地预览

需要 Node.js 20 或以上，推荐 Node.js 22。项目没有 npm 第三方依赖，不需要运行 `npm install`。

在本目录打开终端：

```powershell
npm start
```

打开 [http://localhost:4173](http://localhost:4173)。摄影页为 [http://localhost:4173/photography.html](http://localhost:4173/photography.html)。源码保存后会自动重新构建，刷新浏览器即可。端口被占用时，运行 `npm start -- --port=4174`。

生成静态文件：

```powershell
npm run build
```

生成的 `dist/index.html` 也能直接在浏览器中打开；本地服务器预览能提供更完整的剪贴板和本地照片存储支持。

## 修改内容

| 内容 | 编辑位置 |
| --- | --- |
| 个人介绍、首屏文字、页面结构 | `index.html` |
| 教育、经历、奖项、技能 | `data/profile.json` |
| 新闻动态、日期、类别与关联链接 | `data/news.json`（全部 9 条直接显示） |
| 学校与公司的标识 | `assets/brands/`，并在 `data/profile.json` 中配置 `logo`、`logoAlt`；横向字标使用 `logoVariant: "wordmark"` |
| 论文、作者、状态、摘要、关键词、图片、论文及项目链接、BibTeX | `data/publications.json` |
| 摄影作品、分类、标题、地点、说明 | `data/photographs.json` |
| 摄影页介绍与空态 | `photography.html` |
| 颜色、排版、响应式布局 | `reading.css` 中的配色、章节和卡片样式；`styles.css` 保留原始基础样式 |
| 个人照片、顺序、构图与说明 | `data/portraits.json` 和 `assets/images/portraits/` |
| 中文文案、新闻与照片翻译 | `data/translations.zh-CN.json`；界面逻辑为 `i18n.js`，语言按钮和中文排版为 `i18n.css` |

`index.html` 中的内容标记由构建脚本填充。请修改源文件和 `data/` 中的 JSON，再构建；不要直接修改 `dist/`，它会在下一次构建时重新生成。

个人照片来自用户提供的本地照片，当前保留 3 张，顺序为雪山照、橙墙照、ICML 海报合影。第三张使用用户新提供的照片，替换此前的户外石墙照。网页使用压缩后的 WebP 与缩略图，原文件不变，不保留 EXIF/GPS 信息。点击主照片、缩略图或 Previous / Next 可手动循环切换；键盘左右方向键同样可用。切换时立即清空旧画面并显示当前语言的加载提示，所选照片加载、解码完成后才显示；连续切换时只接受最后一次选择，加载失败时可重新点击对应缩略图重试。照片清单与构图位置在 `data/portraits.json` 中维护。这组照片用于 About 个人介绍；独立摄影作品页使用用户另行提供的摄影作品。

机构标识已加入西电、浙工大和西湖心辰的真实素材。恒新研按你的选择先用公司名称标识预留；以后给该条目设置 `logo` 图片路径，即会优先显示图片。论文的 `keywords` 数组控制每篇论文下方的主题标签。奖项的 `translation` 字段控制英文标题下方的中文说明。

## 中英文切换

个人主页与摄影页顶部均提供 `EN / 中` 语言按钮。首次访问默认使用英文，点击可即时切换为中文或切回英文；浏览器会记住选择，刷新、进入摄影页或返回首页时继续使用。同一网站的其他标签页也会同步语言偏好。

中文覆盖导航、个人介绍、研究方向、新闻、教育和工作经历、荣誉，以及全部 118 张摄影作品的标题和说明。按用户要求，Selected publications 整个章节在中文模式下也使用英文，包括章节标题、筛选、数量、论文题名与简介、关键词、论文配图弹窗、引用弹窗及引用复制提示。摄影筛选、照片切换、主题按钮和邮箱复制提示使用当前页面语言。

翻译在网站本地完成，不调用第三方翻译服务。切换时保留当前筛选、照片、弹窗和阅读位置；禁用浏览器存储时仍可在当前页面切换语言。中文文案在 `data/translations.zh-CN.json` 中维护，构建会检查每篇论文、每条新闻和每张摄影作品的翻译完整性。

## 摄影作品集

当前已将用户指定目录的 118 张照片正式加入 `assets/photography/` 与 `data/photographs.json`，可直接随网站部署，不依赖浏览器临时存储。每张照片均有标题、替代文字和分类。第二批新增的黄色花簇、水面双鸭与灯下花枝分别归入自然风景、动物与夜景暮色，并放在合集前部。

| 分类 | 标识 | 数量 |
| --- | --- | --- |
| 自然风景 / Landscapes | Nature | 35 |
| 城市建筑 / Cities & Architecture | Cities | 38 |
| 夜景暮色 / Night & Twilight | Night | 16 |
| 动物 / Wildlife | Wildlife | 11 |
| 光影细节 / Light & Details | Details | 13 |
| 人物与日常 / People & Moments | Everyday | 5 |

分类名称由 `data/photography-categories.json` 维护。作品集支持带数量的分类筛选、点击查看大图、前后循环与键盘切换。默认显示完整作品集；原始构图保持不变。页面预先生成照片列表，关闭 JavaScript 时仍可浏览缩略图并打开大图。

大图切换时立即清除上一张照片并显示加载状态，等当前照片加载和解码完成后再显示。快速切换或关闭查看器会使旧请求失效，较晚完成的旧图不会覆盖当前选择；加载失败时提供中英文提示。

每张作品有长边最多 2400 像素的 WebP 大图，以及最多 960×1280 像素的列表缩略图；列表使用缩略图与延迟加载，大图在打开查看时加载。原图色彩配置转换为 sRGB，网页文件不保留 EXIF、GPS、XMP 或 ICC 数据。拍摄日期仅从有效的 DateTimeOriginal 提取；不根据微信文件名或文件修改时间猜测日期，未推断不确定的地点。

后续导入需完整 Pillow（含 LittleCMS 色彩管理）：

```powershell
python scripts/import-photos.py "D:\Photography" --category Nature
```

可通过 `--catalog` 传入按相对文件名索引的 JSON，为每张照片配置 title、alt、category、caption 和 location。原文件不会修改；重复导入按文件内容 SHA-256 去重。完整来源与校验记录只保存在私有的 `research/photography-import.json`，不会进入部署或打包文件。

摄影页的本地预览按钮可临时尝试新增照片，保存在当前浏览器 IndexedDB 中。此功能与已经导入网站项目的 118 张正式作品分开处理。

## 部署到 GitHub Pages

已包含 `.github/workflows/pages.yml`，支持 `main` 和 `master` 分支。每次运行及重跑使用独立的发布包名称，避免同名发布包影响部署。发布步骤失败时会等待 20 秒，使用同一个发布包重试一次；重试仍失败时工作流会明确报错。

1. 把本项目的源文件放入你的 GitHub 仓库根目录，保留 `.github/` 等隐藏文件。不要上传 `research/`、`qa/` 或本地简历；它们已在 `.gitignore` 中排除。
2. 在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
3. 推送到 `main` 或 `master` 后，工作流会运行检查、构建并部署 `dist/`。也可以在 Actions 中手动执行工作流。

用户主页仓库（如 `CHMimilanlan.github.io`）和普通项目仓库都使用相对资源路径，无需改 base URL。构建产物只包含网站资源，不会把资料核验文件、原始简历或研究 PDF 发布到 Pages。

正式仓库：[CHMimilanlan/CHMimilanlan.github.io](https://github.com/CHMimilanlan/CHMimilanlan.github.io)，沿用 `master` 分支。网站地址为 [https://chmimilanlan.github.io/](https://chmimilanlan.github.io/)，摄影页为 [https://chmimilanlan.github.io/photography.html](https://chmimilanlan.github.io/photography.html)。后续推送到 `master` 会自动检查、构建和部署；不需要提交 `dist/`。

2026-12-06 部署前的旧站已保存在远端分支 [`backup/site-before-redesign-20261206`](https://github.com/CHMimilanlan/CHMimilanlan.github.io/tree/backup/site-before-redesign-20261206)。新版提交保留原仓库历史，不使用强制推送。

## 校验

```powershell
npm run check
```

检查两页链接与锚点、作品图片与缩略图、分类和替代文字、JavaScript 语法、六篇论文的配图与引用、关键词、机构标识，以及私有工作材料是否被排除。

News 以记录中已知的日期精度显示：确定月份的事件写年月，仅确认年份的事件只写年份，不推断录用月份。当前保留 Experience、Publication、Education、Award 四类，共 9 条动态；分别使用蓝色、绿色、紫色和金色方块，Award 只保留国家奖学金。预印本与竞赛动态不在 News 展示。

每条动态的 `target` 指向具体条目的页内锚点，`jumpLabel` 为右侧 View details 按钮提供可访问名称。学校、经历和奖项的稳定 `id` 在 `data/profile.json` 中配置；新增或调整条目时应保留既有 ID，以免已有链接失效。

## 内容来源与字体

资料核验见 `CONTENT_SOURCES.md`。论文图归原作者及相应出版方所有，展示时保留论文来源。

Manrope 和 IBM Plex Mono 随站点本地托管，许可证位于 `assets/fonts/`。中文使用操作系统提供的字体。页面无分析统计、追踪脚本或外部运行时依赖。

## 阅读布局

About Me 完整显示身份、研究方向与工程工作。Research interests 保留四个方向和 World models & embodied intelligence 的新方向标识。News 位于 About 与研究方向之后、Publications 之前，9 条动态全部直接显示，保留分类方块和右侧跳转按钮。

Publications 的 6 篇论文完整呈现标题、全部作者、摘要、关键词、原文配图及链接，前两篇为视觉重点。教育和经历的说明、职责、标签与机构链接均直接显示。两个页面不使用 details/summary 折叠组件；仍保留论文主题筛选、大图查看与 BibTeX 弹窗。

修改前源码与构建产物备份：上级目录 `backups/hanmo-website-before-open-layout-20261206-004324.zip`。更早的完整版本备份仍保留。已应用「暖白 × 石墨，墨绿与陶土点缀」配色，并提供同色系深色模式。

## 当前配色

采用用户确认的暖白、石墨、墨绿与陶土方案。背景 `#F6F5F1`，卡片 `#FFFFFF`，标题与正文 `#272E2A`，辅助说明 `#667069`，边界 `#DEE2DA`。章节标题回到石墨色，以中性边界、图标、字号和留白建立层级。

主要按钮、研究标签与研究链接使用墨绿 `#385C50`，浅色标签底为 `#EDF1EB`。联系入口采用陶土色系 `#A65F48`，小字使用更深的 `#9C563F` 保持对比度。荣誉标记使用香槟金 `#8B6B35`；浅金标签上的文字使用 `#80612F`。News 的 Experience、Publication、Education、Award 分别使用墨绿、灰蓝、灰紫、金色小方块。

Get in touch 为石墨深色面板，搭配暖陶色强调文字。深色模式采用炭绿背景 `#1B211E`、卡片 `#252D28`、浅墨绿强调 `#A0BBAA` 和浅陶土 `#D8A28B`。摄影页、浏览器主题色和图标同步采用同一套颜色，照片按自然色彩显示。

颜色变量集中于 `reading.css` 顶部，通用交互使用语义变量 `--accent`，联系入口使用 `--warm-text`。配色修改前备份保存在本地项目上级目录的 `backups/hanmo-website-before-earth-palette-20261206-142946.zip`。网站内容、News 顺序、照片顺序与完整展示保持不变。

## 论文分类标签

`data/publications.json` 的 `rankings` 数组配置论文卡片旁的标签。ICML、ACM Multimedia 使用墨绿 CCF-A 标签，Computers & Electrical Engineering 使用香槟金 JCR Q1 标签。每个标签保存 type、label、source、note 和 verifiedOn；JCR 另存 dataYear 与 category。标签可点击核对来源，预印本不添加分类标签。
