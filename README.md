# ICODE

**用 iPhone 远程管理电脑上的 OpenCode** —— 自托管 PWA + Windows Agent，支持多电脑切换、Web Push 精准通知、会话裁剪与完整历史按需加载。

> 不依赖第三方闭源中继。每台电脑运行自己的 Agent，通过 **Tailscale Funnel** 获得固定 HTTPS 地址；手机端是一个可安装到主屏幕的 PWA（iOS 16.4+ 支持 Web Push），点击通知会直接进入对应的电脑和会话。

---

## 功能特性

- **全新 ICODE 徽标**：玻璃六边形 “IC” 字母组合 + 星环与星芒，深空极光渐变，已同步生成桌面图标与 maskable 图标
- **多套软件风格**：设置里可切换跟随系统、极光蓝、暗夜极光、森屿绿、暖阳琥珀、暮光紫、樱花粉，整套配色即时生效并自动记住
- **桌面宠物**：页面悬浮可拖动宠物，随连接/任务/未读状态做表情和动作变化；点它弹出状态气泡和快捷操作（Go 额度、刷新、换宠物），未读时显示数量角标；设置里提供 8 种形象（小 I 机器人、哆啦爱梦、恶霸犬、奶油猫、柴犬、小恐龙、星灵、企鹅）可自由切换，也可一键隐藏；哆啦爱梦与恶霸犬采用 V2 手办风设计——哆啦爱梦任务处理中会启动竹蜻蜓离地飞行，恶霸犬会鼓胸肌、甩尾巴、晃链条并喷气，离线时两只都会安静打盹
- **OpenCode Go 额度**：首页顶栏仪表盘按钮或设置页「查看额度」打开额度窗口，显示滚动（约 5 小时）/ 每周 / 每月使用百分比、状态提示、重置时间倒计时，并支持手动刷新
- **任务取消**：手机提交指令后，处理中提示栏右侧出现「取消任务」按钮，点击立即中断当前 OpenCode 会话执行；电脑上启动的任务在手机打开该会话时同样可以取消
- **Markdown 表格优化**：支持 GFM 管道表格、左/中/右对齐、行内代码/加粗/链接、横向滑动、斑马纹、主题配色表头和单元格换行，宽表格不撑破气泡
- **iPhone PWA**：添加到主屏幕后像原生 App 一样全屏运行，支持浅色/深色模式
- **多电脑管理**：一个 App 内添加、切换、改名、删除多台电脑的 OpenCode
- **图片 / 文件上传**：输入框右侧回形针可选择相册图片、拍照或任意文件（最多 6 个，单文件约 15MB）；图片自动压缩后与文字一起发送，发送前可预览和移除
- **手机切换模型**：会话页顶部显示当前语言模型，点击可搜索并切换模型，切换结果立即作用于当前会话
- **新建会话选目录和模型**：新建会话时可浏览电脑目录（盘符、上一级、常见快捷入口、手动输入路径）并选择模型；按电脑记住上次选择和目录
- **快速加载**
  - 默认只显示 **最近 10 个**会话，可切换“全部项目”
  - 每个会话默认只加载 **最近 3 轮**对话，可点击“查看全部对话”
  - 响应 gzip 压缩、消息精简、Service Worker 预缓存页面壳、本地缓存
- **Web Push 通知**
  - 任务完成、失败、权限请求、提问/表单等事件触发通知
  - 点击通知自动切换到目标电脑并打开对应会话
  - 多电脑时自动同步 VAPID 密钥与手机订阅；App 启动/回到前台/打开设置时自动补齐订阅
  - 设置页「重新同步」可手动把通知订阅同步到全部电脑，「发送测试」会逐台测试所有已添加电脑
- **未读高亮**：任务反馈未查看时，会话卡片以橙色高亮并显示“任务完成 · 待查看”等标签
- **手势操作**：会话卡片**从右往左滑**可删除任务（二次确认）
- **自由命名**：每台电脑可自定义显示名称
- **任务/会话管理**：查看消息（Markdown 渲染）、发送指令、新建会话、删除会话
- **跨域支持**：Agent 内置 CORS、VAPID 导入导出，支持 App 访问其他电脑的 Funnel 地址
- **安全**：所有 `/api/*` 需要每台电脑独立的 Bearer Token；VAPID 私钥保存在本地 `config.json`

---

## 架构

```text
iPhone 主屏幕 PWA（安装自第一台电脑的 Funnel 地址）
        │  Bearer Token + HTTPS
        ▼
Tailscale Funnel (https://<host>.<tailnet>.ts.net)
        │
        ▼
Windows 电脑上的 Agent (Node.js, 默认 127.0.0.1:4310)
  ├─ 提供 PWA 静态页面
  ├─ 代理 OpenCode HTTP API（会话裁剪、消息精简、gzip）
  ├─ 订阅 OpenCode /api/event，记录未读状态
  ├─ 发送 Web Push（web-push / VAPID）
  └─ 连接本机 OpenCode 桌面服务（service.json）或独立 `opencode serve`
```

多电脑模式：每台电脑各自运行 Agent + 自己的 Tailscale Funnel；在手机 App 的“切换 / 添加”里粘贴另一台电脑的配对链接即可。手机只安装一次 PWA。

---

## 环境要求

| 项目 | 要求 |
|---|---|
| 操作系统 | Windows 10 / 11 x64 |
| Node.js | 20 或更高（实测 Node 24） |
| OpenCode | 已安装并可运行；桌面服务模式（`opencode serve --service`）或独立 `opencode serve` |
| Tailscale | 已安装并登录；tailnet 已启用 **Funnel**（在 Tailscale 管理后台启用一次即可） |
| iPhone | iOS 16.4+（Web Push 要求添加到主屏幕后从图标打开） |
| 网络 | Tailscale Funnel 从手机可访问；中国大陆网络请自行实测连通性 |

---

## 快速部署（第一台电脑）

### 1. 获取代码

```powershell
git clone https://github.com/sichen1107/ICODE.git "$HOME\ICODE"
cd "$HOME\ICODE"
npm install
```

也可以直接下载仓库源码或 Release 便携包解压到任意目录。

### 2. 确认 OpenCode 服务

确保 OpenCode 正在运行。常见方式：

- 启动 OpenCode 桌面 App（或执行 `opencode serve --service`）
- 独立模式：`opencode serve --port 4096 --password <密码>`，并在 `config.json` 中使用 `"upstreamMode": "standalone"` 与 `standaloneUrl` / `standalonePassword`

`setup.js` 会自动尝试通过 `opencode debug paths` 和常见路径寻找 `service.json`。

### 3. 初始化配置

```powershell
node setup.js
```

会生成 `config.json`（含随机 Token 和 VAPID 密钥）。可按需编辑：

```jsonc
{
  "port": 4310,                 // 本地监听端口
  "token": "<随机>",             // 配对/接口鉴权 Token（勿泄露）
  "upstreamMode": "service",     // service 或 standalone
  "serviceJson": "C:\\Users\\你\\.local\\state\\opencode\\service.json",
  "standaloneUrl": "http://127.0.0.1:4096",
  "standalonePassword": "",
  "vapid": { "publicKey": "...", "privateKey": "...", "subject": "mailto:you@example.com" },
  "sessionLimit": 10,           // 默认“最近 10 个”会话
  "allSessionLimit": 200,       // “全部项目”数量上限
  "turnLimit": 3,               // 默认“最近 3 轮”对话
  "messageFetchLimit": 200,
  "defaultDirectory": "D:\\opencode", // 手机新建会话的默认目录
  "appName": "ICODE",
  "deviceName": "我的电脑"        // 可在 App 内自由改名
}
```

> `config.json` 包含 Token 和 VAPID 私钥，已被 `.gitignore` 忽略，**不要提交到 Git 或分享给别人**。

### 4. 启动 Agent + Funnel

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1 -ShowQR
```

`start.ps1` 会：
1. 启动 `node agent.js`（后台，日志写入 `logs/`）
2. 检查并配置 `tailscale funnel --bg --yes 4310`
3. 生成配对链接和二维码到 `pairing/`

首次启用 Funnel 时，如 Tailscale 提示需要网页授权，打开提示的链接启用一次再重新运行脚本即可。

手动方式等价：

```powershell
node agent.js
# 另开窗口
tailscale funnel --bg --yes 4310
node pair.js https://<你的电脑名>.<你的tailnet>.ts.net
```

### 5. iPhone 安装 PWA

1. Safari 打开脚本输出的配对链接：
   `https://<电脑名>.<tailnet>.ts.net/pair/<token>`
2. 点击分享 → **添加到主屏幕**
3. 从主屏幕的 **ICODE** 图标打开
4. 点右上角 `⋯` → 设置 → **开启通知** → 允许通知
5. 进入任意会话 → 设置 → **发送测试**，锁屏后点击通知验证可直接回到该会话

> 注意：iOS 必须在主屏幕 PWA 中才能接收 Web Push；Safari 标签页里按钮会被禁用。
> 如果换了新版本后旧图标仍显示旧缓存，把 App 上滑彻底关闭再打开（必要时重开两次），或删除图标后重新从配对链接添加。

---

## 连接第二台电脑（多电脑模式）

1. 在第二台电脑上同样部署一份 ICODE（确保安装了 Node.js、OpenCode、Tailscale 并登录**同一个 tailnet**）。
2. 第二台电脑执行 `node setup.js`（会生成**新的 Token / VAPID** 和独立 `config.json`）→ `start.ps1`。
3. 复制第二台电脑打印的配对链接：
   `https://<第二台电脑名>.<tailnet>.ts.net/pair/<token>`
4. 在 iPhone 的 ICODE 里点顶部当前电脑 → **切换 / 添加** → 在“添加电脑”粘贴配对链接 → **添加并连接**。
5. 添加后 App 自动切换到新电脑；如果手机已经开启通知，会自动同步 VAPID 密钥和推送订阅到新电脑。

- “我的电脑”列表中每台电脑都支持 **改名**（本地保存并同步到电脑 Agent 的 `deviceName`）和删除（主电脑不可删除）。
- 每台电脑各自有独立的最近 10 个会话/3 轮对话限制、缓存和未读状态。
- 通知点击会带上 `deviceId`，自动切换到对应电脑再打开会话。

---

## 使用说明

- **会话列表**：默认显示最近 10 个；顶部切换“全部项目”
- **搜索**：在列表顶部搜索当前范围（最近 10 个 / 全部项目）的标题或目录
- **删除任务**：在会话卡片上**从右往左滑**，点击右侧红色“删除”，确认后从对应电脑 OpenCode 删除
- **查看全部对话**：进入会话默认最近 3 轮，顶部“查看全部对话”按需加载全部历史（最多约 2000 条）
- **未读提示**：任务完成/失败/权限/提问等反馈会保存未读状态；列表中橙色高亮并显示标签；点开查看后自动清除
- **新建任务**：右下角 `+` 新建会话（位置为对应电脑配置的 `defaultDirectory`）
- **通知**：设置中可开启/关闭；多电脑下开启时会同步到所有已添加的电脑

---

## 开发与构建

前端源码在 `src/`，使用 esbuild 打包压缩并生成带 hash 的资源：

```powershell
npm run build
```

构建输出：
- `public/index.html`
- `public/sw.js`（预缓存页面壳与图标）
- `public/assets/app.<hash>.js`
- `public/assets/app.<hash>.css`

图标由 `scripts/make_icons.py` 生成（需要 Python + Pillow，仓库已包含构建好的 PNG，可直接使用）。

目录结构：

```text
.
├── agent.js                 # 电脑端 Agent：代理、裁剪、鉴权、事件监听、Web Push
├── setup.js                 # 生成 config.json（Token / VAPID / serviceJson 探测）
├── pair.js                  # 生成配对链接与二维码 PNG/SVG
├── start.ps1                # 一键启动 Agent + Tailscale Funnel + 配对信息
├── public/                  # 构建后的 PWA 静态文件
├── src/                     # 前端源码（app.js / markdown.js / style.css / sw.js / index.html）
├── scripts/
│   ├── build.mjs            # esbuild 构建脚本
│   └── make_icons.py        # ICODE 图标生成脚本
└── package.json
```

---

## 安全注意事项

- `config.json` 包含接口 Token 与 VAPID 私钥，请勿提交、截图或发送给他人。
- 配对链接 `/pair/<token>` 本身含 Token，等同于登录凭证，不要公开发布。
- Agent 只监听 `127.0.0.1`，公网入口经 Tailscale Funnel 的 HTTPS；接口仍强制 Bearer Token 校验。
- 多电脑添加时，VAPID 私钥会在 Tailscale 加密 HTTPS 通道内同步到已添加且持有各自 Token 的电脑；请只添加自己信任的电脑。
- 删除会话不可恢复；未读状态、缓存、二维码均保存在本机。

---

## 常见问题

| 问题 | 处理 |
|---|---|
| `service.json not found` | 确认 OpenCode 桌面服务或 `opencode serve --service` 正在运行；在 `config.json` 的 `serviceJson` 填 `opencode debug paths` 中 `state` 目录下的 `opencode/service.json` 完整路径；或切到 `standalone` 模式 |
| Funnel 无法启用 | 在 Tailscale 管理后台启用 Funnel；`tailscale funnel status` 确认已映射到 `127.0.0.1:4310`；检查 tailnet ACL/HTTPS 证书 |
| iPhone 开启通知按钮不可用 | 确认 iOS 16.4+；必须“添加到主屏幕”并从主屏幕图标打开；Safari 标签页不支持推送 |
| 点击通知不进入会话 | 确认通知中 `url` 包含 `#/device/<deviceId>/session/<sessionId>`；在多电脑场景下对应电脑需在线且 App 已添加该设备 |
| 页面仍是旧版本 | iOS PWA 有缓存：彻底关闭重开两次；仍不行则删除主屏幕图标，用 `/pair/<token>` 重新添加到主屏幕 |
| 别人扫码后提示 Token | 别人需要打开他自己的电脑的 `/pair/<token>` 链接并添加到主屏幕；不要分享你的配对链接 |
| 打开很慢 | 默认仅加载最近 10 个会话、最近 3 轮对话；确认走了 gzip 与 Service Worker 缓存；检查 Tailscale DERP 延迟 |
| 多电脑切换后没数据 | 对方电脑 Agent 需更新到当前版本（含 CORS 与 `/api/ping` 返回 `deviceId/deviceName`）；确认链接为对方电脑的 `/pair/<token>` 且 Funnel 在线 |

---

## License

MIT © 2026 sichen1107
