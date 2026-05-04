# AI 招生咨询 Agent

## 项目目标

面向中小教培机构的 AI 招生咨询 Agent MVP。核心链路：用户 H5 咨询 → AI 回答+追问 → 推荐班型 → 留资 → 生成线索 → 后台查看 → 生成跟进话术。

## 技术栈

- **框架:** Next.js 15 (App Router) + TypeScript
- **样式:** Tailwind CSS + shadcn/ui
- **数据库:** SQLite + Prisma ORM
- **AI:** OpenAI SDK 兼容格式 (默认 DeepSeek，国内直连)
- **流式输出:** SSE (Server-Sent Events)

## 关键命令

```bash
npm run dev              # 启动开发服务器
npx prisma migrate dev   # 运行数据库迁移
npx prisma db seed       # 加载种子数据
npx prisma studio        # 打开数据库管理界面
npm run build            # 构建项目
```

## 项目结构

- `prisma/` — 数据库 schema、迁移、种子数据
- `src/app/chat/[id]/` — H5 咨询页面
- `src/app/admin/` — 管理后台 (线索、课程、FAQ、配置)
- `src/app/api/` — API 路由
- `src/lib/ai/` — AI 对话引擎 (prompts, chat, extractor, scorer, followup)
- `src/components/` — UI 组件

## 环境变量

见 `.env.local`，需要配置 `OPENAI_BASE_URL`、`OPENAI_API_KEY`、`OPENAI_MODEL`（默认 DeepSeek，兼容 OpenAI 格式）。

## 设计文档

- 产品设计: `docs/superpowers/specs/2026-05-03-ai-enrollment-agent-design.md`
- 实现计划: `docs/superpowers/plans/2026-05-03-ai-enrollment-agent-plan.md`

## 注意事项

- 当前为单机构 demo，不做多租户 SaaS
- 种子数据使用"专升本"场景
- 留资表单支持微信或手机号
- AI 使用 OpenAI 兼容 API 格式，默认 DeepSeek，国内直连无需代理
