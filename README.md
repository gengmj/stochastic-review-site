# 随机过程及应用 · 知识网络与应试复习系统

在 `dist/index.html` 打开即可使用，不需要安装依赖或配置 API。资料、公式渲染和编辑器均可离线运行。也可双击 `打开复习台.cmd`。

## 按参考仓库的方式复习

- **知识网络（默认首页）**：33个知识点及真实先修连线，可按章筛选、拖动节点、平移缩放、记住布局。点击节点进入精读。
- **知识点精读**：左目录、中讲解/公式/示范、右教材/原题/讲义；分隔条可拖动，两侧可独立收起，手机用三标签切换。完整31页讲义以可翻页图片展示，不依赖浏览器PDF插件；同时保留完整PDF链接。
- **题目驱动**：193道题目（2020–2025去重真题104、精选习题79、基础及入门10），按来源/章节/关键词筛选；关联知识可一键回跳。保留原图、逐题解题步骤与勘误。
- **考前重点突击**：六类主线，模板遮罩自测、知识点精读和对应原题串联；原十小时路线仍可从次级导航打开。
- **练习与模考**：专项与两套整卷限时，草稿本机保存，刷新后续写，到期自动交卷，对照参考解自评；未掌握/部分掌握题可筛选复习。自评不是自动阅卷或考试分数预测。
- **AI助教（可选BYOK）**：选择服务商、模型和自己的 Key；可读取账号模型列表。仅主动发送时提交当前已录文字和问题，原图/录音不自动发送；Key 只留当前会话，不进入 B5 备份。
- **双面B5**：可编辑“最基本的一页纸”，16模块覆盖预备概率、维纳、泊松、均方、平稳遍历与谱、马氏链，另提供A4考场预备纸PDF。
- **AI 选编 B5**：按5组多年真题、16条音频重点与自己的侧重选知识点和题型。预览可取消/补选、换面，显示理由和出处；程序按真实 B5 容量排版，保留可读字号。可锁定已有笔记；确认应用前不覆盖原纸，应用前留自动备份，之后仍可手动编辑并导出 PDF。

参考仓库：[optimization-review-site](https://github.com/4lhya/optimization-review-site)。AI接口结构核对：[DeepSeek首个API调用](https://api-docs.deepseek.com/)。现提供浏览器版与安卓离线 APK，界面和 B5 方案格式共用。

## 🎙️ 按录音重点题库

完整39分18秒、941段转写与16条核对摘要共同定位，精选 **56道唯一题ID（P0 25、P1 31）**。P0为录音原题与直接原型，P1为跨年同型迁移；每题附录音时间、入选理由和现有解析/勘误。

| 优先顺序 | P0 | P1 |
| --- | ---: | ---: |
| 马氏链压轴全套 | 8 | 5 |
| 第3、4章综合 | 2 | 5 |
| 泊松、灯泡与随机电报 | 4 | 5 |
| Wiener、正态与分布变换 | 4 | 5 |
| 均方判据与微积分 | 5 | 5 |
| 全期望、独立与数字特征 | 2 | 6 |

- **考前重点突击**：按上述6模块先刷P0、再补P1；每模块可单独自测。
- **题目驱动**：来源筛选前两项为“录音重点题库”和“录音P0”；阅读区显示录音定位及教师提示。
- **练习与限时模考**：增加P0核心专项、P0+P1全套迁移练，复用计时、草稿保存及交卷自评。
- **音频重点**：16段均可直达关联题，顶部可打开完整题库或启动P0自测。
- **完整录音文字稿**：新增覆盖 `00:00–39:18` 的全程校对稿，逐节关联原始941段，支持即时搜索、校对/原始逐行切换、本地音频时间定位及下载。按2024原卷校正术语；含糊处明示，试卷补充独立标作“校注”，不充当教师原话。
- 文字稿：[校对完整版 Markdown](dist/content/audio-transcript.md) · [未改动原始机转941段](dist/content/audio-transcript-raw.txt) · [结构化数据](dist/content/audio-transcript.json)。本地副本：`F:\sjgc\output\随机过程_39分18秒讲题录音完整文字稿.md`。三份文件均纳入离线ZIP及Service Worker缓存，双击HTML也能对照原文。
- 独立清单：[随机过程_按录音重点题库.md](dist/content/audio-priority-guide.md)，同时生成至 `F:\sjgc\output\随机过程_按录音重点题库.md`。

人工精选源为 `build_audio_bank.py`；`prepare.py`会校验ID并同步生成 `exams.json`中的`audioPriorityBank`、音频关联、清单、bundle和缓存版本。录音题库发布验收：

```powershell
E:\anaconda\python.exe prepare.py
E:\anaconda\python.exe package_offline.py
E:\anaconda\python.exe audit_static.py
node verify_audio_release.cjs
```

浏览器总验收在 `/stochastic-review-site/` 子路径依次运行9份Playwright脚本，覆盖原交互、预排版、来源、打印、AI模拟及新录音工作流；结束始终关闭服务。录音专项实际打开56题解析、点击全部78条音频关联、检查10次专项启动和手机四视图。文字稿专项检查全文覆盖、搜索切换、真实本地音频定位、下载字节、390px零溢出、原文回退、file://与Service Worker离线。结果在忽略的`verification/`目录。

## 安装到安卓手机 / 平板

下载网页顶部“安卓离线版”或 `dist/downloads/stochastic-review-1.1.0.apk`，允许当前来源安装应用后打开。可覆盖安装旧版保留数据，升级前建议备份。Android 7.0+，无需登录，复习资料、公式字体和原题内置；AI 可选联网。双面 B5 自动保存在设备内，“备份方案”可存 JSON 并转移设备；“打印 / 存为 PDF”使用系统打印的“另存为 PDF”，预设 ISO B5。卸载或清除数据前务必备份。详细使用和可复现构建见 [android/README.md](android/README.md)。

“AI 选编 B5”负责筛选与分面，“AI 接口”提供 DeepSeek、硅基流动、OpenAI 和自定义兼容服务设置。可选模型、手填模型 ID，或主动读取账号模型列表。安卓直接连接所选服务，浏览器版仍需服务支持 CORS。Key 只留当前会话，切换服务商或地址自动清除旧 Key。未配置 AI 时所有离线功能可用；离线预排版不冒充 AI 生成。

## 最基本的一页纸：B5＋A4双面打印

直接点击顶部“真题重点预排版”→“载入并继续编辑”，载入2020–2025考点题型综合的16模块（正反各8项），仍可编辑、增减、换面。载入前提示替换已有纸张，可撤销，保留已掌握标记。

| 版本 | 物理尺寸 | 正文／分栏／边距 | 文件 |
|---|---|---|---|
| ISO B5双面 | 176×250 mm | 10pt／2栏／6mm | [B5打印PDF](dist/content/exam-core-b5.pdf) |
| ISO A4双面 | 210×297 mm | 10pt／2栏／8mm | [A4考场预备纸PDF](dist/content/exam-core-a4.pdf) |

每份恰好2页。可导入JSON：`dist/content/exam-core-b5.json`；编辑器仍使用B5。生成源为 `make_exam_preset.py`，出处记录为 `preset-sources.json`。完整频次矩阵、16模块正文和勘误汇总输出到 `F:\sjgc\output\随机过程_考点题型与最基本一页纸.md`。

维护与完整验收（Python需要Pillow、pypdf；Node需要Playwright和Edge，脚本首行使用本机已安装的Playwright路径）：

```powershell
E:\anaconda\python.exe prepare.py
E:\anaconda\python.exe make_exam_preset.py
node verify_track2.cjs
```

总入口临时启动本地静态服务，在 `/stochastic-review-site/` 子路径依次运行 `render_preset.cjs`（B5/A4屏幕＋打印、编辑回归）、`finalize_preset.py`（两页及精确尺寸）、`prepare.py`（bundle与内容哈希缓存版本）、`package_offline.py`，再运行 `verify_review.cjs`、`verify_preset_loading.cjs`、`verify_review_sources.cjs`、`verify_b5_ai.cjs`。失败即退出，并始终关闭服务器。独立脚本可通过`REVIEW_URL`指定静态站点。验证JSON、截图在 `verification/`；离线ZIP在 `F:\sjgc\output\随机过程复习台_离线版.zip`。

1. 默认两面空白。选正面或反面，从左侧加入知识点、题型模板、第五章习题模板或音频重点。
2. 点击纸上内容编辑；拖动排序，或用悬浮工具前移/后移/换面/删除。自定义内容支持 LaTeX。
3. 调整分栏、字号、边距；发现越界先调整。用“备份方案”保留可编辑 JSON，“导入”恢复。
4. 打印使用 **ISO B5 176×250 mm、100%实际大小、关闭页眉页脚、双面长边翻转**。不是 JIS B5 182×257 mm。打印按钮检查两面溢出后才打开打印窗口。

历史卷面写的是A4专用预备纸；使用A4考场版本时选择ISO A4、100%实际大小、关闭页眉页脚、双面长边翻转。

## 2020–2025扩展题库、去重与勘误

- 5组真题资料：2025（23题）、2024（23题）、2023（19题）、2022（23题）、2020–2021课件摘题（16题），合计104道唯一真题，较原46题新增58题。
- 15份上传PDF按MD5得到8份唯一文件，移除7份相同副本；2022原卷与课件重复19题不重建，2020与2025相同吸收链仅保留跨年引用。按考点和年份计频，答案副本不重复计数。
- 精选习题集79题全部覆盖：8题沿用原第五章ID，新增71题；与真题、入门练习同型者通过关联ID互相跳转。
- 38条勘误（37条数学、1条纸张说明）：修正Wiener协方差、随机直线密度分母2、2022平稳性颠倒、OU时间变换及不可微性、2023三角相关多除π、相关／均值遍历区别，以及吸收链按课件正极限定义非遍历等。退化密度、仅边缘正态、缺少独立性及二阶矩等条件均显式标注。
- `patterns[]`保留精确年份题号与频次矩阵。2020–2021仅课件摘题，未展示不表示当年未考；谱模块为基础补全，不虚报逐年频次。

## GitHub Pages在线部署

在线访问：<https://gengmj.github.io/stochastic-review-site/>。仓库：<https://github.com/gengmj/stochastic-review-site>。

工作流 `.github/workflows/pages.yml` 在推送`main`或手动运行时，通过官方Pages Actions发布已经生成的`dist/`；`dist/.nojekyll`禁用Jekyll。所有应用资源使用相对URL，支持 `/stochastic-review-site/` 子路径。仅保留安卓1.1.0安装包；APK不纳入Service Worker预缓存。

本地先完整验收，再检查、提交要发布的改动到`main`。安装并登录GitHub CLI（`gh auth login`）后：

```powershell
# 默认只显示命令，不联网发布
.\deploy_github_pages.ps1
# 明确发布时才使用；还需输入完整OWNER/REPO确认
.\deploy_github_pages.ps1 -Publish
```

脚本默认仓库为 `gengmj/stochastic-review-site`，可用 `-Repository OWNER/REPO` 覆盖。依次执行 `gh repo create OWNER/REPO --public --source . --remote origin`（无origin时）、`git push -u origin main`、`gh api --method POST repos/OWNER/REPO/pages -f build_type=workflow`（已有Pages则PUT），最后 `gh workflow run pages.yml --repo OWNER/REPO --ref main`。先推送使新仓库非空，再启用Pages并触发部署。已有origin必须匹配指定仓库。也可在仓库 **Settings → Pages → Source → GitHub Actions** 手动启用，然后在Actions运行Pages工作流。发布状态见 <https://github.com/gengmj/stochastic-review-site/actions>。

## 内容

- 十节合计600分钟的学习路线、知识点精读、先修脉络、基础热身。
- 2020–2025共104道去重真题，完整原文图、解题步骤、核对答案与勘误；2024/2025卷面日期分别为2025-01-02、2025-12-17。
- 第五章精选：6 → 8 → 15 → 5 → 19 → 20 → 23 → 24；含教材原文、详细解析与可加入纸上的短模板。
- 先前指定的第一至四章作业范围及原文页；并非全作业逐题详解。
- 39分18秒讲题音频的16个时间戳重点、全程校对文字稿及941段原始转写，实际对应2024卷；本地机器转录源保存在 `F:/sjgc/.study/audio_analysis/`。文字稿为机转文本校对，含糊处保留说明；摘要不是逐字引语。选择原文件可定位播放。
- **一页纸逐段实战教学（`#teach`）**：为一页纸正反两面全部 16 格逐一绑定 46 道真题与原型题，给出考场翻页信号、逐行公式高亮对照“照纸套做”分步演算、遮住代入演算自测、原卷图对照与双面 B5 编辑器双向跳转；独立文档同步输出至 `dist/content/sheet-teaching-guide.md` 与 `F:\sjgc\output\随机过程_一页纸逐段对应真题教学.md`。

数据本机保存，不自动跨设备同步。清理浏览器、改浏览器或改站点地址前请导出B5备份。导入会替换当前方案，可撤销。软件不包含私人密钥；未配置AI时不发送个人笔记或录音。

## 来源与维护

参考 [optimization-review-site](https://github.com/4lhya/optimization-review-site) 的“路线—知识脉络—题目驱动”组织方式；本应用前端独立实现，未复制该仓库课程内容。数学排版使用 KaTeX 0.16.11，许可证见 `dist/vendor/katex/LICENSE`。教材和真题图只用于用户个人学习。

- `dist/data.js`：自编讲解、先修、原作业范围与热身。
- `dist/content/exams.json`：多年真题、79道精选、去重记录与勘误；内容检查记录保存在不纳入Git的 `verification/`。
- `dist/content/audio.json`：核对后的音频摘要。
- `build_audio_transcript.py`：按原始段索引维护的全程人工校对源，`prepare.py`生成JSON、Markdown、原始TXT及output副本，并打入`window.AUDIO_TRANSCRIPT`；已有发布JSON可用于离线重建。
- `prepare.py`：生成离线数据包、作业原文压缩图和离线缓存清单。只在资料修改后运行。
- `dist/app.js`、`dist/style.css`：前端与打印样式。
- `dist/review.js`、`dist/review.css`：参考系统式顶栏、图谱、三栏、题目驱动、突击路线、计时自评与BYOK；复用原B5状态，不重置旧数据。
- `verify_review.cjs`、`verify_review_sources.cjs`：新版核心交互与来源/响应式检查；用环境变量`REVIEW_URL`指定本地HTTP预览地址。
- `package_offline.py`：只打包当前应用，不重做已验收的B5打印PDF。
- `verify.cjs`：新版总验收入口（需Playwright），自行启动并关闭临时回环HTTP服务，检查图谱、三栏、题库、模考、AI模拟响应、来源图片和B5打印。原单页弹窗交互已改为三栏精读，相应测试随界面契约更新。

本地 HTTP 预览：`python -m http.server 0 --directory dist --bind 127.0.0.1`，使用控制台显示的实际端口。普通离线使用直接打开HTML即可。
