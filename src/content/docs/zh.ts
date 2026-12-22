/** The documentation's own pages in Chinese; en.ts says where each statement comes from. */
import { claudeCodeAdd, connectorUrl } from "~/content/claude/commands.ts";
import { developersSite, site } from "~/data/site.ts";
import { developerGuide, fetchMarkdown, firstApiCall, markdownFile, negotiateMarkdown } from "./snippets.ts";
import { doppelZh } from "./doppel/zh.ts";
import type { DocsContent } from "./types.ts";

const start = markdownFile("zh", "/docs/start/");
const guide = (slug: string) => developerGuide("zh", slug);
const support = `[${site.contact.email}](mailto:${site.contact.email})`;

const prompt = `帮我使用 Abnormal。先读 ${start} 这份文件。

问清楚我想做什么，再打开那份文件里对应的页面。

价格、服务器地址和端口都以这些页面或我账户里显示的为准，不要凭记忆回答。

不要向我要密码或验证码。登录和付款由我自己来。修改或删除任何东西之前，先跟我确认。`;

export const docsZh: DocsContent = {
  home: {
    title: "Abnormal 文档",
    summary: "设置邮箱、连接 Agent，或者用 API 开发。每个页面都有 Markdown 版本，你和 Agent 看到的是同一份内容。",
    teach: "让 Agent 学会使用 Abnormal：",
    how: {
      title: "Abnormal 怎么用",
      items: [
        {
          art: "mail",
          title: "每个角色一个地址",
          body: "在网页邮箱里收发，也可以通过 IMAP 和 SMTP 使用你习惯的邮件应用。",
        },
        {
          art: "browser",
          title: "每种身份一个浏览器",
          body: "Doppel 在你自己的设备上执行浏览器任务，每种身份的设置和登录状态各自独立。",
        },
        {
          art: "agent",
          title: "Agent 的权限由你定",
          body: "通过 MCP 或 API 连接 Agent。能读什么、能改什么由你选择，也可以随时撤销。",
        },
      ],
    },
    setup: {
      title: "交给你的 Agent",
      body: "把提示词粘贴给任何能打开网页的 Agent，或者把 Agent 连接到你管理的工作区。",
      tabs: [
        {
          id: "prompt",
          label: "Agent 提示词",
          code: prompt,
          note: "适用于任何能读取网页的 Agent，不需要账户。",
        },
        {
          id: "claude",
          label: "Claude Code",
          code: claudeCodeAdd,
          note: "适用于工作区管理员。添加后在 Claude Code 中输入 **/mcp** 并登录。[阅读连接器说明](claude/)",
        },
        {
          id: "api",
          label: "API",
          code: firstApiCall,
          note: `适用于工作区管理员。在控制台「设置 → 开发者」创建密钥；测试密钥只在沙箱里生效。[阅读 API 指南](${guide("api")})`,
        },
      ],
    },
    explore: {
      title: "浏览文档",
      items: [
        {
          title: "开通第一个邮箱",
          body: "注册账户、购买套餐、选好地址，然后登录。",
          href: "help/getting-started/",
        },
        {
          title: "使用自己的邮件应用",
          body: "在哪里查看服务器地址，各个应用需要填写什么。",
          href: "help/imap-smtp/",
        },
        {
          title: "使用自己的域名",
          body: "证明域名归你所有，添加 DNS 记录，再开通邮箱。",
          href: "help/own-domain/",
        },
        {
          title: "搬迁旧邮件",
          body: "从其他邮箱或文件导入，也可以把邮件导出带走。",
          href: "help/import-and-export/",
        },
        {
          title: "用 Doppel 执行浏览器任务",
          body: "注册设备，设置身份，然后提交任务。",
          href: "docs/doppel/",
        },
        {
          title: "用 API 开发",
          body: "通过 REST、GraphQL 和 MCP 管理域名、邮箱和邮件，附全部接口说明。",
          href: `${developersSite}/zh/`,
        },
      ],
    },
    agents: {
      title: "给 AI Agent",
      body: "Agent 需要的内容都是文本，地址固定。",
      more: "全部 Agent 资源",
      items: [
        { title: "起始文件", body: "最先读的那一页。", href: "docs/start/" },
        { title: "Markdown 页面", body: "在页面地址后加 .md。", href: "docs/agents/#markdown" },
        { title: "llms.txt", body: "一份索引列出所有页面。", href: "docs/agents/#index" },
        { title: "MCP 服务器", body: "管理工作区的工具。", href: "docs/agents/#mcp" },
        { title: "实时数据", body: "JSON 格式的套餐、价格和版本。", href: "docs/agents/#data" },
        { title: "Agent 邮箱", body: "给 Agent 一个自己的地址。", href: guide("api-agent-mailboxes") },
      ],
    },
  },
  pages: {
    ...doppelZh,
    start: {
      title: "从这里开始",
      navLabel: "从这里开始",
      summary: "Abnormal 是什么，哪个页面回答哪个问题，哪些事 Agent 必须留给你来做。写给人，也写给 Agent。",
      reviewed: "2026-12-22",
      keywords: ["agent", "智能体", "提示词", "概览", "介绍", "快速开始", "claude", "chatgpt", "codex"],
      sections: [
        {
          title: "Abnormal 是什么",
          anchor: "what",
          blocks: [
            {
              ul: [
                "**Abnormal Mail** 是带网页邮箱、日历和通讯录的邮件服务。在本站购买邮箱后，可以在浏览器里使用，也可以用任何支持 IMAP 和 SMTP 的应用收发。",
                "**Doppel** 在你自己的设备上执行浏览器任务，每种身份的浏览器设置和登录状态各自独立。套餐和设备都在管理控制台里购买和管理。",
              ],
            },
          ],
        },
        {
          title: "两个互相独立的账户",
          anchor: "accounts",
          blocks: [
            {
              ul: [
                "本站的[我的账户](shop/account/)给购买邮箱的人用：查看订单、续费、管理已开通的邮箱。",
                "**管理控制台**（console.abnormalhq.com）给工作区管理员用：管理域名和邮箱，使用 API、MCP 和 Doppel。",
              ],
            },
            {
              p: "登录其中一个，不会同时登录另一个；购买邮箱也不会创建控制台账户。API、MCP 和 Claude 连接器都需要控制台账户。",
            },
          ],
        },
        {
          title: "按要做的事找页面",
          anchor: "jobs",
          blocks: [
            {
              ul: [
                "**查看套餐和价格**：[套餐与价格](pricing/)，显示现在在售的内容。",
                "**购买邮箱并登录**：[开始使用](help/getting-started/)。",
                "**使用兑换码**：[兑换开通](redeem/)。",
                "**设置邮件应用**：[Apple 邮件](help/apple-mail/)、[Outlook](help/outlook/)、[Thunderbird](help/thunderbird/)、[Gmail 应用和 Android](help/gmail-android/)，或[其他应用](help/imap-smtp/)。",
                "**解决邮箱问题**：[帮助中心](help/)。",
                `**让 Agent 管理工作区**：[Claude 连接器](claude/)；其他客户端看 [MCP 服务器指南](${guide("mcp")})。`,
                `**基于 Abnormal 写软件**：[开发者文档](${developersSite}/zh/)。`,
                `**给 Agent 一个自己的地址**：[Agent 邮箱](${guide("api-agent-mailboxes")})。`,
                `**自动操作浏览器**：先看 [Doppel 是什么](docs/doppel/)，再[安装并连接设备](docs/doppel/install/)，或者[配合 Agent 使用](docs/doppel/agents/)。`,
                "**确认服务是否有故障**：[服务状态](https://status.abnormalhq.com)。",
              ],
            },
          ],
        },
        {
          title: "给 Agent 的规则",
          anchor: "rules",
          blocks: [
            { p: "如果你是正在帮别人使用 Abnormal 的 Agent，请遵守下面几条。" },
            {
              ul: [
                "**不要猜服务器地址和端口。** 不同邮箱的设置可能不同。对方可以在「我的账户」的「我的邮箱」里查看，也可以在网页邮箱的「设置 → 客户端与同步」里查看。",
                "**不要在对话里索要密码、验证码或 API 密钥。** 密码和验证码由对方自己在页面上输入，密钥保存在环境变量或密钥管理工具里。",
                "**付款和登录留给对方。** 打开对应的页面，然后等待。",
                "**价格要现查，不要凭记忆。** 套餐会变，价格页面和套餐数据始终是最新的。",
                "**改动之前先问。** 删除邮箱会连同邮件一起删除，已经发出的邮件也无法撤回。",
                "**结果不明时，先查看再重试。** 超时的请求可能已经成功。",
                `**这些页面里没有答案时，直接说明**，并请对方联系 ${support}，不要用猜测补上。`,
              ],
            },
          ],
        },
        {
          title: "把 Agent 连接到工作区",
          anchor: "connect",
          blocks: [
            {
              p: "你需要是管理控制台里该工作区的管理员。授权时在授权页上选择权限，之后可以在控制台撤销。",
            },
            { code: claudeCodeAdd, label: "Claude Code" },
            {
              p: `然后在 Claude Code 中输入 **/mcp** 并登录。使用网页版或应用版 Claude，请看[连接器说明](claude/)。其他 MCP 客户端也连接这个地址：${connectorUrl}。`,
            },
          ],
        },
        {
          title: "发出第一个 API 请求",
          anchor: "api",
          blocks: [
            {
              p: "在控制台「设置 → 开发者」创建密钥，保存在环境变量 ABNORMAL_API_KEY 里。下面的请求不会修改任何内容，只返回这个密钥能做什么。",
            },
            { code: firstApiCall, label: "在终端中运行" },
            {
              p: `想放心试验修改操作，可以在创建密钥时打开「测试密钥」。它只在[沙箱](${guide("api-test-mode")})里生效，不会发出真实邮件。`,
            },
          ],
        },
      ],
    },
    agents: {
      title: "Agent 资源",
      navLabel: "Agent 资源",
      summary: "Agent 使用 Abnormal 时用得到的提示词、文本页面、索引、工具和实时数据。",
      reviewed: "2026-12-22",
      keywords: [
        "智能体",
        "llms.txt",
        "markdown",
        "mcp",
        "提示词",
        "openapi",
        "sitemap",
        "json",
        "claude",
        "codex",
        "cursor",
      ],
      sections: [
        {
          title: "起始提示词",
          anchor: "prompt",
          blocks: [
            { p: "粘贴给任何能打开网页的 Agent，它会先去读[从这里开始](docs/start/)。" },
            { code: prompt, label: "提示词", language: "text" },
          ],
        },
        {
          title: "Markdown 页面",
          anchor: "markdown",
          blocks: [
            { p: "本站每个公开页面都有内容相同的 Markdown 版本：去掉地址末尾的斜杠，加上 .md。" },
            { code: fetchMarkdown, label: "直接用地址" },
            { code: negotiateMarkdown, label: "或者在原地址请求 Markdown" },
            {
              ul: [`中文页面同样适用：${start}。`, "依赖购买或登录的页面（例如订单）没有 Markdown 版本。"],
            },
          ],
        },
        {
          title: "索引",
          anchor: "index",
          blocks: [
            {
              ul: [
                `[llms.txt](${site.url}/llms.txt)：两种语言的所有页面，附 Markdown 地址。`,
                `[llms-full.txt](${site.url}/llms-full.txt)：所有页面的全文，合成一个文件。`,
                `[sitemap.xml](${site.url}/sitemap.xml)：给搜索引擎的页面列表。`,
                `[开发者网站的 llms.txt](${developersSite}/llms.txt)：API 和 MCP 指南。`,
              ],
            },
          ],
        },
        {
          title: "MCP 服务器",
          anchor: "mcp",
          blocks: [
            {
              p: `管理控制台提供 MCP 服务器，地址是 ${connectorUrl}。它的工具可以管理工作区的域名、邮箱、转发、别名等内容，范围以管理员授予的权限为限。`,
            },
            { code: claudeCodeAdd, label: "Claude Code" },
            {
              ul: [
                "**登录**：在浏览器里通过 OAuth 登录；不支持 OAuth 的客户端可以使用 API 密钥。",
                "**先问后做**：所有会修改内容的工具都标记为破坏性操作，会在此类操作前询问的客户端都会先问你。",
                `**详细说明**：[Claude 连接器](claude/)和 [MCP 服务器指南](${guide("mcp")})。`,
              ],
            },
          ],
        },
        {
          title: "API 描述",
          anchor: "api",
          blocks: [
            {
              p: `管理 API 用 [OpenAPI](${developersSite}/openapi.json) 描述。[接口参考](${developersSite}/zh/reference/)里每个接口一页，每页也都有 Markdown 版本。`,
            },
            { code: firstApiCall, label: "第一个请求，不会修改任何内容" },
          ],
        },
        {
          title: "实时数据",
          anchor: "data",
          blocks: [
            { p: "这些地址不需要账户就能访问。每次都重新读取，不要沿用以前的结果。" },
            {
              ul: [
                `[套餐和价格](${site.url}/api/shop/catalog)：商店现在在售的内容，JSON 格式。[价格页面](pricing/)用文字说明同样的内容。`,
                "[桌面应用版本](https://downloads.abnormalhq.com/desktop/releases.json)：Mac 应用的版本、文件和校验值。",
                "[服务状态](https://status.abnormalhq.com)：服务是否有故障。",
              ],
            },
          ],
        },
        {
          title: "反馈错误",
          anchor: "feedback",
          blocks: [
            {
              p: `页面有错或缺少内容时，请写信给 ${support}，附上页面地址和你期望看到的内容。Agent 发送任何内容之前应当先给你过目，并去掉密码、密钥和邮件内容。`,
            },
          ],
        },
      ],
    },
  },
};
