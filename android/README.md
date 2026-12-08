# 安卓手机 / 平板离线版

安装 `stochastic-review-1.0.0.apk`（Android 7.0 及以上）。首次安装由系统询问是否允许当前文件管理器或浏览器安装应用；确认后正常安装，不需要开启开发者模式。应用自带全部复习文字、题目原图、讲义和公式字体，不需要登录或首次联网下载。

## 双面 B5

1. 打开“双面 B5”，可从空白开始，或载入“真题重点预排版”。点击内容编辑，工具栏可排序、换面、删除；随改随存于本机。
2. “备份方案”通过系统文件选择器保存可编辑 JSON；另一台设备可“导入”恢复。备份不含 AI 密钥。
3. “打印 / 存为 PDF”打开安卓系统打印，选“另存为 PDF”，纸张 **ISO B5（176×250 mm）**、两页均保留，再选保存位置。实体打印选实际大小、双面长边翻转，不是 JIS B5。内容溢出时先调整字号、分栏或删减。

卸载或清除应用数据会删除本机方案，先导出 JSON。覆盖安装同一签名的新版可保留数据。不同设备之间不自动同步。

## AI 选择

顶部“AI 选择”可选 DeepSeek、硅基流动、OpenAI 或自定义兼容接口，再选模型或填写模型 ID。填入所选服务自己的 Key 后保存；也可主动读取该账号的模型列表。切换服务商/根地址会清除旧 Key。只有发送问题、读取列表需要联网，Key 只保留当前会话，不内置共享账号。账号费用由服务商收取。

## 构建与维护

`python android/build_apk.py` 使用官方 Android SDK 35、Build Tools 35.0.0、JDK 11+，不需要 Gradle 或构建时下载依赖。`ANDROID_HOME`、`JAVA_HOME` 可覆盖默认路径。`--qa` 仅启用 WebView 调试用于模拟器验证；分发必须不带该参数。

- Java 宿主、清单、图标：`android/app/src/main/`。
- 共用页面：`dist/`；`native.js` 处理安卓桥，浏览器保持原实现。
- 打印：公开 Android PrintManager / WebView 打印接口；文件通过系统 Storage Access Framework，不申请全盘存储权限。
- APK 是通用包，无 ABI 本地库。最低 API 24，目标 API 35；旧设备需更新 Android System WebView。
- 输出：`android/build/`。`dist/downloads/` 和 service worker 不会套娃打入 APK。
- 默认签名材料在仓库外 `.study/android-signing/`，亦可用 `ANDROID_SIGNING_DIR` 指定。须安全备份供后续更新；禁止提交或随 APK 分发签名私钥和密码。新设备构建若另生成签名，将无法覆盖旧包。
- `node verify.cjs` 覆盖共用网页回归和模拟 AI 调用；原生 PDF / 文件选择器还需安卓设备或模拟器验证。测试不调用付费模型。

本版与参考仓库相同采用“离线网页内置安卓宿主”的交付方式；代码独立实现。
