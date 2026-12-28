import type { CopyMessages } from "./types.ts";

export const en: CopyMessages = {
  htmlLang: "en",
  ogLocale: "en_US",
  dot: ".",
  space: " ",
  meta: {
    title: "Abnormal — Email and browser automation for multiple identities",
    description:
      "Use a different address for each role in Abnormal Mail. Run browser tasks on your own devices with separate settings and sign-ins for each Doppel identity.",
    socialTitle: "Abnormal — One person. Many identities.",
    socialDescription:
      "Choose an address for each role in Mail. Keep browser settings and sign-ins separate on your own devices with Doppel.",
    socialImageAlt:
      "A pixel-art coast split between day and night, with a studio's Mail inbox by day and a personal Doppel browser by night.",
  },
  skipLink: "Skip to main content",
  brandLabel: "Abnormal home",
  langToggle: { label: "中文", aria: "切换到中文" },
  header: {
    navLabel: "Main navigation",
    mobileNavLabel: "Mobile navigation",
    nav: [
      { path: "/mail/", label: "Mail" },
      { path: "/doppel/", label: "Doppel" },
      { path: "/pricing/", label: "Pricing" },
      { path: "/security/", label: "Security" },
      { path: "/download/", label: "Download" },
      { path: "/docs/", label: "Docs" },
    ],
    openMenu: "Open menu",
    closeMenu: "Close menu",
    login: "Log in",
    account: "My account",
    buy: "Get a mailbox",
    console: "Open console",
    haveCode: "I have a code",
    loginWebmail: "Log in to Abnormal Mail",
    accountNote: "Set up and manage the mailboxes you bought.",
    webmailNote: "Read and send your mail.",
  },
  theme: {
    ariaTemplate: "Change theme, currently {label}",
    titleTemplate: "Theme: {label}",
    options: { system: "System", light: "Light", dark: "Dark" },
    defaultMark: "Default",
  },
  hero: {
    mail: {
      metaTitle: "Abnormal Mail — Email, calendars and contacts in one inbox",
      titleLines: ["Email,", "made simple."],
      description: "Abnormal Mail brings email, calendars, and contacts together in one quiet, private inbox.",
      buy: "Get a mailbox",
      explore: "Try live demo",
      fact: "{days}-day free trial · {size} · No card needed.",
      trialAction: "Start trial",
    },
    loginLink: "Manage your mailboxes",
    webmailLink: "Log in to Abnormal Mail",
  },
  products: {
    titleLines: ["One person.", "Many identities."],
    items: [
      {
        name: "Mail",
        description: "Choose the right address for each role in Mail.",
        action: "Explore Mail",
        link: "mail",
      },
      {
        name: "Doppel",
        description:
          "Use Doppel to run browser tasks on your device with separate settings and sign-ins for each identity.",
        action: "Explore Doppel",
        link: "doppel",
      },
    ],
    exampleLabel: "Examples",
    examples: [
      {
        role: "Studio",
        address: "hello@studio.example",
        mail: "Reply to a client from the studio inbox",
        page: "studio.example/work",
        task: "Check the portfolio as a visitor",
      },
      {
        role: "Personal",
        address: "lin@example.com",
        mail: "Reply to a hiking invitation",
        page: "park.example/trails",
        task: "Check trail opening times",
      },
      {
        role: "Club",
        address: "team@club.example",
        mail: "Invite members to the next book club",
        page: "club.example/join",
        task: "Test the book club signup form",
      },
    ],
    status: "Mail service status",
    scene: {
      lead: "The studio by day, yourself by night, each with its own mail and browser.",
      slider: "Move the line between day and night",
      label:
        "Sample screens. On the coast by day, the studio's mailbox has a letter about the homepage artwork. On the coast by night, Doppel checks trail opening times with the personal identity.",
      mail: { title: "Mail", inbox: "Inbox", starred: "Starred", drafts: "Drafts", sent: "Sent", reply: "Reply" },
      messages: [
        { from: "Zoe Lang", time: "09:42", subject: "Homepage artwork, day and night" },
        { from: "Bluestone Print", time: "08:55", subject: "Proofs are in the post" },
        { from: "Mina Chen", time: "Yesterday", subject: "Plan for next week's launch" },
        { from: "Sol Harper", time: "Sunday", subject: "Signed contract attached" },
      ],
      letter: {
        to: "To {address}",
        body: [
          "Both versions are finished. I toned down the glare on the water by day so text reads clearly on top, and the lighthouse is lit at night.",
          "Try them on the page first. If the mailbox is covered on a phone, I'll draw a tall one.",
        ],
      },
      marks: ["S", "L", "B"],
      tasks: ["Portfolio page checked", "Checking trail opening times", "Signup form needs your OK"],
      page: {
        title: "Trail opening times",
        rows: [
          ["Coast path", "06:00 to 19:00"],
          ["Lighthouse spur", "08:00 to 17:00"],
          ["North loop", "Closed this week"],
        ],
      },
    },
  },
  video: {
    tab: "Video",
    title: "Abnormal Mail in 35 seconds",
    description: "See how to choose an address and find your way around Abnormal Mail in 35 seconds.",
    label: "Abnormal email service promo video",
    fallback: "Your browser can't play this video.",
    download: "Download the video",
    play: "Play",
    pause: "Pause",
    replay: "Play again",
    mute: "Mute",
    unmute: "Unmute",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
    seek: "Seek",
    seekTemplate: "{current} of {duration}",
    volume: "Volume",
    transcriptTitle: "Text version",
    transcript: [
      "The film has background music and no narration.",
      "The Abnormal wordmark and “Abnormal Mail” appear above the coast.",
      "“Email, made simple.” Abnormal Mail brings email, calendars, and contacts together in one quiet, private inbox. Below are two buttons, “Get a mailbox” and “Try live demo”, followed by “Pick a name that’s easy to spell.” In “Check your address”, someone types maya and sees that maya@abnormalhq.com is available.",
      "Everything a mailbox should do, shown on an inbox one feature at a time. Split inbox: primary mail, newsletters and notifications sort themselves. Calendar and contacts: answer invitations right in the message, in sync with your phone (an invitation to the launch review). Undo and schedule sends: take a message back, or have it go out tomorrow morning (message sent, undo, scheduled for tomorrow 09:00). Fast search: searches every folder and highlights the matches (from:maya launch finds Maya Chen's launch plan).",
      "Four steps to your mailbox: create an account with an email and a password; choose a plan, how many mailboxes, and pay online; set up mailboxes, choosing a username and a password; sign in and send, in webmail or the mail app you already use.",
      "Privacy you control. Choose which emails to encrypt with OpenPGP. Mask your address and spot suspicious senders before you reply.",
      "The coast returns with “Less noise, more room to focus.” The buttons read “Get a mailbox” and “Ask for setup help”. The Abnormal mark and abnormalhq.com appear.",
    ],
  },
  screens: {
    inbox: {
      title: "Inbox",
      description: "Mail from people lands in Primary. Newsletters and notifications wait in their own tabs.",
      alt: "The webmail inbox: folders and labels on the left, mail grouped by day in the middle, and a labelled message open on the right.",
    },
    calendar: {
      title: "Calendar",
      description: "Accept an invitation right from a message and see the event on your phone and computer.",
      alt: "Abnormal Mail's calendar week view: meetings, a lunch and a flight across the week.",
    },
    phone: {
      title: "On your phone",
      description: "Just as easy in a phone's browser, and it can go on your home screen to open like an app.",
      alt: "Abnormal Mail's inbox on a phone, with Mail, Later, Calendar and Contacts along the bottom.",
    },
  },
  demo: {
    title: "Live demo",
    description: "Open a thread, send a sample reply or move a meeting. Everything stays in the demo.",
    label: "Interactive Abnormal Mail demo",
    loading: "Loading the demo…",
    slow: "Still loading: on a slow connection this can take a while.",
    open: "Open it in a new tab",
  },
  features: {
    title: "Meet Abnormal Mail.",
    intro: [
      "Read mail from all your inboxes in one place.",
      "Reply to clients, friends and club members from different addresses.",
    ],
    items: [
      {
        icon: "inbox",
        title: "Split inbox",
        description:
          "Keep personal mail, newsletters and notifications in separate tabs, each with its own unread count. Add tabs for specific senders or keywords.",
      },
      {
        icon: "undo",
        title: "Undo and schedule sends",
        description:
          "Undo a send in the first few seconds or schedule it for tomorrow morning. Scheduled messages go out even after you close the tab.",
      },
      {
        icon: "calendar",
        title: "Calendar and contacts",
        description:
          "Answer invitations in your inbox. Sync your calendar and contacts to your phone or computer with CalDAV and CardDAV.",
      },
      {
        icon: "search",
        title: "Fast search",
        description:
          "Search every folder at once and see matches highlighted. Narrow the results by sender, subject or attachment.",
      },
      {
        icon: "alert",
        title: "Phishing warnings",
        description:
          "A warning appears above messages with suspicious senders or lookalike domains. Incoming attachments are scanned for viruses.",
      },
      {
        icon: "key",
        title: "Passkeys and two-step verification",
        description:
          "Use a passkey in webmail or add a verification code to your password. Give each mail app its own password and revoke it if a device goes missing.",
      },
      {
        icon: "import",
        title: "Import and export mail",
        description:
          "Bring in mail from Gmail, QQ Mail, 163 or any IMAP mailbox. Pause and resume as needed, or export folders as mbox files.",
      },
      {
        icon: "filter",
        title: "Rules and auto-reply",
        description:
          "Sort, flag or forward messages by sender, subject or attachment. Block senders or set up an automatic reply for your next trip.",
      },
      {
        icon: "install",
        title: "Install it as an app",
        description:
          "Add Abnormal Mail to your desktop or home screen. Open it like an app and read saved messages offline.",
      },
      {
        icon: "lock",
        title: "End-to-end encryption",
        description:
          "Use OpenPGP to encrypt and sign outgoing mail or verify an encrypted message. Your browser handles encryption and keeps your private key.",
      },
      {
        icon: "mask",
        title: "Masked addresses",
        description:
          "Give each site a random address that delivers to your inbox. Reply from that address or turn it off when you stop using the site.",
      },
      {
        icon: "spark",
        title: "AI summaries, translation and writing",
        description:
          "Summarize a thread, translate a message or draft a reply. The model provider receives the relevant content only when you use these tools.",
      },
    ],
    privacy: {
      action: "Explore security and privacy",
      title: "Privacy you control.",
      items: [
        {
          title: "Optional encryption",
          description: "When you encrypt mail with OpenPGP, your private key stays in your browser.",
        },
        {
          title: "A mask for every sign-up",
          description: "Give each website its own random address, and switch it off the day it starts getting spam.",
        },
        {
          title: "Lookalikes flagged early",
          description:
            "Impersonated senders and lookalike domains are marked before you reply, and attachments are scanned for viruses first.",
        },
      ],
    },
    more: {
      heading: "The little things add up.",
      title: "Also in every mailbox",
      items: [
        "Snooze and follow-up reminders",
        "Large files shared as links",
        "Read receipts, never tracking pixels",
        "Mute a conversation",
        "One-click unsubscribe",
        "Snippets and keyboard shortcuts",
        "New-mail notifications",
        "All inboxes in one view",
      ],
    },
    compareLink: "Compare mail services",
    homeTitle: ["Mail for every address,", "in one place"],
    platformsTitle: "One inbox, wherever you are.",
    platformsIntro: "Switch between the web, your Mac and the mail app on your phone without missing a reply.",
    platforms: [
      {
        icon: "globe",
        name: "Abnormal Mail",
        description: "Nothing to install. Sign in to several mailboxes at once and switch between them in one click.",
        action: "Log in to Abnormal Mail",
        link: "webmail",
      },
      {
        icon: "laptop",
        name: "Desktop app",
        description: "A native app for the Mac, with folders, read state and stars in sync with webmail.",
        action: "Download the app",
        path: "/download/",
      },
      {
        icon: "phone",
        name: "Phones and other apps",
        description: "Your phone's built-in Mail, Calendar and Contacts, or any mail app that speaks IMAP and SMTP.",
        action: "See the setup guide",
        link: "guide",
      },
    ],
  },
  start: {
    title: "Start here",
    intro: ["Sign up, buy, set up and start sending,", "all from this page."],
    entries: [
      {
        icon: "cart",
        eyebrow: "No mailbox yet",
        title: "Buy a mailbox",
        description:
          "Pick a plan and pay by card or with USDT. Once payment is confirmed, the order and its redeem code join your account.",
        link: "shop",
        action: "Go to the shop",
        primary: true,
      },
      {
        icon: "user",
        eyebrow: "Sign up / sign in",
        title: "My account",
        description:
          "Sign up and sign in with your email and a password. Under My mailboxes, set up, reset, disable or delete mailboxes; orders and renewals are there too.",
        link: "account",
        action: "Sign up or sign in",
      },
      {
        icon: "ticket",
        eyebrow: "Got a code",
        title: "Redeem",
        description:
          "Someone gave you a code? Enter it on the redeem page, pick a username and password, and the mailbox works right away.",
        link: "redeem",
        action: "Redeem now",
      },
      {
        icon: "mail",
        eyebrow: "Already set up",
        title: "Abnormal Mail",
        description:
          "Read and send in the browser. Sign in with your full address and password, with several mailboxes at once.",
        link: "webmail",
        action: "Log in to Abnormal Mail",
      },
    ],
    secondary: [
      { link: "guide", label: "Guide: mail app settings and changing passwords" },
      { link: "status", label: "Service status" },
    ],
    support: "Support",
  },
  pricing: {
    questions: { title: "Questions about plans and billing", all: "All help articles" },
    metaTitle: "Pricing — Abnormal",
    metaDescription:
      "Abnormal mailbox plans with live prices: mailboxes included, storage per mailbox, domains, billing period and renewal price, plus what every mailbox gets.",
    title: "Plans and pricing",
    intro: ["Choose an address and a plan.", "You can review your order before you pay."],
    pageIntro:
      "Pick a plan for yourself or your team. Check storage, domain options and renewal prices before you buy.",
    compareLink: "Compare all plans",
    loading: "Loading plans…",
    closedTitle: "No plans on sale right now",
    closedBody:
      "The shop isn't selling at the moment, so there are no prices to show. Codes you already have still work on the redeem page.",
    errorTitle: "Couldn't load the plans",
    errorBody: "Prices are read live from the shop, and it didn't answer. Try again, or open the shop directly.",
    retry: "Try again",
    shopLink: "Open the shop",
    priceNote:
      "Each plan lists the payment methods it accepts. Card subscriptions renew automatically. USDT subscriptions renew manually. Review your order before paying.",
    plan: {
      oneDay: "day",
      days: "{days} days",
      cardUnitOnce: "by card / purchase",
      cardUnitPeriod: "by card / {period}",
      cardRowPeriod: "{price} every {period}, renewing automatically",
      mailboxOne: "1 mailbox",
      mailboxes: "{count} mailboxes",
      storage: "{size} per mailbox",
      storageDefault: "Server default storage",
      storageUnavailable: "No per-mailbox quota",
      storageMixed: "Storage follows the domain you pick",
      billingOnce: "One-time purchase; mailboxes never expire",
      billingPeriod: "Subscription, every {period}",
      codeDays: "Set up within {days} days of paying",
      codeNoExpiry: "Set up whenever you like",
      choose: "Choose this plan",
      chooseAria: "Choose this plan: {name}",
      cardSeatUnitOnce: "by card / mailbox",
      cardSeatUnitPeriod: "by card / mailbox / {period}",
      usdtUnitOnce: "USDT / purchase",
      usdtUnitPeriod: "USDT / {period}",
      usdtManual: "Renew USDT subscriptions manually",
      seatUsdtUnitOnce: "USDT / mailbox",
      seatUsdtUnitPeriod: "USDT / mailbox / {period}",
      seatCardRowOnce: "{price} per mailbox",
      seatCardRowPeriod: "{price} per mailbox every {period}, renewing automatically",
      seatMailboxes: "{min} to {max}, you choose",
      seatNote: "Priced per mailbox: you choose how many in the shop, and the order total is confirmed at checkout.",
      seatUnitName: "mailbox",
      ownDomains: "Up to {count} of your own domains",
      ownDomainOne: "1 domain of your own",
      ownDomainsNone: "Not included",
    },
    compare: {
      title: "Compare plans",
      intro: "The same numbers, side by side.",
      feature: "What you get",
      rows: {
        card: "By card",
        usdt: "With USDT",
        billing: "Billing",
        renewal: "Renewal",
        mailboxes: "Mailboxes",
        storage: "Storage",
        domains: "Domains",
        ownDomains: "Your own domain",
        code: "Redeem code",
      },
      none: "Not offered",
      noRenewal: "Nothing to renew",
    },
    included: {
      title: "What every mailbox gets",
      intro:
        "The plan sets the price, the number of mailboxes and the storage. Everything below is the same for every mailbox.",
      items: [
        {
          icon: "inbox",
          title: "Storage of its own",
          description:
            "Each mailbox gets the storage its plan states as its own quota. It is not pooled with your other mailboxes.",
        },
        {
          icon: "user",
          title: "A name you choose",
          description:
            "Any free username of up to 64 characters: lowercase letters, digits, dots, hyphens and underscores, starting and ending with a letter or digit.",
        },
        {
          icon: "calendar",
          title: "Clear expiry rules",
          description:
            "One-time plans never expire. A subscription that isn't renewed keeps working through a 7-day grace period, is then suspended (it still receives mail) and kept for 30 days before it may be deleted.",
        },
        {
          icon: "globe",
          title: "Open protocols",
          description:
            "IMAP and SMTP over TLS for any mail app, CalDAV and CardDAV for calendars and contacts. Import old mail over IMAP and export folders as mbox.",
        },
        {
          icon: "laptop",
          title: "Apps everywhere",
          description:
            "Webmail in the browser, installable as an app; a desktop app for the Mac; and the mail, calendar and contacts apps already on your phone.",
        },
        {
          icon: "mail",
          title: "Attachments in webmail",
          description:
            "A message written in webmail carries up to 10 attachments, 3 MB in all. Larger files can be shared as download links.",
        },
      ],
    },
    trial: {
      title: "Try it free for {days} days",
      body: "Claim one {size} mailbox, once per verified account. No card needed and no automatic charge at the end. Upgrade within 30 days of the trial ending to keep the address and the mail.",
      defaultSize: "standard-size",
      action: "Claim it in your account",
    },
    calculator: {
      title: "Pay for the mailboxes you need",
      intro: "Pick how many, and see what each plan that fits costs in total.",
      count: "Mailboxes",
      fewer: "One mailbox fewer",
      more: "One mailbox more",
      plans: "Plans that fit",
      domain: "Domain",
      anyDomain: "Any domain",
      ownDomain: "Use my own domain",
      nearby: "Nearest available quantities",
      total: "Total",
      renewal: "Then {price}",
      usdtUnitOnce: "USDT / purchase",
      usdtUnitPeriod: "USDT / {period}",
      usdtOnce: "or {price} USDT",
      usdtPeriod: "or {price} USDT every {period}",
      estimate:
        "Worked out from the shop's current prices. The shop confirms the total before checkout, and that is what you pay.",
      checkout: "Check out in the shop",
      none: "No plan matches this selection for exactly {count} mailboxes.",
      includes: "This plan includes",
      summaryTitle: "Order estimate",
    },
    check: {
      title: "Check your address",
      hint: "See whether the name you want is free before you buy.",
      usernameLabel: "Username",
      domainLabel: "Domain",
      placeholder: "e.g. sam",
      invalid:
        "Use lowercase letters, digits and . _ - only, starting and ending with a letter or digit, with no two dots in a row and at most 64 characters.",
      checking: "Checking…",
      loading: "Loading available domains…",
      noscript:
        "Address checks need JavaScript. Open the [pricing page]({pricing}) to read the plans, or the [shop]({shop}) to buy.",
      available: "{email} is available.",
      taken: "{email} is taken. Try another one.",
      rateLimited: "Too many checks. Try again in a moment.",
      failed: "Couldn't check right now. You can still pick the name when you set the mailbox up.",
      proceed: "Get this address",
      note: "The address is yours once the mailbox is set up; until then someone else can still take it.",
    },
  },
  services: {
    products: [
      {
        icon: "mail",
        name: "Personal mailbox",
        category: "Everyday mail",
        description:
          "An @abnormalhq.com mailbox you buy and set up online, for everyday mail and signing up for the services you use.",
        tags: ["Buy online", "Self-service"],
        price: "Buy online",
        priceNote: "Live prices under Plans and prices",
        link: "shop",
        actionLabel: "Buy in the shop",
        featured: true,
      },
      {
        icon: "domain",
        name: "Domain mailbox",
        category: "Your address",
        description:
          "Addresses on a domain you own, so every message carries your name. On plans that include it, you connect the domain yourself in My account.",
        tags: ["Connect it yourself", "You publish the DNS records"],
        price: "Buy online",
        priceNote: "On plans that include your own domain",
        link: "pricing",
        actionLabel: "See which plans include it",
      },
      {
        icon: "team",
        name: "Team mailbox",
        category: "Work",
        description:
          "Mailboxes for everyone on the team: on plans sold per mailbox you choose how many, add more any time and remove some at renewal.",
        tags: ["Priced per mailbox", "Add or remove seats"],
        price: "Buy online",
        priceNote: "On plans sold per mailbox",
        link: "pricing",
        actionLabel: "See team plans",
      },
      {
        icon: "setup",
        name: "Mailbox setup",
        category: "Support",
        description: "Help with sending and receiving settings and mail apps, so email fits into your day.",
        tags: ["Setup help", "How-to guidance"],
        price: "",
        priceNote: "Quoted by scope",
      },
    ],
    consultAria: "Ask about this: {name}",
  },
  faq: {
    title: "Before you sign up",
    description: "Have a question about your setup?",
    contact: "Ask us",
    help: "Visit the help center",
    items: [
      {
        question: "Do I need both Mail and Doppel?",
        answer:
          "You can use either product on its own. Mail plans and Doppel worker licenses are purchased separately. You can link a mailbox you have access to when you create a Doppel identity. This does not sign you in to Mail or give the worker access to your inbox.",
      },
      {
        question: "Can I use Doppel without a connection to the console?",
        answer:
          "Activate your installation online first. You can then open a temporary browser window for manual use with a cached license for up to 24 hours, limited by your remaining plan time. Tasks, API access and cloud backup require a console connection. The site you visit may still need internet access.",
      },
      {
        question: "Can Doppel remember a website sign-in?",
        answer:
          "Yes, if the site allows it. Choose an identity and sign in yourself on its device. That browser profile can keep the session until the website expires it. Choose a temporary session to start fresh.",
      },
      {
        question: "Can I move an identity to another device?",
        answer:
          "Profiles stay on the device by default. Optional encrypted cloud backup saves the identity’s session and site data. It excludes saved passwords, extensions and cache. Run a task and check the backup time before switching to a compatible worker with the same key. We cannot recover a lost key. Some sites will ask you to sign in again.",
      },
      {
        question: "Which email addresses can I choose?",
        answer:
          "Choose an available name at @abnormalhq.com. You can check it beside the plans above. The address becomes yours when you finish setting up the mailbox.",
      },
      {
        question: "How do I open my first mailbox?",
        answer:
          "Pick a plan, create an account with an email you already use, and confirm that email. After payment, open My mailboxes in My account to choose an address and set its password.",
      },
      {
        question: "I have a code. Where do I use it?",
        answer:
          "Open the Log in menu and choose “I have a code”. Enter the code, pick an available address and set a password. Older codes keep the domain options they came with.",
      },
      {
        question: "Where do I sign in and manage my order?",
        answer:
          "Choose “Log in to Abnormal Mail” to read mail with your full address and mailbox password. Existing @abnormal.bid addresses still work. Choose “My account” to manage orders, passwords and renewals with the email you used at checkout.",
      },
      {
        question: "Can I add a team or use my own domain?",
        answer:
          "Check the pricing page for plans that support multiple mailboxes or custom domains. With an eligible plan you can add seats or connect a domain in My account. We’ll show you the DNS records to add.",
      },
      {
        question: "How can I keep my address and messages private?",
        answer:
          "Create a masked address for each website. Messages reach your inbox until you turn off that address. For sensitive messages, you can turn on OpenPGP encryption when you and your recipient both have keys.",
      },
      {
        question: "What if I can’t send or receive mail?",
        answer:
          "Check the service status at the bottom of this page. If you still need help, tell support what happened and include your mailbox address or order number. Keep passwords, verification codes and payment details private.",
      },
    ],
  },
  docs: {
    metaTitle: "Documentation — Abnormal",
    metaDescription:
      "Documentation for Abnormal: set up a mailbox and mail apps, use your own domain, connect an AI agent over MCP or the API, and run browser tasks with Doppel. Every page is also plain Markdown.",
    navLabel: "Docs",
    navTitle: "Documentation",
    menu: "Browse the docs",
    home: "Docs home",
    groups: { start: "Get started", agents: "For AI agents", doppel: "Doppel", build: "Build", trust: "Security" },
    external: { api: "API and SDKs", mcp: "MCP server", mailboxes: "Agent mailboxes", workers: "Doppel worker API" },
    setupTabs: "Ways to connect an agent",
    page: {
      markdown: "View as Markdown",
      copy: "Copy link for an agent",
      copied: "Link copied",
      failed: "Couldn't copy the link",
    },
    search: {
      open: "Search",
      title: "Search the docs",
      placeholder: "Search: Outlook, own domain, MCP…",
      loading: "Loading the search…",
      error: "The search couldn't load. Close it and try again.",
      empty: "Nothing matches that. Try another word.",
      start: "Type to search every page.",
      close: "Close search",
    },
  },
  help: {
    metaTitle: "Help center — Abnormal",
    metaDescription:
      "Help for Abnormal mailboxes: getting started, setting up Apple Mail, Outlook, Thunderbird and Android, two-step verification, importing mail, labels and filters, the calendar, renewals, discount codes and deleting a mailbox.",
    navLabel: "Help center",
    title: "Find your answer",
    intro:
      "Step-by-step answers for setting up, using and managing your mailbox. Search by what you want to do, or browse by topic.",
    search: {
      label: "Search the help articles",
      placeholder: "Search: Outlook, import, two-step…",
      resultsOne: "1 article",
      results: "{count} articles",
      empty: "No article matches that. Try another word, or write to support.",
      clear: "Clear search",
    },
    breadcrumbLabel: "Breadcrumb",
    home: "Home",
    tocLabel: "On this page",
    ask: {
      title: "Can't find it here?",
      body: "Write to us and we'll help directly. Include your mailbox address or order number, never a password.",
    },
    wrong: {
      title: "Not the article you were looking for?",
      body: "Go back to the help center and search again, or write to us and we'll help directly. Include your mailbox address or order number, never a password.",
      index: "Browse all help articles",
      contact: "Email support",
    },
    related: "More in {topic}",
  },
  compare: {
    metaTitle: "How Abnormal Mail compares — Abnormal",
    metaDescription:
      "Abnormal Mail next to Gmail, Outlook.com, iCloud Mail, Proton Mail and Fastmail, feature by feature: storage, free plans, ads, own domains, masked addresses, end-to-end encryption, mail apps, calendar sync, apps and attachments, with each provider's own pages as sources.",
    navLabel: "Compare",
    reviewedLabel: "Last checked",
    selectService: "Compare Abnormal Mail with",
    allServices: "All services",
    legendLabel: "What the marks mean",
    legend: {
      yes: "Included in the plan shown",
      partial: "Only on a paid plan or edition, or with the limit the cell names",
      no: "Not offered, or not built in",
    },
    buy: "Buy a mailbox",
    pricingLink: "See plans and prices",
  },
  security: {
    metaTitle: "Security and privacy — Abnormal",
    metaDescription:
      "How Abnormal protects mailboxes: encryption in transit, optional OpenPGP end-to-end encryption, passkeys, two-step verification and app passwords, masked addresses, phishing warnings and virus scanning, what is stored encrypted, what is not offered (no zero-access encryption), where data is processed, and how to report a vulnerability.",
    navLabel: "Security and privacy",
    reviewedLabel: "Last reviewed",
    policyLink: "Read the Privacy Policy",
    helpLink: "Go to the help center",
  },
  doppel: {
    metaTitle: "Doppel — Browser automation for multiple identities",
    title: "A browser profile for each identity",
    lead: "Run browser tasks on your own device. Choose an identity to reuse its settings and any sign-in the site remembers. Choose a temporary session to start fresh.",
    plans: "Plans",
    plansMetaTitle: "Doppel plans and prices — Abnormal",
    downloads: "Downloads",
    downloadsMetaTitle: "Download Doppel — Abnormal",
    guide: "Read the setup guide",
    agent:
      "The Doppel Worker plugin for Codex and Claude Code runs the browser-tasks skill over MCP. API and agent access to each identity is off until you enable it.",
    agentGuide: "Install from the plugin marketplace",
    pairing: {
      title: "One event, two identities",
      body: "Create speaker and attendee identities to test both signup forms. You can link each to a different Mail mailbox and check the confirmations there yourself. Linking a mailbox gives the worker no access to its messages.",
      manage: "Manage identities",
      action: "Explore Abnormal Mail",
    },
    activate: "Activate a code",
    billing:
      "Pay once for 30 days. Your license activates on the signed-in account in the selected workspace. To prevent misuse, Solo and Team start with Standard site access. Check the console for the current list of blocked domains.",
    period: "per 30 days",
    checkout: { solo: "Choose Solo", team: "Choose Team" },
    capacity: { solo: "Up to 5 workers", team: "Up to 20 workers" },
    closed: "Checkout is unavailable. You can still redeem an activation code in the console.",
    unavailable: "We couldn’t load current prices or downloads. Check availability in the console.",
    setup:
      "Download the worker and matching closed-source kernel. Check both SHA-256 hashes before installing. Downloads are public. The commercial kernel requires a signed license for this installation.",
    empty: "No download packages are listed yet.",
    download: "Download",
    platforms: {
      worker: "Worker · Node.js 26.12+",
      "mac-arm64": "Kernel · macOS on Apple silicon",
      "linux-arm64": "Kernel · Linux arm64",
      "linux-x64": "Kernel · Linux x64",
      "windows-arm64": "Kernel · Windows arm64",
      "windows-x64": "Kernel · Windows x64",
    },
    sample: {
      title: "Speaker signup example",
      open: "Open",
      fill: "Email",
      click: "Click",
      extract: "Extract",
      result: "Result",
      confirmation: "Application received",
    },
    details: [
      {
        title: "Connect a device",
        body: "Install Doppel Worker 0.5.0 or later and the matching kernel. Set the device token, kernel path and allowed sites. The first online launch binds this installation to your registration.",
      },
      {
        title: "Set up an identity",
        body: "Select a worker and save the viewport, language, time zone, timeout and headless setting. Tasks for this identity use those settings.",
      },
      {
        title: "Sign in on the device",
        body: "Open the site, sign in yourself and close the window within 10 minutes. The profile stays on this device unless you enable encrypted cloud backup.",
      },
    ],
  },
  developers: {
    navLabel: "Developers",
  },
  claude: {
    metaTitle: "Abnormal Mail connector for Claude — Abnormal",
    metaDescription:
      "Connect Claude to the Abnormal admin console: requirements, how to connect in Claude and Claude Code, the access you approve, the tools by resource, how to disconnect, security and data, and troubleshooting.",
    navLabel: "Claude connector",
    reviewedLabel: "Last updated",
    policyLink: "Read the Privacy Policy",
    securityLink: "Security and privacy overview",
  },
  closing: {
    titleLines: ["Less noise,", "more room to focus"],
    body: "Create an account, pick a plan, set mailboxes up in your account once paid and start sending right away. Buying for a team or using your own domain works the same way on plans that include it. Want help setting up? Let's talk.",
    buy: "Buy a mailbox",
    custom: "Ask for setup help",
  },
  serviceStatus: {
    states: { up: "All systems operational", down: "Partial outage", maintenance: "Under maintenance" },
    uptime: "{percent}% uptime over the last {days} days",
    label: "Service status",
  },
  footer: {
    backToTop: "Back to top",
    productLabel: "Products",
    supportLabel: "Support",
    contactLabel: "Contact",
    productLinks: [
      { link: "mail", label: "Mail" },
      { link: "doppel", label: "Doppel" },
      { link: "shop", label: "Buy a mailbox" },
      { link: "pricing", label: "Pricing" },
      { link: "compare", label: "Compare" },
      { link: "redeem", label: "Redeem" },
      { link: "webmail", label: "Abnormal Mail" },
      { link: "guide", label: "Guide" },
      { link: "developers", label: "Developers" },
    ],
    supportLinks: [
      { link: "docs", label: "Documentation" },
      { link: "help", label: "Help center" },
      { link: "account", label: "My account" },
      { link: "register", label: "Create an account" },
      { link: "status", label: "Service status" },
      { link: "security", label: "Security and privacy" },
      { link: "claude", label: "Claude connector" },
    ],
    faq: "FAQ",
    emailAria: "Support email: {email}",
    copyright: "© <year></year> Abnormal.",
    legalLabel: "Legal",
  },
  legalPages: [
    { path: "/privacy/", label: "Privacy Policy" },
    { path: "/terms/", label: "Terms of Service" },
  ],
  download: {
    metaTitle: "Download the desktop app — Abnormal",
    metaDescription: "The Abnormal Mail desktop app for the Mac: read, search, reply and send, in sync with webmail.",
    navLabel: "Desktop app",
    title: "Your mail on the desktop",
    intro:
      "A native app for the Mac. Sign in with your mailbox address and password; folders, read state and stars stay in sync with webmail.",
    macos: {
      name: "macOS",
      requirement: "macOS 11 or later, for Apple silicon and Intel.",
      download: "Download .dmg",
      brewLabel: "Or install with Homebrew:",
      firstLaunch:
        "The app is not signed yet. The first time you open it, go to System Settings › Privacy & Security and click Open Anyway.",
    },
    signInTitle: "Sign in",
    signInSteps: [
      "Server: the same server address mail clients use, shown when your mailbox is set up and in the guide.",
      "Email address: your full mailbox address.",
      "Password: the mailbox's own password, the same one IMAP / SMTP clients use.",
    ],
    checksums: "Version and SHA-256 checksums",
    currentLabel: "Current version",
    releasedLabel: "Released",
    historyTitle: "Previous versions",
    historyIntro: "Earlier releases stay available, in case you need to go back to one.",
    historyEmpty: "No previous versions yet: this is the first release.",
    historyChecksums: "SHA-256",
    copyCommand: "Copy",
    copiedCommand: "Copied",
    copyFailed: "Your browser didn't allow copying. Select the command and copy it yourself.",
    forThisComputer: "For this computer",
    phone: {
      title: "On a phone or tablet?",
      body: "The desktop app runs on computers. On this device, read your mail in Abnormal Mail in your browser, or add the mailbox to the mail app you already have.",
      webmail: "Open Abnormal Mail",
      apps: "Set up a mail app",
    },
    otherComputer: {
      title: "Not on a Mac?",
      body: "The desktop app is made for the Mac. On this computer, read your mail in Abnormal Mail in your browser, or add the mailbox to the mail app you already use.",
      webmail: "Open Abnormal Mail",
      apps: "Set up a mail app",
    },
    historyMore: "Show {count} earlier versions",
    webmailNote: "Rather not install anything?",
    webmailLink: "Use Abnormal Mail in your browser",
  },
  inquiry: {
    kicker: "Let's get you started",
    close: "Close",
    title: "Start with what you need",
    description: [
      "Pick a service, describe what you need, then get in touch.",
      "Plans, pricing and setup are confirmed before you pay.",
    ],
    productLabel: "Service",
    durationLabel: "Term",
    durations: ["1 month", "3 months", "6 months", "12 months", "Not sure yet"],
    otherProduct: "Something else",
    undecidedProduct: "Not sure yet",
    undecidedLabel: "Not sure yet, I'd like to ask first",
    notesLabel: "What you need from Mail",
    optional: "Optional",
    notesPlaceholder:
      "For example: 3 mailboxes on my own domain, with mail on my phone and laptop. Never include passwords or codes.",
    previewLabel: "Your message",
    copy: "Copy message",
    note: "This dialog only helps you write your request. It doesn't place an order or charge you.",
    legal:
      "Requests and services are covered by the <termsLink>{terms}</termsLink> and <privacyLink>{privacy}</privacyLink>.",
    newWindow: " (opens in a new window)",
    copied: "Copied. Paste it into a message to us.",
    copyFailed: "Couldn't copy automatically. Select the text above and copy it.",
  },
  legal: {
    effective: "Effective",
    updated: "Last updated",
    tocLabel: "Contents",
    tocHint: "On this page",
    highlights: "At a glance",
    highlightsNote: "This summary is for convenience; the full text below governs.",
    contactTitle: "Contact us",
    contactBody:
      "If you have questions about this {title}, or want to access, correct or delete your information, contact us below. Tell us what you need and include any order details; never send passwords, verification codes or card details.",
    contactPending: "Contact channels are coming soon and will be listed here.",
    contactLabels: { email: "Email", wechat: "WeChat", telegram: "Telegram" },
    colon: ": ",
    relatedLabel: "Related pages",
    seeAlso: "See also: {label}",
    backHome: "Back to home",
  },
};
