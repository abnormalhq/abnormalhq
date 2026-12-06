import type { CopyMessages } from "./types.ts";

export const en: CopyMessages = {
  htmlLang: "en",
  ogLocale: "en_US",
  dot: ".",
  space: " ",
  meta: {
    title: "Abnormal — Useful tools, simpler days",
    description:
      "Meet Abnormal Mail for email, calendars and contacts: a quiet mailbox in your own name, on the web, the desktop and the mail apps you already use.",
    socialTitle: "Abnormal — Useful tools, simpler days.",
    socialDescription: "Mail, calendars, contacts and more, designed to make everyday life and work simpler.",
    socialImageAlt: "Abnormal: useful tools, simpler days.",
  },
  skipLink: "Skip to main content",
  brandLabel: "Abnormal home",
  langToggle: { label: "中", aria: "切换到中文" },
  header: {
    navLabel: "Main navigation",
    mobileNavLabel: "Mobile navigation",
    nav: [
      { anchor: "mail", label: "Mail", mega: true },
      { path: "/pricing/", label: "Pricing" },
      { path: "/download/", label: "Download" },
      { path: "/help/", label: "Help" },
    ],
    openMenu: "Open menu",
    closeMenu: "Close menu",
    login: "Log in",
    account: "My account",
    buy: "Buy a mailbox",
    haveCode: "I have a code",
    loginWebmail: "Log in to Abnormal Mail",
  },
  theme: {
    ariaTemplate: "Change theme, currently {label}",
    titleTemplate: "Theme: {label}",
    options: { system: "System", light: "Light", dark: "Dark" },
    defaultMark: "Default",
  },
  hero: {
    eyebrow: "Useful tools, simpler days",
    mail: {
      tab: "Mail",
      titleLines: ["A mailbox", "in your own name"],
      description:
        "An @abnormalhq.com address with a calendar, contacts and end-to-end encryption when you want it. Use it on the web, on your desktop and in the mail apps you already have.",
      buy: "Buy a mailbox",
      explore: "Try the demo",
      fact: "Try a 1 GB mailbox free for 7 days. No card needed.",
    },
    loginPrompt: "Have an account?",
    loginLink: "Manage your mailboxes",
    webmailLink: "Log in to Abnormal Mail",
  },
  products: {
    title: "Products",
    eyebrow: "Our products",
    items: [
      {
        name: "Mail",
        description:
          "A calm home for your mail, calendar and contacts. One address for everyday life, a team or your own domain.",
        note: "Browser, desktop and your favourite mail client.",
        action: "Explore Mail",
        link: "mail",
      },
    ],
    principle: "Different tools. The same care for the everyday.",
    status: "Mail service status",
  },
  video: {
    title: "Watch a short video",
    description:
      "A short film about the Abnormal email service: a mailbox that just works, for everyday life and for work.",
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
      "The film has background music and no voice.",
      "Opening: the Abnormal mark and the line “Useful tools, simpler days.”",
      "The title “A mailbox in your own name”: An @abnormalhq.com address with a calendar, contacts and end-to-end encryption when you want it. Use it on the web, on your desktop and in the mail apps you already have. Buttons “Buy a mailbox” and “Try the demo”, and the line “Try a 1 GB mailbox free for 7 days. No card needed.” Beside it, “Check your address”: the name maya is typed in, and maya@abnormalhq.com is available.",
      "Everything a mailbox should do, shown on an inbox one feature at a time. Split inbox: primary mail, newsletters and notifications sort themselves. Calendar and contacts: answer invitations right in the message, in sync with your phone (an invitation to the launch review). Undo and schedule sends: take a message back, or have it go out tomorrow morning (message sent, undo, scheduled for tomorrow 09:00). Fast search: searches every folder and highlights the matches (from:maya launch finds Maya Chen's launch plan).",
      "Four steps to your mailbox: create an account with an email and a password; choose a plan, how many mailboxes, and pay online; set up mailboxes, choosing a username and a password; sign in and send, in webmail or the mail app you already use.",
      "Private and protected out of the box: private keys stay in your browser, masked addresses isolate every sign-up, and lookalike senders are flagged before you reply.",
      "Closing: “Less noise, more room to focus”, buttons “Buy a mailbox” and “Ask for setup help”, the Abnormal mark and the address abnormalhq.com.",
    ],
  },
  screens: {
    inbox: {
      title: "Inbox",
      description:
        "Primary mail, newsletters and notifications sort themselves, labels stand out, and the sender's history sits beside the message.",
      alt: "The webmail inbox: folders and labels on the left, mail grouped by day in the middle, and a labelled message open on the right.",
    },
    calendar: {
      title: "Calendar",
      description:
        "A calendar built into Abnormal Mail: answer invitations right in the message, and sync it to your phone and computer.",
      alt: "Abnormal Mail's calendar week view: meetings, a lunch and a flight across the week.",
    },
    phone: {
      title: "On your phone",
      description: "Just as easy in a phone's browser, and it can go on your home screen to open like an app.",
      alt: "Abnormal Mail's inbox on a phone, with Mail, Later, Calendar and Contacts along the bottom.",
    },
  },
  demo: {
    title: "Try a sample mailbox",
    description:
      "This is the real Abnormal Mail with a sample mailbox: open mail, star, archive, filter by category and label, search, reply, or look at the calendar.",
    label: "Interactive Abnormal Mail demo",
    loading: "Loading the demo…",
    slow: "Still loading: on a slow connection this can take a while.",
    open: "Open it in a new tab",
  },
  features: {
    title: "Everything a mailbox should do",
    intro: [
      "Sorting, calendars, encryption, privacy and moving in:",
      "all there in Abnormal Mail the day you activate.",
    ],
    items: [
      {
        icon: "inbox",
        title: "Split inbox",
        description:
          "Primary mail, newsletters and notifications sort themselves, each with its own unread count; add splits of your own by sender or keyword.",
      },
      {
        icon: "undo",
        title: "Undo and schedule sends",
        description:
          "Take a message back for a few seconds after sending, or have it go out tomorrow morning. The mail server holds it, so closing the tab changes nothing.",
      },
      {
        icon: "calendar",
        title: "Calendar and contacts",
        description:
          "Abnormal Mail has a calendar and an address book built in, with invitations answered right in the message; CalDAV and CardDAV sync them to your phone and computer.",
      },
      {
        icon: "search",
        title: "Fast search",
        description:
          "Searches every folder by default and highlights the matches; narrow it in one go with from:, subject:, has:attachment and more.",
      },
      {
        icon: "alert",
        title: "Phishing warnings",
        description:
          "Impersonated senders, lookalike domains and failed sender checks get a warning above the message; incoming attachments are scanned for viruses first.",
      },
      {
        icon: "key",
        title: "Passkeys and two-step verification",
        description:
          "Sign in to webmail with a passkey, no address or password to type; or add a code on top of your password. Mail apps get app passwords of their own, which you can revoke if a device goes missing.",
      },
      {
        icon: "import",
        title: "Move in, take it with you",
        description:
          "Import old mail from Gmail, QQ Mail, 163 or any IMAP mailbox, paused and resumed as you like; export folders as mbox whenever you want.",
      },
      {
        icon: "filter",
        title: "Rules and auto-reply",
        description:
          "File, flag or forward mail by sender, subject, attachments and more; turn on an auto-reply for time off, and block senders you never want to hear from.",
      },
      {
        icon: "install",
        title: "Install it as an app",
        description:
          "Add Abnormal Mail to your desktop or home screen and open it like an app; mail it has saved stays readable offline.",
      },
      {
        icon: "lock",
        title: "End-to-end encryption",
        description:
          "Encrypt and sign mail with OpenPGP, and decrypt and verify encrypted mail you receive. It happens in your browser: the private key stays with you, and the server only holds ciphertext.",
      },
      {
        icon: "mask",
        title: "Masked addresses",
        description:
          "Give a website or a stranger a random address instead of your own. Mail to it lands in your inbox and you can reply from it; when it starts getting spam, you know who leaked it and switch it off.",
      },
      {
        icon: "spark",
        title: "AI summaries, translation and writing",
        description:
          "Summarize a long conversation, translate a message in another language, or have AI draft or polish a reply. Content goes to the model provider only when these features are used.",
      },
    ],
    samples: {
      inboxTabs: ["Primary", "Newsletters", "Notifications"],
      sent: "Message sent",
      undo: "Undo",
      scheduled: "Scheduled: tomorrow 09:00",
      suspicious: "This sender's domain looks like one you write to often. Take care.",
      rule: "From contains newsletter → Newsletters",
      install: "Add to Home Screen",
      encrypted: "Encrypted · Signature valid",
      masked: ["k7mq4xr2tw9hna@abnormalhq.com", "Turn off"],
      ai: ["Summarize", "Translate", "Suggest replies"],
      invite: ["Invitation: Launch review · Wed 10:00", "Accept", "Decline"],
      weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      events: [
        { title: "Weekly sync", day: 0, start: 9, end: 10, location: "" },
        { title: "Coffee with Jonas", day: 0, start: 16, end: 17, location: "" },
        { title: "Design critique", day: 1, start: 14, end: 16, location: "" },
        { title: "Yoga", day: 1, start: 19, end: 20, location: "" },
        { title: "Launch review", day: 2, start: 10, end: 11, location: "Room 4" },
        { title: "Book club", day: 2, start: 19, end: 21, location: "" },
        { title: "Launch day 🚀", day: 3, start: 9, end: 10, location: "" },
        { title: "Lunch with Maya", day: 3, start: 12, end: 13, location: "" },
        { title: "Customer call", day: 3, start: 15, end: 16, location: "" },
        { title: "Quarterly planning", day: 4, start: 13, end: 15, location: "" },
        { title: "Flight to Lisbon", day: 4, start: 18, end: 21, location: "" },
      ],
      searchHits: "14 matches",
      maskedRestore: "Restore",
      encryptionSpec: "OpenPGP",
      passkeyReady: "Passkey ready",
      importFrom: "Import from",
      importReady: "Ready",
    },
    privacy: {
      title: "Private and protected out of the box",
      intro:
        "Private keys stay in your browser, masked addresses isolate every sign-up, and lookalike senders are flagged before you reply.",
      items: [
        {
          title: "Your keys stay yours",
          description: "OpenPGP keys are made and kept in your browser; the server only ever holds ciphertext.",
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
      heading: "Bring your mail, then work faster",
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
    compareLink: "See how it compares with Gmail, Outlook and others",
    platformsTitle: "Use it anywhere",
    platformsIntro:
      "Abnormal Mail in the browser, the desktop app and your phone's own mail app all open the same mailbox.",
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
        description:
          "Native apps for macOS, Windows and Linux, with folders, read state and stars in sync with webmail.",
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
          "Pick a plan and pay with Linux DO Credit or card. Once payment is confirmed, the order and its redeem code join your account.",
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
    title: "Plans and prices",
    intro: ["Read live from the shop:", "what you see here is what you pay."],
    pageIntro:
      "Every plan on sale, with its price, mailboxes, storage and renewal terms. The numbers are read from the shop as this page loads, so they are the ones you pay at checkout.",
    compareLink: "Compare plans in detail",
    loading: "Loading plans…",
    closedTitle: "No plans on sale right now",
    closedBody:
      "The shop isn't selling at the moment, so there are no prices to show. Codes you already have still work on the redeem page.",
    errorTitle: "Couldn't load the plans",
    errorBody: "Prices are read live from the shop, and it didn't answer. Try again, or open the shop directly.",
    retry: "Try again",
    shopLink: "Open the shop",
    priceNote:
      "Prices are in LDC (Linux DO Credit); plans that take cards show the card price too. You review the order before paying, and nothing is charged until you do.",
    plan: {
      oneDay: "day",
      days: "{days} days",
      unitOnce: "LDC / purchase",
      unitPeriod: "LDC / {period}",
      cardUnitOnce: "by card / purchase",
      cardUnitPeriod: "by card / {period}",
      discount: "{percent}% off",
      originalPrice: "Original price",
      cardOnce: "or {price} by card",
      cardPeriod: "or {price} every {period} by card, renewing automatically",
      cardRowPeriod: "{price} every {period}, renewing automatically",
      mailboxOne: "1 mailbox",
      mailboxes: "{count} mailboxes",
      storage: "{size} per mailbox",
      storageDefault: "Server default storage",
      storageUnavailable: "No per-mailbox quota",
      storageMixed: "Storage follows the domain you pick",
      billingOnce: "One-time purchase; mailboxes never expire",
      billingPeriod: "Subscription, every {period}",
      renewAt: "{price} LDC every {period}",
      codeDays: "Set up within {days} days of paying",
      codeNoExpiry: "Set up whenever you like",
      choose: "Choose this plan",
      chooseAria: "Choose this plan: {name}",
      seatUnitOnce: "LDC / mailbox",
      seatUnitPeriod: "LDC / mailbox / {period}",
      cardSeatUnitOnce: "by card / mailbox",
      cardSeatUnitPeriod: "by card / mailbox / {period}",
      usdtUnitOnce: "USDT / purchase",
      usdtUnitPeriod: "USDT / {period}",
      seatUsdtUnitOnce: "USDT / mailbox",
      seatUsdtUnitPeriod: "USDT / mailbox / {period}",
      seatCardOnce: "or {price} per mailbox by card",
      seatCardPeriod: "or {price} per mailbox every {period} by card, renewing automatically",
      seatCardRowOnce: "{price} per mailbox",
      seatCardRowPeriod: "{price} per mailbox every {period}, renewing automatically",
      seatRenewAt: "{price} LDC per mailbox every {period}",
      seatMailboxes: "{min} to {max}, you choose",
      seatNote: "Priced per mailbox: you choose how many in the shop, and the order total is confirmed at checkout.",
      seatDiscountNote: "The {percent}% discount is taken off the order total and rounded once.",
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
        price: "Price",
        card: "By card",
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
            "Webmail in the browser, installable as an app; desktop apps for macOS, Windows and Linux; and the mail, calendar and contacts apps already on your phone.",
        },
        {
          icon: "mail",
          title: "Attachments in webmail",
          description:
            "A message written in webmail carries up to 10 attachments, 3 MB in all. Larger files can be shared as download links.",
        },
      ],
    },
    plansTitle: "Every plan",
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
      total: "Total",
      renewal: "Then {price}",
      usdtUnitOnce: "USDT / purchase",
      usdtUnitPeriod: "USDT / {period}",
      usdtOnce: "or {price} USDT",
      usdtPeriod: "or {price} USDT every {period}",
      estimate:
        "Worked out from the shop's current prices. The shop confirms the total before checkout, and that is what you pay.",
      checkout: "Check out in the shop",
      none: "No plan sells exactly {count} mailboxes. Try another number, or ask us for a custom plan.",
      includes: "This plan includes",
      summaryTitle: "Order estimate",
    },
    check: {
      title: "Check your address",
      hint: "See whether the name you want is free before you buy.",
      usernameLabel: "Username",
      domainLabel: "Domain",
      placeholder: "yourname",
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
    title: "Questions, answered",
    description: "What's worth knowing before you start.",
    contact: "Something else? Ask us",
    help: "More answers in the help center",
    items: [
      {
        question: "What does Abnormal offer?",
        answer:
          "@abnormalhq.com mailboxes: buy them in the shop, set them up in your account, and read and send in webmail or the mail app you already use. Plans sold per mailbox cover a team, and some take your own domain; for setup help, ask us.",
      },
      {
        question: "How do I buy and set up a mailbox?",
        answer:
          "Create an account with your email and a password, and confirm it from the email we send. Pick a plan in the shop and pay with Linux DO Credit or card; once paid, the order and its code join your account. Set a mailbox up under My account, My mailboxes, or give the code to someone to enter on the redeem page. Codes issued earlier keep their original domains.",
      },
      {
        question: "Where do I sign in afterwards?",
        answer:
          "Abnormal Mail is at webmail.abnormalhq.com: sign in with your full address and the password you set. Existing @abnormal.bid mailboxes keep signing in with their original address. For a mail app on your phone or computer, the server settings are in your redeem result and the guide.",
      },
      {
        question: "Where do I manage mailboxes, orders and renewals?",
        answer:
          "All in My account: set up mailboxes, reset their passwords, disable or delete them, see orders and codes, renew, and manage card subscriptions (change the card or stop renewing). Forgot your account password? Use “Forgot your password? Reset it” on the sign-in page. With a Google account linked there (a matching Gmail or Workspace address links itself), “Continue with Google” signs you in too.",
      },
      {
        question: "Can I use my own domain or set up mailboxes for a team?",
        answer:
          "Yes, when a plan on sale offers it. A plan sold per mailbox lets you pick how many to buy, add seats later and drop them at renewal. With a plan that includes your own domain, connect it under My account: prove it is yours with a DNS record and publish the mail records we list; we normally review new domains before they go live. The pricing page shows which plans include what, and the help center walks through both. For a hand with setup, ask us, but never send passwords, codes or payment details.",
      },
      {
        question: "Can mail be encrypted, and can I avoid handing out my real address?",
        answer:
          "Yes. Webmail supports OpenPGP end-to-end encryption: generate or import a key under Settings, Security, then turn on Encrypt when you write to someone who has a key too. Messages are encrypted in your browser and the server holds only ciphertext; the Security and privacy page sets out what this does and does not protect. To keep your real address from a website, create a masked address: mail to it lands in your inbox, and you can switch it off any time.",
      },
      {
        question: "What if something goes wrong?",
        answer:
          "If mail isn't coming or going, check the service status page first for outages or maintenance. For anything else, write to support and include your email address or order number so we can help faster.",
      },
    ],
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
    tagline: "Useful tools, simpler days.",
    productLabel: "Mail",
    supportLabel: "Support",
    contactLabel: "Contact",
    productLinks: [
      { link: "shop", label: "Buy a mailbox" },
      { link: "pricing", label: "Pricing" },
      { link: "compare", label: "Compare" },
      { link: "redeem", label: "Redeem" },
      { link: "webmail", label: "Abnormal Mail" },
      { link: "guide", label: "Guide" },
      { link: "developers", label: "Developers" },
    ],
    supportLinks: [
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
    metaDescription:
      "The Abnormal Mail desktop app for macOS, Windows and Linux: read, search, reply and send, in sync with webmail.",
    navLabel: "Desktop app",
    title: "Your mail on the desktop",
    intro:
      "A native app for macOS and Windows. Sign in with your mailbox address and password; folders, read state and stars stay in sync with webmail.",
    introWithLinux:
      "A native app for macOS, Windows and Linux. Sign in with your mailbox address and password; folders, read state and stars stay in sync with webmail.",
    macos: {
      name: "macOS",
      requirement: "macOS 11 or later, for Apple silicon and Intel.",
      download: "Download .dmg",
      brewLabel: "Or install with Homebrew:",
      firstLaunch:
        "The app is not signed yet. The first time you open it, go to System Settings › Privacy & Security and click Open Anyway.",
    },
    windows: {
      name: "Windows",
      requirement:
        "Windows 10 or 11 (64-bit, x64 or Arm). Installs for the current user, no administrator rights needed.",
      download: "Download the installer",
      armDownload: "On an Arm PC (such as a Snapdragon laptop)? Get the Arm version",
      firstLaunch: "The installer is not signed yet. If SmartScreen appears, click More info, then Run anyway.",
    },
    linux: {
      name: "Linux",
      requirement: "Debian, Ubuntu and their relatives (64-bit, x64 or Arm).",
      download: "Download .deb",
      armDownload: "On an Arm machine? Get the Arm version",
      installLabel: "Install it with apt, from the folder you downloaded it to:",
      note: "The package brings in WebKitGTK and the other libraries it needs. On other distributions, you can build the app from source.",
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
