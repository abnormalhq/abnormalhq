/**
 * The documentation's own pages in English: its home, "Start here" (the one file an agent reads first) and "Agent resources".
 * Every statement has a source: the help articles and the storefront for mailboxes, src/content/claude/ and mail's docs/mcp.md,
 * docs/api.md, docs/api-test-mode.md and docs/api-agent-mailboxes.md for agents and the API, mail's docs/api-browser-workers.md for
 * Doppel, and docs/agents-and-seo.md for this site's text versions. When one changes, check both languages and update `reviewed`.
 */
import { claudeCodeAdd, connectorUrl } from "~/content/claude/commands.ts";
import { developersSite, site } from "~/data/site.ts";
import { developerGuide, fetchMarkdown, firstApiCall, markdownFile, negotiateMarkdown } from "./snippets.ts";
import { doppelEn } from "./doppel/en.ts";
import type { DocsContent } from "./types.ts";

const start = markdownFile("en", "/docs/start/");
const guide = (slug: string) => developerGuide("en", slug);
const support = `[${site.contact.email}](mailto:${site.contact.email})`;

const prompt = `Help me with Abnormal. Read ${start} first.

Ask me what I want to do, then open the page that file names for the job.

Take prices, server names and ports from those pages or from my account, never from memory.

Don't ask me for passwords or verification codes. I sign in and pay myself. Check with me before you change or delete anything.`;

export const docsEn: DocsContent = {
  home: {
    title: "Abnormal documentation",
    summary:
      "Set up a mailbox, connect an agent or build on the API. Every page is also plain Markdown, so you and your agent read the same thing.",
    teach: "Teach your agent how to use Abnormal:",
    how: {
      title: "How Abnormal works",
      items: [
        {
          art: "mail",
          title: "An address for each role",
          body: "Read your mailboxes in webmail or in the mail app you already use, over IMAP and SMTP.",
        },
        {
          art: "browser",
          title: "A browser for each identity",
          body: "Doppel runs browser tasks on your own device. Each identity keeps its own settings and sign-ins.",
        },
        {
          art: "agent",
          title: "Agents with limits you set",
          body: "Connect an agent over MCP or the API. You choose what it may read and change, and can revoke it at any time.",
        },
      ],
    },
    setup: {
      title: "Hand it to your agent",
      body: "Paste the prompt into any agent that can open web pages, or connect one to the workspace you manage.",
      tabs: [
        {
          id: "prompt",
          label: "Agent prompt",
          code: prompt,
          note: "Works with any agent that can read a web page. It needs no account.",
        },
        {
          id: "claude",
          label: "Claude Code",
          code: claudeCodeAdd,
          note: "For workspace administrators. After adding it, type **/mcp** in Claude Code and sign in. [Read the connector guide](claude/)",
        },
        {
          id: "api",
          label: "API",
          code: firstApiCall,
          note: `For workspace administrators. Create a key in the console under **Settings → Developers**; a test key works in a sandbox. [Read the API guide](${guide("api")})`,
        },
      ],
    },
    explore: {
      title: "Explore the docs",
      items: [
        {
          title: "Get your first mailbox",
          body: "Create an account, buy a plan, choose an address and sign in.",
          href: "help/getting-started/",
        },
        {
          title: "Use your own mail app",
          body: "Where to find your server names, and what each app asks for.",
          href: "help/imap-smtp/",
        },
        {
          title: "Bring your own domain",
          body: "Prove it is yours, publish the DNS records and add mailboxes on it.",
          href: "help/own-domain/",
        },
        {
          title: "Move your old mail",
          body: "Import from another mailbox or from files, and take your mail out again.",
          href: "help/import-and-export/",
        },
        {
          title: "Run browser tasks with Doppel",
          body: "Register your device, set up an identity and send it a task.",
          href: "docs/doppel/",
        },
        {
          title: "Build on the API",
          body: "REST, GraphQL and MCP for domains, mailboxes and mail, with every operation.",
          href: `${developersSite}/`,
        },
      ],
    },
    agents: {
      title: "For AI agents",
      body: "Everything an agent needs is text at a fixed address.",
      more: "All agent resources",
      items: [
        { title: "Start file", body: "The one page to read first.", href: "docs/start/" },
        { title: "Markdown pages", body: "Add .md to a page's address.", href: "docs/agents/#markdown" },
        { title: "llms.txt", body: "Every page in one index.", href: "docs/agents/#index" },
        { title: "MCP server", body: "Tools for the workspace you manage.", href: "docs/agents/#mcp" },
        { title: "Live data", body: "Plans, prices and releases as JSON.", href: "docs/agents/#data" },
        { title: "Agent mailboxes", body: "Give an agent its own address.", href: guide("api-agent-mailboxes") },
      ],
    },
  },
  pages: {
    ...doppelEn,
    start: {
      title: "Start here",
      navLabel: "Start here",
      summary:
        "What Abnormal is, which page answers which question, and what an agent must leave to you. Written for people and for agents.",
      reviewed: "2026-12-22",
      keywords: ["agent", "prompt", "overview", "introduction", "quick start", "claude", "chatgpt", "codex"],
      sections: [
        {
          title: "What Abnormal is",
          anchor: "what",
          blocks: [
            {
              ul: [
                "**Abnormal Mail** is email with webmail, a calendar and contacts. You buy mailboxes on this site and use them in the browser or in any app that speaks IMAP and SMTP.",
                "**Doppel** runs browser tasks on your own device. Each identity keeps its own browser settings and sign-ins. You buy a plan and manage your devices in the admin console.",
              ],
            },
          ],
        },
        {
          title: "Two separate accounts",
          anchor: "accounts",
          blocks: [
            {
              ul: [
                "[My account](shop/account/) on this site is for people who buy mailboxes: orders, renewals and the mailboxes they set up.",
                "**The admin console** (console.abnormalhq.com) is for administrators of a workspace: its domains and mailboxes, the API, MCP and Doppel.",
              ],
            },
            {
              p: "Signing in to one does not sign you in to the other, and buying a mailbox does not create a console account. The API, MCP and the Claude connector need the console.",
            },
          ],
        },
        {
          title: "Find the page for the job",
          anchor: "jobs",
          blocks: [
            {
              ul: [
                "**See plans and prices**: [Pricing](pricing/). It shows what is on sale now.",
                "**Buy a mailbox and sign in**: [Get started](help/getting-started/).",
                "**Use a code**: [Redeem](redeem/).",
                "**Set up a mail app**: [Apple Mail](help/apple-mail/), [Outlook](help/outlook/), [Thunderbird](help/thunderbird/), [Gmail app and Android](help/gmail-android/), or [any other app](help/imap-smtp/).",
                "**Solve a mailbox problem**: [Help center](help/).",
                `**Run a workspace with an agent**: [Claude connector](claude/), or the [MCP server guide](${guide("mcp")}) for other clients.`,
                `**Write software against Abnormal**: [developer documentation](${developersSite}/).`,
                `**Give an agent its own address**: [Agent mailboxes](${guide("api-agent-mailboxes")}).`,
                `**Automate a browser**: [What Doppel is](docs/doppel/), then [install and connect a device](docs/doppel/install/) or [use it with an agent](docs/doppel/agents/).`,
                "**Check whether something is down**: [Service status](https://status.abnormalhq.com).",
              ],
            },
          ],
        },
        {
          title: "Rules for agents",
          anchor: "rules",
          blocks: [
            { p: "If you are an agent helping someone with Abnormal, keep to these." },
            {
              ul: [
                "**Never guess server names or ports.** They can differ between mailboxes. The person finds theirs in My account under **My mailboxes**, or in webmail under **Settings → Apps & sync**.",
                "**Never ask for a password, verification code or API key in the chat.** The person types passwords and codes into the page themselves, and keeps a key in an environment variable or a secret store.",
                "**Leave payment and sign-in to the person.** Open the right page for them and wait.",
                "**Read prices, do not recall them.** Plans change; the pricing page and the catalog are always current.",
                "**Ask before you change anything.** Deleting a mailbox deletes its mail, and an email that has been sent cannot be called back.",
                "**After an unclear result, look before you retry.** A request that timed out may still have gone through.",
                `**If these pages do not answer it, say so** and point to ${support}. Do not fill the gap with a guess.`,
              ],
            },
          ],
        },
        {
          title: "Connect an agent to a workspace",
          anchor: "connect",
          blocks: [
            {
              p: "You need to be an administrator of the workspace in the admin console. You choose the access on a consent page and can revoke it in the console later.",
            },
            { code: claudeCodeAdd, label: "Claude Code" },
            {
              p: `Then type **/mcp** in Claude Code and sign in. For Claude on the web and in its apps, follow the [connector guide](claude/). Other MCP clients connect to the same address, ${connectorUrl}.`,
            },
          ],
        },
        {
          title: "Make a first API call",
          anchor: "api",
          blocks: [
            {
              p: "Create a key in the console under **Settings → Developers** and keep it in the ABNORMAL_API_KEY environment variable. This call changes nothing; it answers what the key may do.",
            },
            { code: firstApiCall, label: "In a terminal" },
            {
              p: `To try changes safely, turn on **Test key** when you create the key. It works in a [sandbox](${guide("api-test-mode")}) where no real mail is sent.`,
            },
          ],
        },
      ],
    },
    agents: {
      title: "Agent resources",
      navLabel: "Agent resources",
      summary: "The prompt, text pages, indexes, tools and live data an agent can use to work with Abnormal.",
      reviewed: "2026-12-22",
      keywords: ["llms.txt", "markdown", "mcp", "prompt", "openapi", "sitemap", "json", "claude", "codex", "cursor"],
      sections: [
        {
          title: "Start prompt",
          anchor: "prompt",
          blocks: [
            {
              p: "Paste this into any agent that can open web pages. It sends the agent to [Start here](docs/start/).",
            },
            { code: prompt, label: "Prompt", language: "text" },
          ],
        },
        {
          title: "Markdown pages",
          anchor: "markdown",
          blocks: [
            {
              p: "Every public page of this site has a Markdown version with the same content. Drop the last slash from its address and add .md.",
            },
            { code: fetchMarkdown, label: "By address" },
            { code: negotiateMarkdown, label: "Or ask for Markdown at the page's own address" },
            {
              ul: [
                `Chinese pages work the same way: ${markdownFile("zh", "/docs/start/")}.`,
                "A page that depends on a purchase or a sign-in, such as an order, has no Markdown version.",
              ],
            },
          ],
        },
        {
          title: "Indexes",
          anchor: "index",
          blocks: [
            {
              ul: [
                `[llms.txt](${site.url}/llms.txt): every page in both languages, with its Markdown address.`,
                `[llms-full.txt](${site.url}/llms-full.txt): the text of all of them in one file.`,
                `[sitemap.xml](${site.url}/sitemap.xml): the pages for search engines.`,
                `[The developer site's llms.txt](${developersSite}/llms.txt): the API and MCP guides.`,
              ],
            },
          ],
        },
        {
          title: "MCP server",
          anchor: "mcp",
          blocks: [
            {
              p: `The admin console has an MCP server at ${connectorUrl}. Its tools manage a workspace's domains, mailboxes, forwarding, aliases and more, within the access an administrator approves.`,
            },
            { code: claudeCodeAdd, label: "Claude Code" },
            {
              ul: [
                "**Sign-in**: OAuth in the browser, or an API key for clients that cannot do OAuth.",
                "**Asking first**: every tool that changes something is marked as destructive, so clients that ask before such tools ask you.",
                `**Details**: the [Claude connector guide](claude/) and the [MCP server guide](${guide("mcp")}).`,
              ],
            },
          ],
        },
        {
          title: "API description",
          anchor: "api",
          blocks: [
            {
              p: `The management API is described in [OpenAPI](${developersSite}/openapi.json). Its [reference](${developersSite}/reference/) has a page for each operation, and each of those has a Markdown version too.`,
            },
            { code: firstApiCall, label: "A first call, which changes nothing" },
          ],
        },
        {
          title: "Live data",
          anchor: "data",
          blocks: [
            { p: "These answer without an account. Read them each time instead of remembering what they said." },
            {
              ul: [
                `[Plans and prices](${site.url}/api/shop/catalog): what the shop sells now, as JSON. The [pricing page](pricing/) says the same in words.`,
                "[Desktop releases](https://downloads.abnormalhq.com/desktop/releases.json): versions, files and checksums of the Mac app.",
                "[Service status](https://status.abnormalhq.com): whether something is down.",
              ],
            },
          ],
        },
        {
          title: "Report a mistake",
          anchor: "feedback",
          blocks: [
            {
              p: `If a page is wrong or something is missing, write to ${support} with the page's address and what you expected. An agent should show you the message before it sends anything, and leave out passwords, keys and mail contents.`,
            },
          ],
        },
      ],
    },
  },
};
