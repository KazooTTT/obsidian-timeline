# KazooTTT Vault Timeline

将当前 Obsidian Vault 中的所有 Markdown 文件汇总到一个类似 flomo、Thino 或微博的时间线视图，方便按时间浏览、搜索和快速新建笔记。

- **插件 ID**：`kazoottt-obsidian-timeline`（原名 `obsidian-timeline`，因与社区插件撞 ID 于 v0.3.1 改名）
- **仓库**：https://github.com/KazooTTT/obsidian-timeline
- **最低版本**：Obsidian ≥ 1.5.0

![Vault Timeline 主视图](docs/screenshots/timeline-main-view.png)

## 功能

- 默认按文件创建时间倒序展示，也可切换为按更新时间排序
- 左侧时间轴栏：日期时间固定在左轨，配竖线与节点串成一条线，相邻条目边界清楚；窄窗格自动折成标题上方的行内日期
- 按开始/结束日期筛选；时间范围跟随当前创建/更新时间口径
- 搜索文件名、路径和完整正文，正文索引按需读取并缓存
- 在时间线顶部使用 Obsidian 原生 Live Preview 编辑器新建笔记，默认保存到 `Timeline/` 文件夹
- 也可点击 `＋ 新建` 创建空笔记，并在旁边打开 Obsidian 原生编辑器
- 新笔记使用可读时间命名，例如 `2026-07-31 14-32-08.md`
- 尽量继承 Obsidian 的 Markdown 编辑体验，包括 Live Preview、列表续写、`[[链接]]` 与 `#标签` 补全及常用编辑命令
- 预览默认收敛到 7 行，保留浏览节奏；被截断或视觉溢出的条目出现「展开全文」，点开在卡片内渲染完整正文，再点「收起」恢复紧凑
- 表格笔记单独处理：预览放宽到 12 行，表格可横向滚动，表头 `position: sticky` 跟随滚动
- 未完成待办置顶：笔记中只要有 `- [ ]`，就在标题下方单独列出最多 4 条具体任务，与原任务在笔记里的位置无关；代码块里的 `- [ ]` 不计入
- Excalidraw 笔记优先展示按需生成并缓存的 SVG 画布预览，不再展开绘图数据源码
- 直接选择时间线中的文字，或点击“复制”复制完整原始内容
- 点击标题、文件路径或“打开原文”跳转到原笔记
- 全量索引 Vault，首屏加载 30 篇，向下滚动自动继续加载
- 文件创建、修改、重命名或删除后自动刷新时间线
- 支持桌面端与移动端主题、自适应窄屏布局

## 安装

### BRAT（推荐）

1. 安装 [BRAT](https://github.com/TfTHacker/obsidian42-brat)
2. 添加 Beta 插件：`KazooTTT/obsidian-timeline`
3. 在 Obsidian 的「设置 → 第三方插件」中启用 **KazooTTT Vault Timeline**

> ⚠️ 不要在社区插件市场安装名为 **Timeline** 的插件（George Butco 版），它曾与本插件撞 ID 并覆盖安装文件。

### 手动安装

1. 打开 [Releases](https://github.com/KazooTTT/obsidian-timeline/releases)，下载最新版本的 `main.js`、`manifest.json`、`styles.css`
2. 将这三个文件放入：

```text
<Vault>/.obsidian/plugins/kazoottt-obsidian-timeline/
```

3. 在 Obsidian 的「设置 → 第三方插件」中启用 **KazooTTT Vault Timeline**

### 从源码构建

```bash
npm install
npm run build
```

构建产物 `main.js`、`manifest.json`、`styles.css` 位于仓库根目录。若要把插件同步到本地 Vault，可运行：

```bash
npm run build:vault
```

然后在 Obsidian 的「设置 → 第三方插件」中启用 **KazooTTT Vault Timeline**。

## 使用

- 点击左侧栏的历史记录图标
- 或在命令面板执行“打开时间线”

顶部可搜索关键词、限定开始和结束日期；“排序”下拉框可在创建时间和更新时间之间切换，选择会自动保存。

顶部始终显示内联 Live Preview 编辑器。它使用 Obsidian 自带的 Markdown 编辑内核，并提供当前笔记保存目录中的文件上下文，因此主题、Markdown 渲染、链接/标签补全、列表与常用编辑命令会尽量接近普通笔记。`⌘/Ctrl + Enter` 保存，`Esc`/“取消”清空输入框，保留搜索和排序区域不受影响。

顶部也提供 `＋ 新建`：会创建一个空条目并在旁边打开原生编辑器，时间线留在原位，因此图片粘贴、附件保存和其他编辑器能力与普通笔记一致。

> 内联编辑器依赖 Obsidian 的内置 Markdown embed。若未来版本调整该内部接口，时间线会自动降级到普通输入框，避免插件视图无法打开。

> Obsidian 提供的创建时间来自文件系统 `ctime`。复制、迁移或同步文件后，创建时间可能由操作系统重新写入；更新时间来自 `mtime`。

### 自定义笔记保存目录

默认情况下，时间线新建的笔记会保存到 Vault 根目录下的 `Timeline/` 文件夹。

如需改到其他目录，可在插件数据文件 `data.json` 中设置 `noteFolder`，路径相对于 Vault 根目录，例如 `Notes/Timeline`。修改后重新加载插件即可生效。已有笔记不会自动迁移。

数据文件路径：

```text
<Vault>/.obsidian/plugins/kazoottt-obsidian-timeline/data.json
```

## 开发与发布

```bash
npm install
npm run dev      # 监听重建
npm run build    # 类型检查 + 生产构建
npm test         # node --test，跑 tests/*.test.ts
```

`main.js` 与 `styles.css` 都被仓库跟踪，改完源码记得重新 `npm run build`；注意 esbuild **不会**复制 CSS，样式改动要自己确认仓库根目录的 `styles.css` 是新的。

### 发布

```bash
npm run release:patch   # 或 release:minor / release:major
```

用 bumpp 同步升级 `package.json`、`package-lock.json`、`manifest.json` 与 `versions.json`（通过 `version` 脚本自动同步），创建不带 `v` 前缀的 SemVer tag（如 `0.3.8`）并推送后，`.github/workflows/release.yml` 会自动执行测试、生产构建、元数据与产物校验，并发布正式 GitHub Release（附带 `main.js`、`manifest.json`、`styles.css`），供 Obsidian / BRAT 安装。

## 许可证

[MIT](LICENSE) © 2026 KazooTTT
