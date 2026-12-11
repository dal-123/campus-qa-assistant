# 校园小智 · 面向大一新生的校园事务智能问答助手

一个零依赖、可离线运行的校园事务智能问答网站。帮助大一新生快速查询选课、宿舍、食堂、图书馆、奖助学金、请假、校园卡等事务的办理方法。

> 本项目为《人工智能导论》课程设计作品。开发全过程借助 AI 工具辅助完成，详见 [`docs/dev-log.md`](docs/dev-log.md) 与 [`docs/prompts.md`](docs/prompts.md)。
>
> **GitHub 仓库**：<https://github.com/dal-123/campus-qa-assistant>

## 功能特性

- **本地知识库问答**：内置 16 条校园事务 FAQ，无需联网、无需 API Key，双击 `index.html` 即可使用。
- **大模型 API 问答**：可切换至兼容 OpenAI 格式的模型服务（如 DeepSeek），按系统提示词 + 知识库上下文生成回答。
- **分类导航与热门问题**：按 6 大类浏览，快捷提问。
- **相关推荐**：回答后推荐同类问题，引导多轮对话。
- **反馈记录**：「有帮助 / 没帮助」投票与复制功能写入浏览器 localStorage，供测试评估统计。

## 运行环境

- 任意现代浏览器（Chrome / Edge / Firefox / Safari）。
- 纯静态文件，无需 Node.js、无需后端、无需安装依赖。
- API 模式需要可用的大模型服务账号（可选）。

## 安装与使用

### 方式一：直接打开（本地知识库模式，零配置）
1. 下载/克隆本仓库到本地。
2. 双击 `index.html` 用浏览器打开。
3. 在输入框提问，例如"选课什么时候开始？"或点击左侧热门问题。

### 方式二：本地服务器（推荐，体验一致）
```bash
cd campus-qa-assistant
python3 -m http.server 8765
# 浏览器访问 http://localhost:8765
```

### 方式三：启用大模型 API 模式
1. 点击页面右上角 ⚙️ 设置。
2. 填写 API 地址（如 `https://api.deepseek.com/v1/chat/completions`）、API Key、模型名称（如 `deepseek-chat`）。
3. 选择是否"附带校园知识库内容作为回答依据"。
4. 点击顶部「大模型 API」切换模式即可提问。密钥仅存于本地浏览器。

## 目录结构

```
campus-qa-assistant/
├── index.html          页面结构
├── styles.css          界面样式
├── app.js              核心逻辑：知识库、检索匹配、API 调用、反馈记录
├── README.md           本说明
└── docs/
    ├── prompts.md      关键提示词记录（含系统提示词 v1）
    └── dev-log.md      AI 辅助开发过程记录（报告第 5 章素材）
```

## 关键提示词

系统提示词 v1 位于 `app.js` 的 `SYSTEM_PROMPT`，完整版本与迭代说明见 [`docs/prompts.md`](docs/prompts.md)。

## AI 工具使用声明

本系统在需求分析、提示词设计、知识库整理、代码生成与调试环节使用 **WorkBuddy** 辅助完成；选题决策、人工判断与修改、测试结果分析由本人完成。关键提示词与过程记录见 `docs/` 目录。

## 免责声明

知识库内容为课程演示用的示例数据，具体校规校纪、时间、金额请以所在学校当年官方通知为准。
