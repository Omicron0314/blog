---
title: 'CLIProxyAPI 实战：在 Pi 编程智能体中跑通 Antigravity 反代 Gemini'
date: 2026-09-21
summary: '记录在本地 Pi Coding Agent 中接入 CLIProxyAPI 反代 Google Antigravity Gemini 的全过程：OAuth 流程、插件对接，以及思考强度锁死与上下文缩水的深度排坑实录。'
category: tech
tags: ['CLIProxyAPI', 'Gemini', 'Pi', 'Antigravity', '运维', 'LLM']
draft: false
---

近期想要在本地的编程智能体终端 **Pi**（Pi Coding Agent）里用上 Google Antigravity 体系的反代 Gemini 模型。经过部署调优，整套链路现已非常稳定地运转。

但在接入过程中，踩了几个较隐蔽的坑（包括模型元数据丢失导致上下文严重缩水、思考强度锁死在 high 无法调节等）。特此记录完整的部署流程与技术排坑实录，供有类似需求的朋友参考。

---

## 目录
1. [架构选型与 CLIProxyAPI 部署](#1-架构选型与-cliproxyapi-部署)
2. [Antigravity OAuth 认证与凭证热重载](#2-antigravity-oauth-认证与凭证热重载)
3. [接入 Pi Agent：插件安装与凭证机制](#3-接入-pi-agent插件安装与凭证机制)
4. [深度排坑一：为什么思考强度被固定死在 high？](#4-深度排坑一为什么思考强度被固定死在-high)
5. [深度排坑二：为什么 3.8 Flash 上下文只有 128k？](#5-深度排坑二为什么-38-flash-上下文只有-128k)
6. [配套插件：安装 pi-cliproxyapi-quota](#6-配套插件安装-pi-cliproxyapi-quota)
7. [最终配置总结与体验](#7-最终配置总结与体验)

---

## 1. 架构选型与 CLIProxyAPI 部署

要把 Antigravity 体系的 Gemini 能力转为标准的 OpenAI / Claude / Gemini 兼容接口，[CLIProxyAPI](https://github.com/router-for-me/CLIProxyAPI) 是目前极具优势的选择。它采用 Go 编写，单二进制分发（约 67MB），开箱支持 Antigravity、Claude Code、Codex 等协议，内存开销低且支持凭证热重载。

### 部署流程

直接采用官方 GitHub Release v7.3.9 二进制落地到本地目录 `~/Documents/Programme/CLIProxyAPI/`，并校验 sha256 签名。

随后编写一份极简的 `config.yaml`：

```yaml
host: "127.0.0.1"
port: 8317

# OAuth 凭证存放目录（兼容社区工具标准路径）
auth-dir: "~/.cli-proxy-api"

# 客户端调用 API 鉴权密钥
api-keys:
  - "sk-iTgRGBtgUtIw6CVwjSKU_qEanMgv8BxH"

remote-management:
  allow-remote: false
  secret-key: "yU8K426wsA2zXhtfmHqEhlm7CPUBe01f"

debug: false
```

> **安全机制小细节**：
> CLIProxyAPI 在首次启动读取配置时，会自动将配置文件里的明文 `secret-key` 替换为 **bcrypt 哈希值**（即文件里会变成 `$2a$10$...`）。原明文需要由管理员自行保存好，后续进入 Web 管理面板 (`/management.html`) 仍需输入原始明文密钥。

将其作为 systemd 用户守护进程持久化：
```ini
# ~/.config/systemd/user/cliproxyapi.service
[Unit]
Description=CLIProxyAPI (Antigravity -> OpenAI API)
After=network-online.target

[Service]
Type=simple
WorkingDirectory=%h/Documents/Programme/CLIProxyAPI
ExecStart=%h/Documents/Programme/CLIProxyAPI/cli-proxy-api -config %h/Documents/Programme/CLIProxyAPI/config.yaml
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=default.target
```

启动并验证服务正常运行在 `127.0.0.1:8317`。

---

## 2. Antigravity OAuth 认证与凭证热重载

服务启动后，本地只有代理骨架，尚未绑定 Google 账号。我们需要走一次 Antigravity 模式的 OAuth 认证流程。

运行登录命令：
```bash
cd ~/Documents/Programme/CLIProxyAPI
./cli-proxy-api -config ./config.yaml -antigravity-login -no-browser
```

命令行会临时启动本地端口 `51121` 监听回调，并打印出带参数的 Google 授权 URL。

> **提示**：如果主机检测到公网出口 IP，日志里可能会提示需要 SSH 隧道。如果是本机桌面环境，直接在浏览器中打开链接完成 Google 账号登录授权即可。

授权完成后：
1. 凭证会自动落盘到 `~/.cli-proxy-api/antigravity-xxx@gmail.com.json`。
2. CLIProxyAPI 内置的 **File Watcher** 机制会瞬间感知到新凭证生成，日志输出：
   `[info] auth file changed (CREATE): antigravity-xxx.json, processing incrementally`
   **整个过程无需重启服务，模型列表全量热加载就绪！**

> 📷 **[插图位置 1：CLIProxyAPI 管理控制台 Web UI 界面截图，展示授权后的 Google 账号与热加载的模型列表]**

---

## 3. 接入 Pi Agent：插件安装与凭证机制

反代服务已经就绪，接下来是将它作为模型提供方接入终端编码智能体 **Pi**。

在 Pi 中推荐使用社区成熟的 `pi-cliproxyapi-provider` 扩展，它能自动对接 `/v1/models` 抓取模型列表，并结合 models.dev 自动丰富上下文、价格与工具调用特性：

```bash
pi install npm:pi-cliproxyapi-provider
```

### 关键鉴权机制解析

在配置插件时，大家通常以为要在插件的 `config.json` 里写 `apiKey`。深入阅读插件源码 `src/auth.ts` 后可以发现其读取优先级：

```typescript
export async function getDiscoveryApiKey(providerName: string): Promise<string | undefined> {
  try {
    const credential = await readStoredCredential(providerName);
    if (credential?.type === "api_key") return credential.key;
    return env.CLIPROXYAPI_API_KEY;
  } catch {
    return env.CLIPROXYAPI_API_KEY;
  }
}
```

插件优先通过 Pi 核心的 `readStoredCredential("cpa")` 获取。因此，最规范的做法是将 API Key 写入 Pi 的全局凭证库 `~/.pi/agent/auth.json`：

```json
{
  "cpa": {
    "type": "api_key",
    "key": "sk-iTgRGBtgUtIw6CVwjSKU_qEanMgv8BxH"
  }
}
```

并在 `~/.pi/agent/pi-cliproxyapi-provider/config.json` 里声明全局服务连接：
```json
{
  "providerName": "cpa",
  "baseUrl": "http://127.0.0.1:8317/v1",
  "authRequired": true,
  "authHeader": true,
  "modelsDevEnabled": true,
  "metadataFallbackProvider": "openrouter"
}
```

单次调用测试：
```bash
pi --provider cpa --model gemini-3-flash -p '只回复两个字:通了'
# 输出: 通了
```
反代链路顺利闭环！

---

## 4. 深度排坑一：为什么思考强度被固定死在 high？

当在交互界面使用 `gemini-3.8-flash-high` 时，很快遇到了第一个怪异现象：**为什么在 Pi 里无法手动调节思考档位（Thinking Intensity），永远被固定死在 high？甚至想关闭思考都关不掉？**

为了彻底查清是谁在捣鬼，我们展开了深度测试与抓包。

### 疑问 1：是 CLIProxyAPI 不支持调节思考吗？

不是！反代服务完全支持 OpenAI 协议的 `reasoning_effort` 字段。我们用 curl 对真实反代端点做了单变量控制测试：

| 参数 | 代理响应结果 |
|---|---|
| `reasoning_effort: "low"` | 成功，消耗 `reasoning_tokens: 96` |
| `reasoning_effort: "high"` | 成功，消耗 `reasoning_tokens: 386` |
| `reasoning_effort: "off"` | **返回 HTTP 400 报错**：`level "off" not supported, valid levels: low, medium, high` |
| `reasoning_effort: "none"` | 虽未报错，但返回的 `reasoning_tokens: 89`（上游依然在强制思考） |

> **结论**：
> 1. 上游 Google Antigravity 针对这批 Gemini 预览模型根本**不提供完全关闭思考（off）的能力**，最低就是 low。
> 2. CLIProxyAPI 的接口严格限制仅支持 `low`、`medium`、`high` 三个思考档位。

### 疑问 2：为什么 Pi 客户端界面不给切换控件？

既然代理支持 low/medium/high，为什么在 Pi 里选这个模型时无法用快捷键或 `--thinking` 调节？

阅读 `pi-cliproxyapi-provider` 源码 `src/model-capabilities.ts` 发现了破案线索：
```typescript
const MODEL_CAPABILITY_RULES = [
  {
    matches: (context) => includesModelFamily(context, "gpt-5.6"),
    overrides: {
      reasoning: true,
      thinkingLevelMap: GPT_5_6_THINKING_LEVEL_MAP,
    },
  },
];
```
插件本身**只给 gpt-5.6 预设了思考级别映射表（thinkingLevelMap）**，对 Gemini 根本没有映射；更要命的是，`gemini-3.8-flash-high` 这种带 `-high` 尾缀的 ID，在公共元数据源 models.dev 里**根本匹配不到模型**，于是插件直接把该模型标记成了 `reasoning: false`！

Pi 发现模型连 `reasoning` 都不是，自然直接把调节思考的控件隐藏了，只能任凭模型名称写死的 `-high` 生效。

### 解决方案：Pi models.json 深度覆盖

Pi 原生支持在 `~/.pi/agent/models.json` 中使用 `modelOverrides` 对插件注册的模型进行叠加覆盖。我们直接为 `cpa` 注入正确的思考映射表：

```json
"cpa": {
  "modelOverrides": {
    "gemini-3.8-flash-high": {
      "reasoning": true,
      "compat": {
        "supportsReasoningEffort": true,
        "supportsStrictMode": false
      },
      "thinkingLevelMap": {
        "off": null,
        "minimal": null,
        "low": "low",
        "medium": "medium",
        "high": "high",
        "xhigh": null,
        "max": null
      }
    }
  }
}
```
*注：由于代理明确不支持 off/minimal/max，我们将它们映射为 `null` 隐藏，只保留可用的三档。*

为了验证 Pi 是否真的把参数发出去了，我们在本地起了一个 Echo 桩服务抓包：
```
model=gemini-3.8-flash-high | reasoning_effort='low'  | present=True
model=gemini-3.8-flash-high | reasoning_effort='high' | present=True
```
抓包证实：**Pi 已经可以完美通过 `--thinking low/medium/high` 切换请求的思考强度！**

---

## 5. 深度排坑二：为什么 3.8 Flash 上下文只有 128k？

在 `pi --list-models cpa` 中查看时，发现本应拥有 100 万上下文窗口的 Gemini 3.8 Flash，赫然显示着：
```
cpa   gemini-3.8-flash-high   128K   16.4K   no   no
```
不仅没有思考能力，上下文还缩水到了 128K，最大输出只剩 16.4K。这正常吗？

### 答案：完全不正常，这是匹配失败的默认兜底值

查阅插件 `src/provider.ts`：
```typescript
export const PI_MODEL_DEFAULTS = {
  reasoning: false,
  input: ["text"] as InputModality[],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  contextWindow: 128000, // 👈 罪魁祸首
  maxTokens: 16384,      // 👈 罪魁祸首
};
```

原来，插件在从 models.dev 匹配元数据时：
- 标准命名的 `gemini-3.1-flash-lite` 能够命中 `google/gemini-3.1-flash-lite`，成功拿到 1.0M 上下文与 65.5K 输出限制。
- 带思考档位尾缀的 `gemini-3.8-flash-high`、`gemini-3.7-flash-high`、`gemini-3.1-pro-low` 则因尾缀差异全部**未命中**，无情跌入 128K / 16.4K 的保底配置。

### 修复方式

在 `~/.pi/agent/models.json` 的 `modelOverrides` 中，将真实窗口参数一次性补齐：

```json
{
  "contextWindow": 1048576,
  "maxTokens": 65536,
  "input": ["text", "image"]
}
```

刷新后再次执行 `pi --list-models cpa`：
```
provider  model                     context  max-out  thinking  images
cpa       gemini-3.8-flash-high     1.0M     65.5K    yes       yes
cpa       gemini-3.7-flash-high     1.0M     65.5K    yes       yes
cpa       gemini-3.6-flash-high     1.0M     65.5K    yes       yes
cpa       gemini-3.1-pro-low        1.0M     65.5K    yes       yes
cpa       gemini-3-flash            1.0M     65.5K    yes       yes
cpa       gemini-pro-agent          1.0M     65.5K    yes       yes
```
全系列 100 万大上下文与视觉能力全数恢复！

> 📷 **[插图位置 2：终端执行 pi --list-models cpa 后的完整模型列表展示截图，突出显示 1.0M 与 thinking: yes]**

---

## 6. 配套插件：安装 pi-cliproxyapi-quota

为了在 Pi 编码过程中随时掌握 Google 账号的配额消耗，安装了配套的额度查询插件：

```bash
pi install npm:pi-cliproxyapi-quota
```

该插件在执行 `/quota` 时会访问 CLIProxyAPI 的管理接口 `POST /v0/management/api-call`。我们在第 1 节生成的配置中已经为它提供了 `cliproxyapi-quota.json`。

在 Pi 会话中：
- 随时输入 `/quota` 即可弹出当前账号的配额使用百分比与重置倒计时。
- 即使在模型流式生成代码的中途，按下快捷键 `Ctrl+Shift+Q` 也能实时查看。

> 📷 **[插图位置 3：在 Pi 终端交互界面中调用 /quota 弹出的配额监控窗口截图]**

---

## 7. 最终配置总结与体验

整套链路搭建并调优完毕后，整体工作流表现得极为顺滑：

1. **底层稳定**：CLIProxyAPI 本地低占用守护运行，自动维护 Google OAuth Refresh Token，多模型自动调度。
2. **连接优雅**：Pi 通过专用 Provider 扩展无缝加载模型列表，结合本地 `models.json` 精准修正了思考力与 100 万 token 上下文。
3. **随心掌控**：在日常编码中输入 `pi --provider cpa --model gemini-3.8-flash-high --thinking low` 即可在低思考延迟与高推理质量间随心切换，再也不必受制于写死的参数。

遇到工具链表现不符合预期时，深入源码与网络抓包，层层剥离表象，最终让整个系统完全按照自己的意志严丝合缝地运转，这大概就是折腾开源工具最大的乐趣。
