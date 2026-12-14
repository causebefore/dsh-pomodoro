<div align="center">

<h1>🍅 dsh-pomodoro</h1>

<p>在 DeepSeek Harness 桌面端和 Web 侧栏管理专注与休息。</p>

<p>
  <a href="./README.md">English</a> ·
  <strong>简体中文</strong>
</p>

<p>
  <a href="https://www.npmjs.com/package/dsh-pomodoro"><img alt="npm 版本" src="https://img.shields.io/npm/v/dsh-pomodoro.svg?logo=npm"></a>
  <a href="https://www.npmjs.com/package/dsh-pomodoro"><img alt="npm 月下载量" src="https://img.shields.io/npm/d18m/dsh-pomodoro.svg"></a>
  <a href="https://www.npmjs.com/package/dsh-pomodoro"><img alt="Node.js 版本" src="https://img.shields.io/node/v/dsh-pomodoro.svg?logo=node.js"></a>
  <a href="https://github.com/deepseek-ai/deepseek-harness"><img alt="DSH rc 版本" src="https://img.shields.io/badge/DSH-rc%20releases-4B8BF5"></a>
  <a href="https://github.com/awesome-dsh-plugin/awesome-dsh-plugin"><img alt="Awesome DSH Plugin" src="https://awesome-dsh-plugin.com/badge.svg"></a>
  <a href="https://github.com/causebefore/dsh-pomodoro/blob/main/LICENSE"><img alt="MIT 许可证" src="https://img.shields.io/npm/l/dsh-pomodoro.svg"></a>
</p>

<p>
  <a href="#界面预览">界面预览</a> ·
  <a href="#功能亮点">功能亮点</a> ·
  <a href="#快速安装">快速安装</a> ·
  <a href="#基本使用">基本使用</a> ·
  <a href="#设置与提醒">设置与提醒</a> ·
  <a href="#故障排查">故障排查</a>
</p>

</div>

> **兼容性提示：** DeepSeek Harness 目前迭代迅速，本插件仅跟进 rc 版本：开发与验证均以 rc 基线为准，不承诺支持 alpha 等中间预发布。每个发布版本适配的 DSH 版本都在 [Releases](https://github.com/causebefore/dsh-pomodoro/releases) 说明中注明；升级 DSH 后，请先对照 Release 说明确认插件兼容性。

## 界面预览

支持明暗主题、迷你模式和 DSH 插件配置。

<table>
  <tr>
    <th align="center">浅色主题</th>
    <th align="center">深色主题</th>
  </tr>
  <tr>
    <td align="center"><img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-light.png" alt="浅色主题下的番茄钟浮动面板" width="280"></td>
    <td align="center"><img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-dark.png" alt="深色主题下的番茄钟浮动面板" width="280"></td>
  </tr>
</table>

### 迷你模式

<p align="center">
  <img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-mini.png" alt="只显示阶段、倒计时和主要控制的迷你番茄钟" width="240">
</p>

### 设置页面

<p align="center">
  <img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-settings-light-zh.jpg" alt="DSH 插件详情页中的番茄钟设置，浅色主题" width="800">
</p>

<details>
<summary>深色主题设置页面</summary>

<p align="center">
  <img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-settings-dark-zh.jpg" alt="深色主题下的番茄钟插件设置" width="800">
</p>

</details>

## 功能亮点

- **融入 DSH：** 从侧栏打开番茄钟，在插件配置页面统一管理设置。
- **完整计时控制：** 支持开始、暂停、重置、跳过、环形进度、阶段提示和已完成专注计数。
- **跨会话恢复：** 刷新页面，或关闭标签页、重启浏览器后重新打开 DSH，都会按原截止时间恢复；离开期间已到期时只结算当前阶段一次。
- **低干扰迷你模式：** 收起后只保留阶段、倒计时和开始/暂停，仍可拖动、展开或关闭。
- **可配置循环：** 专注、短休息、长休息的时长分别可调。每完成 4 次专注进入长休息，间隔可调整。
- **专注统计：** 查看今日完成次数、专注时长、全年热力图，以及各项目和会话的时间分配。
- **阶段结束提醒：** 无论面板是否打开都会显示 DSH 内提醒，还可选择提示音和后台系统通知。
- **DSH 语言支持：** 跟随 DSH 全局语言提供中文和英文；切换语言会立即更新已打开的插件界面，不会重置计时或未保存的设置草稿。
- **界面适配：** 自动适配 DSH 明暗主题、键盘操作和“减少动态效果”偏好。

## 环境要求

| 组件 | 要求 |
|---|---|
| DeepSeek Harness | v0.6.0 面向 `0.3.0-rc.1` 和 `0.3.0-rc.2`，保留旧版兼容路径 |
| Node.js | DSH 0.3.0-rc.2 的 npm 运行时要求 `^24.22.3` 或 `>=26.13.1` |
| DSH profile | Web 端使用 `web`，桌面端使用 `desktop` |
| pnpm | 可从命令行使用 |

## 快速安装

Web 端使用以下命令安装插件。

```powershell
dsh plugin --profile web add dsh-pomodoro
```

安装后启动或重启 DSH Web。

```powershell
dsh web
```

侧栏底部出现 🍅 按钮即表示插件已加载。

带有“更多”菜单的宿主中，番茄钟仍从侧栏底部的 🍅 按钮打开；“更多”中的面板固定选项不会移动这个按钮。

### macOS 桌面端

在 macOS 桌面端，首次启动 DSH 完成初始化后退出应用。用桌面端自带的命令行工具安装，再重新打开应用。

```sh
"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" plugin --profile desktop add dsh-pomodoro
```

### 在 DSH 界面内安装

不想离开 Web 界面？两个社区伴侣插件都可以代劳：

- **[dsh-market](https://github.com/dsh-market/dsh-market)**：先执行 `dsh plugin --profile web add dshmarket` 并重启 `dsh web`，然后打开“设置 → 插件市场”，搜索 `dsh-pomodoro` 一键安装，刷新页面即可使用。
- **[dsh-find-plugin](https://github.com/awesome-dsh-plugin/dsh-find-plugin)**：先执行 `dsh plugin --profile web add dsh-find-plugin` 并重启 `dsh web`，然后直接对话“帮我安装 dsh-pomodoro 插件到 dsh”，agent 会搜索并完成安装，结束后刷新浏览器即可。

## 基本使用

点击侧栏 🍅 按钮打开或关闭面板，拖动标题栏可以调整面板位置。窄窗口默认使用迷你模式，从抽屉式侧栏打开时会自动收起侧栏。手动切换布局或拖动面板后，刷新仍会保留选择。焦点在面板内时，按 Esc 关闭面板并返回侧栏入口。关闭面板后计时继续。

完整面板显示本端当前的专注轮次。例如「专注 · 3/4」表示正在进行这一组的第 3 轮，完成第 4 轮后进入长休息。

| 控件 | 行为 |
|---|---|
| 开始 / 暂停 / 继续 | 控制当前阶段，暂停时保留剩余时间 |
| 重置 | 将已开始的阶段恢复到完整时长并暂停，尚未开始时不可用 |
| 跳过 | 从专注切换到短休息，或从休息切换到专注，等待手动开始。跳过的专注不计入轮次和统计 |
| 迷你 / 展开 | 在低遮挡布局与完整控制之间切换 |

### 专注统计

[浅色界面](docs/images/pomodoro-stats-light.png) · [深色界面](docs/images/pomodoro-stats-dark.png)

从完整浮窗底部点击「统计」。完成首次专注后，面板显示今日、近 7 天和累计的专注时长与次数。全年热力图覆盖最近 365 个本地日期，悬停或点按格子可查看单日数据，窄屏可左右滑动。下方可以切换今日、近 7 天和近一年，展开项目查看关联会话。

每轮开始时自动关联 DSH 当前会话与工作区。中途切换项目或暂停后继续，归属保持不变。仅自然结束的专注计入统计，以原截止日期为准。跳过、重置、暂停的时间和休息均不计入。没有可用会话时仍可计时。

桌面端和 Web 端都安装新版插件并使用相同的 `DSH_HOME` 时，共享一份统计。打开浮窗或统计面板时会从宿主刷新。各端独立计时，长休息轮次也各自计算。

宿主将统计保存在 `$DSH_HOME/storages/pomodoro/stats.sqlite`，默认位于 `~/.dsh/storages/pomodoro/`。每天按会话汇总次数和时长，保留最近 365 天的日期、会话标识、标题及项目名。累计次数和时长持续保留。插件不读取对话正文。

升级后，用原来的浏览器和地址分别打开旧版用过的 Web 页面和桌面应用，已有统计会自动汇入宿主。只有完成次数的历史记录不补算时长。同步失败时，记录暂存在当前客户端，恢复连接或重新打开面板会重试。**确认同步后再清除站点数据**，已同步的统计不会随之清除。

## 设置与提醒

点击完整面板右上角的齿轮即可打开设置。宿主未提供快捷入口时，请从侧栏进入“插件 → 番茄钟”或旧版的“设置 → 插件 → 插件配置 → 番茄钟”。

| 设置 | 默认值 | 作用 |
|---|---:|---|
| 专注时长 | 25 分钟 | 每轮专注阶段的完整时长，可设置为 1–240 分钟的整数 |
| 短休息时长 | 5 分钟 | 可设置为 1–240 分钟的整数 |
| 长休息时长 | 15 分钟 | 可设置为 1–240 分钟的整数 |
| 长休息间隔 | 4 次 | 每完成指定次数的专注，用长休息代替短休息，可设为 1–12 次 |
| 自动开始休息 | 开启 | 专注自然结束后自动启动休息 |
| 自动开始下一轮专注 | 关闭 | 休息自然结束后自动启动下一轮 |
| 阶段结束时播放提示音 | 关闭 | 阶段自然结束时播放三次提示音，可直接试听 |
| 后台时发送系统通知 | 关闭 | DSH 页面位于后台时发送浏览器通知 |

未开始计时时，新时长立即生效。正在计时或已暂停的阶段保留原时长。

支持远程设置持久化的新版 DSH 中，已认证的远程浏览器也可保存设置或还原默认设置。首次打开页面时，番茄钟会等待宿主设置返回，再执行开始操作或结算离线期间已到期的阶段，避免误用默认时长与自动开始选项。旧宿主不提供远程设置时仍按默认配置运行。

### 旧设置迁移

升级到新版设置宿主后，插件会自动读取 `$DSH_HOME/settings.yaml`（不存在时读取 `settings.yaml.imported`）中的 `dsh-pomodoro` 分节。只迁移上表八个有效字段，并且只补充新版配置中尚未明确设置的字段；原文件保持不变，无效字段会跳过并在宿主日志中提示。

迁移结果和内部完成标记由宿主一次写入。点击“还原默认设置”会恢复从宿主继承的配置，不会在重启后再次导入旧值。迁移读取或写入失败时，现有配置保持不变；修复旧文件的格式或权限后重启重试，也可以在插件详情页重新设置。

在新版宿主中，保存设置和还原默认设置都会一次提交八项变更。若发生并发修改或写入失败，界面会显示错误并保留草稿，请核对最新设置后重试。

### 完成提醒

- **DSH 内提醒：** 专注或休息自然结束时，即使面板已关闭也会显示提醒。若下一阶段需要手动开始，可直接在提醒中点击“开始休息”“开始长休息”或“开始专注”。若已自动开始，提醒会显示当前阶段。
- **提示音：** 默认关闭。开启并保存后，每次阶段自然结束会播放三次提示音；“试听”无需先保存。
- **系统通知：** 默认关闭。首次开启时请按浏览器提示允许通知，然后点击“保存”。通知只在 DSH 页面位于后台或失去焦点时发送。
- **测试通知：** 在“提醒”分组中点击“测试通知”即可单独请求一条静音通知，无需开启或保存后台通知。点击系统通知时，插件会尝试将 DSH 切回前台并打开番茄钟面板。

所有 DSH 页面都关闭时，浏览器不会在截止时刻播放提示音或发送通知；下次打开 DSH 时会恢复状态，并对已到期的当前阶段结算和提醒一次。

系统通知需要通过 `localhost`、`127.0.0.1` 或 HTTPS 访问，并保持 DSH 页面打开。提示音或系统通知不可用时，DSH 内提醒仍然有效。

## 更新与移除

```powershell
# 更新插件
dsh plugin --profile web update dsh-pomodoro

# 移除插件
dsh plugin --profile web remove dsh-pomodoro
```

执行后重启 `dsh web`。

插件通过 `engines.dsh` 向新版宿主声明兼容范围，并保留旧宿主使用的 peer 依赖声明。实际完成验证的 rc 版本及验证范围以每次 Release 说明为准。

## 故障排查

| 症状 | 处理 |
|---|---|
| 安装或更新时报 `'pnpm' 不是内部或外部命令` | `dsh plugin` 依赖 PATH 上的 pnpm：执行 `npm install -g pnpm` 后重试 |
| `dsh web` 启动失败，提示端口 3080 被占用 | 上一个实例仍在运行或已残留：用 `netstat -ano \| findstr :3080` 找到 PID，`taskkill /PID <pid> /F` 结束后重启 |
| 侧栏没有 🍅 按钮 | 确认使用 `web` profile 且已执行 `dsh plugin --profile web add dsh-pomodoro`，然后重启 `dsh web` |
| 找不到旧设置入口 | 新版入口为侧栏“插件 → dsh-pomodoro”；旧版仍在“设置 → 插件 → 插件配置” |
| 升级后旧设置未导入 | 检查宿主日志中的 `dsh-pomodoro` 迁移诊断；修复旧文件格式或权限后重启，或在插件页重新设置 |
| 系统通知不出现 | 检查浏览器站点通知权限并保持 DSH 页面打开，详见[完成提醒](#完成提醒) |

## 相关链接

- [npm 包](https://www.npmjs.com/package/dsh-pomodoro)
- [版本发布](https://github.com/causebefore/dsh-pomodoro/releases)
- [问题反馈](https://github.com/causebefore/dsh-pomodoro/issues)
- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)

## License

[MIT](LICENSE)。React/ReactDOM 与 CC0 完成提示音等第三方素材的许可信息见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 开发与维护

<details>
<summary><strong>展开本地开发、项目结构与发布流程</strong></summary>

### 本地开发

```powershell
git clone https://github.com/causebefore/dsh-pomodoro.git
Set-Location dsh-pomodoro
dsh plugin --profile web add .
npm run check
npm pack --dry-run
```

项目没有生成步骤，`lib/client.js` 就是直接发布的浏览器 bundle。日常开发在 `dev` 分支进行，`main` 只接收已经完成发布检查的版本。

### 项目结构

| 路径 | 职责 |
|---|---|
| `lib/index.js` | Node/Cordis 入口、官方设置分节、只读配置接口与统计同步接口 |
| `lib/focus-stats.js` | 宿主 SQLite 统计、批次去重和近 365 天的每日汇总 |
| `lib/migrate-settings.js` | 旧设置的受限读取、字段校验及一次性迁移 |
| `lib/client.js` | 浏览器计时引擎、React UI、slot 注册、locale 文案和设置同步 |
| `assets/sounds/deep-ding.mp3` | CC0 低沉提示音源文件；运行时字节嵌入客户端 bundle |
| `docs/plugin/` | 随 npm 包分发的中英文插件详情 |
| `docs/images/` | 中英文 README 截图与 GitHub Social Preview 图片 |
| `docs/security-review.zh.md` | 发布前的安全审查步骤和误报说明 |
| `cordis.patch.yml` | 向 DSH Web 组合插入插件服务 |
| `package.json` | exports、peer 范围、bundle 声明和 npm 发布清单 |
| `.github/workflows/publish.yml` | GitHub Release 到 npm 的可信发布流程 |

### 发布流程

各版本的验证报告、审查结果和测试截图保存在本地 `docs/local/`。Git 会忽略该目录。

1. 在 `dev` 完成开发和验证，并更新 `package.json` 版本。
2. 通过发布 PR 将 `dev` 合入 `main`。
3. 从对应的 `main` 提交创建名称匹配 `vX.Y.Z` 的稳定 GitHub Release。
4. 发布工作流会验证版本、tag 和 `main` 归属，运行语法与打包检查，再通过 npm Trusted Publishing 发布。

</details>
