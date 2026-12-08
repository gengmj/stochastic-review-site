# 随机过程 · 双面 B5 复习台

在 `dist/index.html` 打开即可使用，不需要安装依赖或配置 API。资料、公式渲染和编辑器均可离线运行。也可双击 `打开复习台.cmd`。

## 做一张双面 B5 复习纸

直接点击顶部“真题重点预排版”，可载入依据两套真题与讲解音频排好的18项内容，仍可编辑、增减、换面。新方案使用10pt正文、双栏、6mm边距；完整原题继续在题库中查看。载入前会提示替换已有纸张，可撤销，且保留已掌握标记。

预排版PDF：`dist/content/exam-core-b5.pdf`；可导入JSON：`dist/content/exam-core-b5.json`。内容生成源为 `make_exam_preset.py`，题型/音频出处记录于 `preset-sources.json`。

维护预排版：先运行 `make_exam_preset.py`，再用 `render_preset.cjs` 从本地HTTP预览生成候选PDF并检查版面；用具有pypdf的Python运行 `finalize_preset.py` 输出精确B5文件。最后运行 `prepare.py` 更新离线清单，再运行一次 `finalize_preset.py` 把最新清单纳入离线包。验证记录位于 `verification/preset/`。

1. 默认两面空白。选正面或反面，从左侧加入知识点、题型模板、第五章习题模板或音频重点。
2. 点击纸上内容编辑；拖动排序，或用悬浮工具前移/后移/换面/删除。自定义内容支持 LaTeX。
3. 调整分栏、字号、边距；发现越界先调整。用“备份方案”保留可编辑 JSON，“导入”恢复。
4. 打印使用 **ISO B5 176×250 mm、100%实际大小、关闭页眉页脚、双面长边翻转**。不是 JIS B5 182×257 mm。打印按钮检查两面溢出后才打开打印窗口。

用户确认允许正反两面。历史真题写的是 A4 专用预备纸；B5是本次用户指定的编辑规格，当前考试专用纸要求需以教师通知为准。

## 内容

- 十节合计600分钟的学习路线、知识点精读、先修脉络、基础热身。
- 两套唯一真题（文件名2024/2025；卷面日期分别2025-01-02、2025-12-17），共46题概览，完整原文页及核对答案。
- 第五章精选：6 → 8 → 15 → 5 → 19 → 20 → 23 → 24；含教材原文、详细解析与可加入纸上的短模板。
- 先前指定的第一至四章作业范围及原文页；并非全作业逐题详解。
- 39分18秒讲题音频的16个时间戳重点，实际对应2024卷；完整本地机器转录保存在 `F:/sjgc/.study/audio_analysis/`。专业术语经真题核对，摘要不是逐字引语。网站不打包音频，选择原文件可定位播放。

数据本机保存，不自动跨设备同步。清理浏览器、改浏览器或改站点地址前请导出备份。导入会替换当前方案，可撤销。源码不读取任何API密钥，不上传录音或个人笔记。

## 来源与维护

参考 [optimization-review-site](https://github.com/4lhya/optimization-review-site) 的“路线—知识脉络—题目驱动”组织方式；本应用前端独立实现，未复制该仓库课程内容。数学排版使用 KaTeX 0.16.11，许可证见 `dist/vendor/katex/LICENSE`。教材和真题图只用于用户个人学习。

- `dist/data.js`：自编讲解、先修、原作业范围与热身。
- `dist/content/exams.json`：两卷分析与第五章精选，`content-validation.json` 为内容检查记录。
- `dist/content/audio.json`：核对后的音频摘要。
- `prepare.py`：生成离线数据包、作业原文压缩图和离线缓存清单。只在资料修改后运行。
- `dist/app.js`、`dist/style.css`：前端与打印样式。
- `verify.cjs`：关键交互与B5 PDF自动检查（需Playwright）。

本地 HTTP 预览：`python -m http.server 8768 --directory dist --bind 127.0.0.1`。
