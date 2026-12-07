# 内容来源与核验记录

2026-12-07：新增中英文切换。中文版本由既有、已核验的个人资料、研究简介、新闻和摄影说明翻译而来；正式参考文献仍采用原始 BibTeX。翻译文件为 `data/translations.zh-CN.json`。

按用户后续要求，Selected publications 章节及其论文配图、引用弹窗在中英文模式下均使用英文。

核验日期：2026-12-05（Asia/Shanghai）。

## 个人介绍与经历

- 用户提供的个人主页：https://chmimilanlan.github.io/
- 实际读取的公开首页源文件：https://github.com/CHMimilanlan/CHMimilanlan.github.io/blob/master/_pages/about.md
- 用户提供的本地个人简历。原简历、文本提取和渲染仅保存在本地核验目录 `research/`，不进入 Git 或部署产物。
- 联系邮箱按用户明确指定使用 `hmc@stu.xidian.edu.cn`。未将简历中的电话号码放入网站。
- 个人照片现使用用户提供的 3 张原始照片，经过 EXIF 方向校正、sRGB 色彩转换与网页尺寸压缩；不生成或补绘人像，原文件不变。旧简历证件照已移出网站资源，仅保留于私有核验目录及历史备份。
- 教育时间采用简历：西安电子科技大学 2024.09–2027.06（预计），浙江工业大学 2020.09–2024.06。简历中的 `2020.090` 规范化为 `2020.09`。
- 实习与工作采用简历和用户本轮确认的信息：vivo 影像算法实习生 2026.04–2026.10，Mentor 为 Peng-Tao Jiang，研究方向为立体音视频联合生成；恒新研光电 2023.11–至今；西湖心辰 2023.11–2024.04。vivo 的时间以用户明确提供的数据为准。
- 研究兴趣和天文成像工作的公开概述综合主页及简历撰写；没有新增论文指标、雇佣信息或成果数量。

## 学术论文

用户提供的 Scholar：https://scholar.google.com/citations?user=ILchZZIAAAAJ&hl=zh-CN

Scholar 的抓取遭遇访问限制，因此初始列表是从个人主页、简历、arXiv、出版社和会议页面交叉核对的四篇论文。随后按用户要求加入 VIPER 和 Hear the World in Stereo，当前共六篇，新增两篇已核对 arXiv 原文和作者提供的项目页面。不能声称已完整导出 Scholar 的全部记录；未展示引用次数等无法可靠核验的数据。

每篇论文的来源链接、原文图片图注与 BibTeX 保存在 `data/publications.json`。图片用于介绍作者自己的学术成果，来源在网站论文区域及大图查看器中列出。

新增论文记录：

- VIPER：https://arxiv.org/abs/2607.23472 。2026 年技术报告/预印本，Hanmo Chen 为第二作者。没有把第三方复现代码当作官方代码。
- Hear the World in Stereo：https://arxiv.org/abs/2609.38748 。2026 年预印本，Hanmo Chen 与 Chengcheng Liu 共同第一作者。官方项目为 https://vivocameraresearch.github.io/Stereo-Bind-Project/ ，本次已核实官方代码仓库 https://github.com/vivoCameraResearch/StereoBind ：仓库 README 明确标注为官方仓库，论文标题相符，并反向链接同一项目页。项目页较早的 Code URL pending 文案未作为代码不存在的依据；网站添加仓库入口，不承诺仓库各项资源均已发布。
- 六篇论文的关键词根据原文标题、摘要和方法归纳为简短主题标签，并非声称逐字照录出版社关键词。
- 每张图下重复的全大写提示已删除；论文链接和大图查看器继续保留真实来源信息。

## 用户确认的奖项更新

按用户本轮提供的信息，2025 年国家奖学金、2024 年浙江工业大学优秀毕业生、2022 年 RoboCup 3D 识别国家二等奖添加指定中文说明；从优秀毕业生条目中去掉二等奖学金；新增 2023 年中国大数据挑战赛一等奖，并保留原有 2022 年条目。

已发现并校正的来源差异：

- 简历中的 AStF 条目有 `ACMMM2026` 笔误。第 33 届 ACM Multimedia 对应 2025 年，按论文原文和 DOI 记录使用 2025。
- 机械臂论文作者的 `Qianwei Zho` 按出版社记录更正为 `Qianwei Zhou`。
- PaFu-KV 按当前能核验的公开论文记录显示为 arXiv preprint，未把简历中的投稿状态当作已录用信息。
- ICML Spotlight 信息由作者主页与简历提供，会议展示页面列入该论文的来源；具体核验信息另存于 `research/`。

## 摄影

用户初始预留摄影页，现已按其最新提供的本地目录导入 115 张作品。所有图片均来自该指定目录，没有使用外部素材替代。首页的 CSS 插画继续作为摄影页面入口，旁边显示作品数量。

## News 与 About 更新

- `data/news.json` 按用户最新要求保留 9 条动态，覆盖三篇正式发表/录用论文、三段工作/实习经历、本科毕业、硕士入学与国家奖学金。News 移除预印本、竞赛获奖和毕业条目中的优秀毕业生奖描述；Publication、Experience、Education、Award 四类使用不同颜色的方块，并各自链接到主页具体条目。
- ICML 2026 Spotlight 和 ACM Multimedia 2025 两条录用信息来自作者主页与既有核验记录，并按用户说明标注 CCF-A；录用月份没有可靠记录，因此只显示年份。
- Stereo、VIPER 和 PaFu-KV 保留在 Publications，不在 News 展示。机械臂论文的 News 按 2025 年 4 月期刊发表记录，没有改写为会议录用。
- 毕业/入学与经历日期沿用简历和用户确认信息；vivo 采用用户明确给出的 2026.04–2026.10，而非主页中较旧的日期。
- About 依据既有论文、简历与作者主页，明确呈现音视频联合生成、多模态理解与生成、人体动作建模；天文成像作为相关工程工作单独介绍。按用户最新补充，在 About 和 Research interests 中加入 World models & embodied intelligence，明确标注为正开始探索的新研究方向，不声称已有该方向的论文或项目成果。
- 底部 Awards 按最新要求删除 2022 年 China University Big Data Challenge 一等奖，保留 2025 年国家奖学金、2024 年优秀毕业生、2023 年中国大数据挑战赛一等奖和 2022 年 RoboCup 国家二等奖。

## 阅读层级与完整展示

- 保留 Personal Observatory 布局、章节卡片和机构标识，取消 About、论文、News、教育与经历中的折叠交互。所有 6 篇论文、9 条动态与详细经历默认完整展示，论文作者、摘要和链接均保留。
- News 放在 About / Research interests 之后、Publications 之前。分类方块和每条动态右侧的页内跳转保持可用，直接跳转到隐藏于主题筛选的论文时会重置筛选。
- About 当前保留 3 张个人照片：雪山照、橙墙照，以及用户于 2026-12-06 新提供的 ICML 海报合影（personal-06）。按用户要求撤回此前仅保留两张照片的修改，将第三张换成新提供的照片；此前的户外石墙照仍保留在私有核验目录。新照片完整来源与校验记录位于私有的 research/about-portrait-replacement-20261206.json。支持点击照片、缩略图、前后按钮与键盘切换。图像只做方向校正、色彩转换、尺寸压缩和网页取景，移除 EXIF；这组个人照片不自动作为摄影作品加入独立摄影合集。
- 论文、新闻、教育、经历与奖项的事实数据不变；仅更新 profile 的个人照片路径，新增 portraits.json。按用户最新确认应用「暖白 × 石墨，墨绿与陶土点缀」配色：标题与正文使用石墨色，主要操作与研究标签使用墨绿，联系入口使用陶土色，荣誉标记使用香槟金；News 保留四色分类小方块，深色模式、页脚和摄影页同步更新。
- 本轮修改前备份：项目外 `backups/hanmo-website-before-open-layout-20261206-004324.zip`。

## 设计参考

机构标识素材：

- 西电：党委宣传部官方校徽素材包 https://xcb.xidian.edu.cn/info/1008/1094.htm ，原始 1870 像素校徽转换为 1024 像素 PNG。
- 浙工大：官方教学质量报告 https://info.zjut.edu.cn/UploadFile/2025/3/17/20232024jxzlbg.pdf 第 2 页，直接提取原始 442×446 像素校徽。
- 西湖心辰：官网 https://www.xinchenai.com/ 的原始透明字标，保留 230×62 像素，使用白底容器展示。
- vivo：采用 Simple Icons 的现成矢量字标 https://github.com/simple-icons/simple-icons/blob/develop/icons/vivo.svg ，仅收紧 SVG 视口的上下留白，图形路径保持不变。
- 恒新研：按用户本轮明确选择，页面先用 HXY / 恒新研 公司名称标识预留，不把占位标识声称为官方商标。随后找到的招聘主页标识另存于 `assets/brands/hengxinyan.png` 备用，本轮未替换用户选择的占位。完整获取记录保存在本地核验文件 `research/brand-assets.json`。

- https://georgezhang.ca/#experience ：暖纸底色、开放式时间线和探索感。
- https://hey0chen.github.io/ ：清晰的科研结构和图文论文展示。
- 本项目重新编写 HTML、CSS 与交互代码，没有复制参考站代码。

## 部署流程参考

GitHub 官方静态 Pages 工作流：https://github.com/actions/starter-workflows/blob/main/pages/static.yml

## Publications 分类标签（2026-12-06）

- Beyond Global Alignment（ICML 2026）添加 CCF-A，分类依据中国计算机学会人工智能方向官方目录：https://www.ccf.org.cn/Academic_Evaluation/AI/ 。
- AStF（ACM Multimedia 2025）添加 CCF-A，分类依据中国计算机学会计算机图形学与多媒体方向官方目录：https://www.ccf.org.cn/Academic_Evaluation/CGAndMT/ 。
- Multipath and noise resilient direction of arrival method for low-cost mechanical arm calibration（Computers & Electrical Engineering）添加 JCR Q1。依据武汉大学图书馆 JCR 2024 记录中的 Engineering, Electrical & Electronic 学科分区：https://topj.lib.whu.edu.cn/show.asp?cat=sci&id=6167 。此标签标注期刊学科分区，使用可核对的 2024 数据，不将其解释为中科院一区或论文质量评分。
- 标签可点击打开来源；JCR 的数据年份与学科通过 title 和可访问名称保留。三篇预印本不添加 CCF/JCR 标签。

## 摄影作品导入（2026-12-06）

- 逐张检查用户提供的 115 张照片，分为自然风景 34、城市建筑 38、夜景暮色 15、动物 10、光影细节 13、人物与日常 5。为每张照片编写基于可见内容的标题与替代文字，不猜测人物身份、地点或鸟类品种。
- 网页版保留完整构图，应用 EXIF 方向并将嵌入色彩配置转换到 sRGB。导出的 115 张大图与 115 张缩略图不携带 EXIF/GPS/XMP/ICC；仅将原始拍摄日期作为独立字段保留。
- 115 张原始文件均通过 SHA-256 复核，处理前后内容一致；没有重复文件、未处理文件或色彩转换警告。
- 大图合计约 72.6 MB，缩略图约 14.1 MB，列表延迟加载缩略图，大图按需打开。私有文件映射、原始路径、散列及导入审计存放在 `research/photography-import.json`，不随网站发布。
