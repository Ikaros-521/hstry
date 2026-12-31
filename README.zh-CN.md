# hstry

[English](README.md) | 简体中文

把你的 AI 聊天历史收进一个可全文检索的 SQLite 数据库。支持导入编码智能体（Claude Code、Codex、Pi、Cursor、Aider 等）和网页应用（ChatGPT、Claude、Gemini、Perplexity）的会话，提供全文搜索、导出以及跨智能体的会话恢复。

## 安装

```bash
# Homebrew（macOS 和 Linux）
brew tap byteowlz/tap
brew install hstry

# Arch Linux
yay -S hstry

# Cargo
cargo install --path crates/hstry-cli

# 可选二进制
cargo install --path .        # 所有二进制（CLI、TUI、MCP、API）
cargo install --path crates/hstry-tui
```

Linux（x86_64/ARM64）与 macOS（Intel/Apple Silicon）的预编译二进制见 [Releases](https://github.com/byteowlz/hstry/releases) 页面。

## 快速上手

```bash
hstry quickstart                      # 扫描已知路径，添加来源，同步

hstry source add ~/.codex/sessions    # 添加来源（自动检测适配器）
hstry sync --parallel 2               # 从所有来源导入
hstry import ~/Downloads/chatgpt-export  # 一次性导入

hstry search "how to parse JSON"      # 全文搜索
hstry list --limit 10                 # 最近会话
hstry show <conversation-id>

hstry resume --search "JSON parser" --agent pi   # 在任意智能体中重新打开会话
```

## 命令

| 命令 | 说明 |
|---------|-------------|
| `quickstart` | 扫描已知路径，添加来源并同步 |
| `sync` | 并行从所有已配置来源导入 |
| `import <path>` | 一次性导入，自动检测适配器 |
| `scan` | 检测本机上的聊天历史来源 |
| `search <query>` | 跨消息全文搜索 |
| `find <description>` | 决策模型会话回忆（“我做 X 的那个会话”） |
| `index` | 构建或刷新搜索索引 |
| `list` | 按过滤条件列出会话 |
| `show <id>` / `read` / `peek` | 展示会话（有界分页） |
| `remove <id>` | 删除会话及相关数据 |
| `export` | 导出为 markdown/json 或某种适配器格式 |
| `resume` | 在编码智能体中恢复某个会话 |
| `dedup` | 会话去重 |
| `reseed` / `verify` | 从零重建来源 / 比对数据库与磁盘 |
| `source add/list/remove` | 管理导入来源 |
| `adapters list/add/repo/update` | 管理适配器与适配器仓库 |
| `remote add/test/fetch/sync` | 通过 SSH 同步并搜索远程主机 |
| `web install/login/sync/status` | 基于 Playwright 的网页自动化 |
| `service enable/start/status` | 后台同步服务 + 本地搜索 API |
| `api enable/start/status` | 管理 hstry-api HTTP 摄取服务 |
| `config show/path/edit` | 配置管理 |
| `stats` | 数据库统计 |
| `skill install/status/update` | 安装内置的智能体检索技能 |
| `mmry extract` | 将记忆导出到 mmry |

适配器安装的版本与 hstry 二进制绑定。升级后请运行 `hstry adapters update`；适配器清单不匹配时同步会拒绝执行。

## 浏览器扩展

`extension/` 包含 **hstry sync**，一个 Chrome MV3 扩展，可将 ChatGPT、Claude、Gemini 和 Perplexity 的会话后台同步到本地数据库。它会将新会话 POST 到运行中的 `hstry-api` 实例（`http://127.0.0.1:41770/ingest`，需令牌认证）。

```bash
hstry api enable   # 在配置的 [api] 段设置端口/令牌，然后：
hstry api start    # 将 hstry-api 作为后台进程运行（受管理，非 launchd）
# 或直接运行：
hstry-api --port 41770   # 可选 --token <secret>
```

在 `chrome://extensions` 打开开发者模式后加载（“加载已解压的扩展程序”，选择 `extension/`）。提供商开关、端口和令牌在扩展的选项页配置。`hstry web` 的 Playwright 命令是它的无头替代方案。

## 搜索

查询类型自动检测：自然语言查询使用 porter 词干化，代码查询保留下划线、点和路径分隔符。可用 `--mode natural|code` 强制指定。

常用参数：`--scope local|remote|all`、`--remote <name>`、`--source`、`--workspace`、`--role`、`--no-tools`、`--dedup`、`--json`。

## 找回记忆中的会话

搜索匹配的是词语。`find` 接收一段你记忆中的描述，用同一套词法机制提出候选会话，再让决策模型逐个评分。结果带校准后的匹配概率、评分细则强度以及模型选出的证据片段。

```bash
hstry find "当时我们查明白 Cortex 为什么会在 plist 加载时把 Ghostty 搞挂的那个会话"
hstry find "..." --min-probability 0.5 --candidates 20 --json
hstry find "..." --no-decide            # 词法基线
```

决策服务走 TypeSafe System One 协议（`POST /v1/systemone`），因此托管 Jev 与本地 dcsnmkr 引擎（`vllm-sr/d3-lite`、EG2）都只是配置而非代码。未配置模型或模型不可达时，`find` 保持词法排序并明确说明。参见 [docs/decision-recall.md](docs/decision-recall.md)。

```toml
[decision]
enabled = true
endpoint = "http://127.0.0.1:8010"
model = ""                              # 从 GET /v1/models 自动发现
token = "env:HSTRY_DECISION_TOKEN"
min_probability = 0.2
```

## 会话恢复

`resume` 可在任意受支持的智能体中重新打开过去的会话，必要时转换格式（Codex 会话可以在 Claude Code 中恢复，反之亦然）。

```bash
hstry resume <conversation-id>
hstry resume --search "async runtime refactor" --agent claude-code
hstry resume --after "2 days ago" --workspace myproject
hstry resume --limit 10                # 浏览并交互式选择
hstry resume --search "the session where ..." --decide   # 决策模型排序的候选
```

时间过滤接受 ISO 日期、相对日期（`yesterday`、`last week`）和时长（`3 weeks ago`）。默认值来自配置：

```toml
[resume]
default_agent = "pi"

[resume.agents.pi]
format = "pi"
command = "pi --session {session_path}"
session_dir = "~/.pi/agent/sessions"
```

占位符：`{session_path}`、`{session_id}`、`{workspace}`。

## 远程同步

通过 SSH 同步并搜索其他机器的数据库。远程机器需安装 `hstry`。

```bash
hstry remote add laptop user@laptop
hstry remote test laptop
hstry remote fetch --remote laptop
hstry search "auth error" --scope remote --remote laptop
hstry remote sync --remote laptop --direction pull
```

设备命名空间与并发指引见 [docs/remote-sync.md](docs/remote-sync.md)。

## 服务与 API

`hstry service` 运行一个守护进程，保持搜索索引常驻并提供仅本地的 gRPC 搜索端点；CLI 在其运行时会优先使用它。`hstry-api` 提供本地 HTTP API（默认 `127.0.0.1:41770`），供外部集成（包括浏览器扩展）使用。

环境变量覆盖：`HSTRY_NO_SERVICE=1`、`HSTRY_API_URL`、`HSTRY_NO_API=1`。

## 支持的来源

### 本地智能体

| 适配器 | 默认路径 |
|---------|--------------|
| `claude-code` | `~/.claude/projects` |
| `codex` | `~/.codex/sessions` |
| `cursor` | Cursor `workspaceStorage`（state.vscdb） |
| `opencode` | `~/.local/share/opencode` |
| `pi` | `~/.pi/agent/sessions` |
| `gemini-cli` | `~/.gemini/tmp` |
| `workbuddy` | `~/.workbuddy/projects` |
| `aider` | 项目目录下的 `.aider.chat.history.md` |
| `goose` | `~/.local/share/goose/sessions` |
| `jan` | `~/jan/threads` |
| `lmstudio` | `~/.cache/lm-studio/conversations` |
| `openwebui` | `~/.open-webui/data` |

### 网页

- **浏览器扩展**（`extension/`）：ChatGPT、Claude、Gemini、Perplexity
- **手动导出**：`chatgpt`（设置 > 数据控制 > 导出）、`claude-web`（设置 > 导出数据）、`gemini`（Google Takeout）

## 适配器

适配器是实现 `detect(path)` 和 `parse(path, options)` 的 TypeScript 模块。它们通过 Bun/Deno/Node 运行，从 `adapter_paths` 加载。适配器仓库（git、压缩包、本地目录）可通过 `hstry adapters repo` 管理。

```bash
hstry adapters repo add-git community https://example.com/adapters.git
hstry adapters update
```

## 配置

XDG 路径：配置位于 `~/.config/hstry/`，数据位于 `~/.local/share/hstry/`，状态位于 `~/.local/state/hstry/`（可通过 `XDG_*` 覆盖）。默认配置文件为 `~/.config/hstry/config.toml`：

```toml
database = "~/.local/share/hstry/hstry.db"
adapter_paths = ["~/.config/hstry/adapters"]
js_runtime = "auto"  # bun、deno 或 node

[[adapters]]
name = "codex"
enabled = true

[service]
enabled = false
poll_interval_secs = 30

[resume]
default_agent = "pi"
```

全部选项见 `examples/config.toml`。

## HstryDesk

`HstryDesk/` 是 **拾页（Shiye）**，面向不用终端的同事的桌面应用：双击启动，首页直接搜索、阅读归档的旧对话。同步和导入放在侧栏，自带 Node 运行时和 hstry 的解析模块，无需任何配置或安装。

- **来源**：Codex（一键同步本机会话，可开启每 5 分钟自动同步）、ChatGPT（导出 ZIP 或 JSON）、Gemini（浏览器插件 JSON、Google Takeout JSON 或粘贴问答）
- **阅读**：全文搜索并高亮匹配、收藏、Markdown/ZIP 导出和 Gemini 导入包
- **迁移**：完整备份与恢复（`.shiye`）、可更改的存储位置，以及把会话继续到 Codex、Claude Code 或 Gemini App
- **平台**：macOS（Apple Silicon 启动器）和 Windows x64

界面默认英文，在侧栏可切换简体中文，设置按设备保存。macOS 用 `HstryDesk/build.sh`、Windows 用 `HstryDesk/build-windows.py` 构建，测试命令为 `node --test HstryDesk/tests/*.test.mjs`。

## 开发

```bash
just check-all        # 格式化、lint、测试
just update-adapters  # 将适配器复制到 ~/.config/hstry/adapters
```

工作区布局：`hstry-core`（数据库、配置、模型）、`hstry-runtime`（适配器执行）、`hstry-cli`、`hstry-tui`（ratatui）、`hstry-mcp`、`hstry-api`（axum）。发布由 GitHub Actions 自动化；参见 [docs/RELEASE.md](docs/RELEASE.md) 与 [CHANGELOG.md](CHANGELOG.md)。

## 致谢

灵感来自 Jeffrey Emanuel 的 [cross-agent-session-search (cass)](https://github.com/Dicklesworthstone/coding_agent_session_search)（MIT）。

## 许可证

MIT
