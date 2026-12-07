/**
 * The on-screen text in both languages, taken from the site copy (src/i18n/zh.ts, en.ts): the hero, the address check,
 * the feature chapters, the activation steps, the privacy statement and the closing line. When the site copy changes,
 * change this too: the video does not import src/i18n directly so that this project does not depend on the site's modules.
 * The sample inbox is the film's own.
 */
export type Lang = "zh" | "en";

export interface VideoCopy {
  /** <html lang>, which affects the choice of glyphs such as Noto Sans SC. */
  htmlLang: string;
  tagline: string;
  titleLines: readonly [string, string];
  description: string;
  buy: string;
  explore: string;
  fact: string;
  check: {
    title: string;
    hint: string;
    placeholder: string;
    /** The name typed into the field. */
    name: string;
    /** "{email}" is replaced by the address. */
    available: string;
  };
  inbox: {
    tabs: readonly [string, string, string, string];
    /** tab is the split a message sorts into; match marks the one the search finds. */
    mails: readonly {
      from: string;
      subject: string;
      time: string;
      tab: 1 | 2 | 3;
      unread?: boolean;
      match?: boolean;
    }[];
    sent: string;
    undo: string;
    scheduled: string;
    invite: { title: string; when: string; accept: string; maybe: string; decline: string };
    search: string;
  };
  chaptersTitle: string;
  chapters: readonly { title: string; description: string }[];
  stepsTitle: string;
  steps: readonly { title: string; description: string }[];
  statementTitle: string;
  statement: string;
  closingLines: readonly [string, string];
  custom: string;
  /** The line under the title on the poster (Poster.tsx), beside the film's length. */
  posterNote: string;
}

export const copies: Record<Lang, VideoCopy> = {
  zh: {
    htmlLang: "zh-CN",
    tagline: "好用的工具，让日常更简单",
    titleLines: ["一个邮箱，", "用你的名字"],
    description:
      "一个 @abnormalhq.com 地址，自带日历和通讯录，需要时还能端到端加密。网页、桌面和你手边的邮件应用都能用。",
    buy: "购买邮箱",
    explore: "试用演示",
    fact: "1 GB 邮箱可免费试用 7 天，无需绑卡。",
    check: {
      title: "查一查想要的地址",
      hint: "购买之前，先看看想要的用户名有没有被占用。",
      placeholder: "zhangsan",
      name: "xiaolin",
      available: "{email} 可以使用。",
    },
    inbox: {
      tabs: ["全部", "主要", "订阅", "通知"],
      mails: [
        { from: "陈曼", subject: "下周发布计划", time: "10:07", tab: 1, unread: true, match: true },
        { from: "里斯本民宿", subject: "预订已确认：3 晚", time: "09:23", tab: 3, unread: true },
        { from: "妈妈", subject: "周日的照片", time: "07:55", tab: 1 },
        { from: "设计周刊", subject: "第 128 期：安静的界面", time: "05:15", tab: 2 },
        { from: "账本书店", subject: "发票 1042 已付款", time: "昨天", tab: 3 },
        { from: "王乔", subject: "回复：十二月的团建", time: "昨天", tab: 1 },
      ],
      sent: "邮件已发送",
      undo: "撤回",
      scheduled: "定时：明天 09:00",
      invite: {
        title: "发布评审",
        when: "周三 10:00 – 11:00 · 4 号会议室",
        accept: "接受",
        maybe: "待定",
        decline: "拒绝",
      },
      search: "from:陈曼 发布",
    },
    chaptersTitle: "一个邮箱，该有的都有",
    chapters: [
      { title: "分栏收件箱", description: "主要邮件、订阅和系统通知自动分开，各有未读数。" },
      { title: "日历与通讯录", description: "会议邀请在邮件里可以直接回复，并同步到手机和电脑。" },
      { title: "撤回与定时发送", description: "发出后几秒内还能撤回，也可以定在明早再发。" },
      { title: "快速搜索", description: "默认搜遍所有文件夹，命中处高亮。" },
    ],
    stepsTitle: "四步，开始使用你的邮箱",
    steps: [
      { title: "注册账户", description: "用邮箱和密码注册，订单与邮箱都在这里。" },
      { title: "选购套餐", description: "选邮箱数量与容量，在线付款。" },
      { title: "开通邮箱", description: "取用户名、设密码，直接开通。" },
      { title: "登录收发", description: "网页邮箱或邮件客户端，随时收发。" },
    ],
    statementTitle: "把隐私和安全做成默认项",
    statement: "私钥留在你的浏览器里，外站用马甲地址隔开，仿冒的发件人在你回复之前就会被标出。",
    closingLines: ["少一点噪音，", "多一点专注"],
    custom: "咨询配置协助",
    posterNote: "Abnormal 邮箱服务短片",
  },
  en: {
    htmlLang: "en",
    tagline: "Useful tools, simpler days.",
    titleLines: ["A mailbox", "in your own name"],
    description:
      "An @abnormalhq.com address with a calendar, contacts and end-to-end encryption when you want it. Use it on the web, on your desktop and in the mail apps you already have.",
    buy: "Buy a mailbox",
    explore: "Try the demo",
    fact: "Try a 1 GB mailbox free for 7 days. No card needed.",
    check: {
      title: "Check your address",
      hint: "See whether the name you want is free before you buy.",
      placeholder: "yourname",
      name: "maya",
      available: "{email} is available.",
    },
    inbox: {
      tabs: ["Everything", "Primary", "Newsletters", "Notifications"],
      mails: [
        { from: "Maya Chen", subject: "Launch plan for next week", time: "10:07", tab: 1, unread: true, match: true },
        { from: "Lisbon Stays", subject: "Your booking is confirmed: 3 nights", time: "09:23", tab: 3, unread: true },
        { from: "Mom", subject: "Photos from Sunday", time: "07:55", tab: 1 },
        { from: "Design Weekly", subject: "Issue 128: Quiet interfaces", time: "05:15", tab: 2 },
        { from: "Ledger Books", subject: "Invoice 1042 is paid", time: "Yesterday", tab: 3 },
        { from: "Jonas Weber", subject: "Re: Offsite in December", time: "Yesterday", tab: 1 },
      ],
      sent: "Message sent",
      undo: "Undo",
      scheduled: "Scheduled: tomorrow 09:00",
      invite: {
        title: "Launch review",
        when: "Wed 10:00 – 11:00 · Room 4",
        accept: "Accept",
        maybe: "Maybe",
        decline: "Decline",
      },
      search: "from:maya launch",
    },
    chaptersTitle: "Everything a mailbox should do",
    chapters: [
      { title: "Split inbox", description: "Primary mail, newsletters and notifications sort themselves." },
      {
        title: "Calendar and contacts",
        description: "Answer invitations right in the message, in sync with your phone.",
      },
      { title: "Undo and schedule sends", description: "Take a message back, or have it go out tomorrow morning." },
      { title: "Fast search", description: "Searches every folder and highlights the matches." },
    ],
    stepsTitle: "Four steps to your mailbox",
    steps: [
      { title: "Create an account", description: "Sign up with an email and a password." },
      { title: "Choose a plan", description: "Pick how many mailboxes, and pay online." },
      { title: "Set up mailboxes", description: "Choose a username, set a password, done." },
      { title: "Sign in and send", description: "Webmail or the mail app you already use." },
    ],
    statementTitle: "Private and protected out of the box",
    statement:
      "Private keys stay in your browser, masked addresses isolate every sign-up, and lookalike senders are flagged before you reply.",
    closingLines: ["Less noise,", "more room to focus"],
    custom: "Ask for setup help",
    posterNote: "A short film about Abnormal Mail",
  },
};
