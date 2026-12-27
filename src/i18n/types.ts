import type { LinkKey } from "~/data/site.ts";
import type { Template } from "~/i18n/template.ts";
import type { MessageTree } from "./message-types.ts";

/** Icon names the Icon component supports; the entry and process icons in the copy are chosen from these. */
export type IconName =
  | "arrow"
  | "up-right"
  | "download"
  | "check"
  | "plus"
  | "close"
  | "menu"
  | "shield"
  | "chat"
  | "spark"
  | "copy"
  | "sun"
  | "moon"
  | "monitor"
  | "cart"
  | "ticket"
  | "mail"
  | "book"
  | "user"
  | "inbox"
  | "undo"
  | "calendar"
  | "search"
  | "alert"
  | "key"
  | "import"
  | "filter"
  | "install"
  | "globe"
  | "laptop"
  | "phone"
  | "lock"
  | "mask"
  | "minus";

/** Icon of a service card, drawn by ProductCard from this key; independent of the card's position in the list. */
type ProductIcon = "mail" | "domain" | "team" | "setup";

interface Product {
  icon: ProductIcon;
  name: string;
  category: string;
  description: string;
  tags: readonly string[];
  /** Price; when empty, services.priceFallback ("On request") is shown. */
  price: string;
  priceNote: string;
  /** External entry: when set, the card button goes straight there (e.g. the shop); otherwise it opens the inquiry dialog. */
  link?: LinkKey;
  actionLabel?: string;
  featured?: boolean;
}

interface LinkItem {
  link: LinkKey;
  label: string;
}

/** One screenshot of the screenshots section: its caption and the picture's text alternative. */
interface ScreenCopy {
  title: string;
  description: string;
  /** What the picture shows, for screen readers and when it does not load. */
  alt: string;
}

/**
 * All copy for one language. External addresses are written only as LinkKey; linksFor(lang) turns them into that language's pages.
 * The inquiry form renders its English kicker with lang="en" in both languages.
 */
export interface Copy {
  /** <html lang> and hreflang. */
  htmlLang: string;
  ogLocale: string;
  /** The full stop at the end of Chinese headings is the full-width ideographic full stop (U+3002), in English ".". */
  dot: string;
  /** Separator between the two lines of a heading that wraps only at some widths: Chinese needs no space, English needs one. */
  space: string;
  meta: {
    title: string;
    description: string;
    socialTitle: string;
    socialDescription: string;
    /** Alt text for the social card image (public/og/). */
    socialImageAlt: string;
  };
  skipLink: string;
  brandLabel: string;
  langToggle: { label: string; aria: string };
  header: {
    navLabel: string;
    mobileNavLabel: string;
    /** Every entry is a page (path, without the language prefix), never a section of one: four to six short labels. */
    nav: readonly { path: string; label: string }[];
    openMenu: string;
    closeMenu: string;
    login: string;
    /** Buyer account (the storefront's /shop/account/): sign up, sign in, manage mailboxes and orders. */
    account: string;
    buy: string;
    console: string;
    haveCode: string;
    loginWebmail: string;
    /** The sign-in menu distinguishes the buyer account from Webmail. */
    accountNote: string;
    webmailNote: string;
  };
  theme: {
    /** {label} is replaced with the current option. */
    ariaTemplate: Template<"label">;
    titleTemplate: Template<"label">;
    options: { system: string; light: string; dark: string };
    /** The word beside the default option (system) in the menu. */
    defaultMark: string;
  };
  hero: {
    mail: {
      metaTitle: string;
      /** The second half starts on a new line on narrow English pages. */
      titleLines: readonly [string, string];
      description: string;
      buy: string;
      explore: string;
      /** The free trial's terms, filled from the shop's catalog (HeroTrial). */
      fact: Template<"size" | "days">;
      /** The link at the end of the trial line, to the sign-up form where the free trial is claimed. */
      trialAction: string;
    };
    /** Sign in to the buyer account (manage mailboxes and orders). */
    loginLink: string;
    /** Sign in to webmail (read and send mail). */
    webmailLink: string;
  };
  products: {
    titleLines: readonly [string, string];
    items: readonly { name: string; description: string; action: string; link: "mail" | "doppel" }[];
    exampleLabel: string;
    examples: readonly { role: string; address: string; mail: string; page: string; task: string }[];
    status: string;
    /**
     * The home page's first screen (src/components/Hero.tsx): one coast by day and by night, with the first example's mailbox on the
     * day side and the second one's browser on the night side. Sample content, drawn in the page.
     */
    scene: {
      lead: string;
      /** Name of the slider that moves the line between day and night. */
      slider: string;
      /** What the two sample windows show, for a visitor who cannot see them. */
      label: string;
      mail: { title: string; inbox: string; starred: string; drafts: string; sent: string; reply: string };
      messages: readonly { from: string; time: string; subject: string }[];
      letter: { to: Template<"address">; body: readonly string[] };
      /** The character on each example's tile, in the order of `examples`. */
      marks: readonly string[];
      /** What each example's browser is doing, in the order of `examples`. */
      tasks: readonly string[];
      page: { title: string; rows: readonly (readonly [string, string])[] };
    };
  };
  /** The promo video section (src/components/PromoVideo.tsx); the video address is promoVideo in src/data/site.ts, and the section is not rendered without one. */
  video: {
    tab: string;
    title: string;
    description: string;
    /** Accessible name of the <video>, also the text of the video link in the structured data and Markdown. */
    label: string;
    /** Shown when the browser cannot play <video> or the file fails to load, followed by the download link. */
    fallback: string;
    download: string;
    /** The player's controls (src/components/VideoPlayer.tsx): accessible names and tooltips of its buttons and sliders. */
    play: string;
    pause: string;
    replay: string;
    mute: string;
    unmute: string;
    fullscreen: string;
    exitFullscreen: string;
    /** Name of the seek slider. */
    seek: string;
    /** What a screen reader says for the seek slider's position, such as "0:12 of 0:35". */
    seekTemplate: Template<"current" | "duration">;
    volume: string;
    /**
     * The film in words, under it in a disclosure: what each scene shows and says, in order, for a visitor who cannot see it (the
     * film has music and no voice). Follows the on-screen text in video/src/copy.ts; change both together.
     */
    transcriptTitle: string;
    transcript: readonly string[];
  };
  /**
   * The screenshots of WebMail as it really looks (the hero's inbox, the feature wall's calendar), one picture per entry, each in
   * the page's language. The files are in public/screens/ (see "Screenshots" in docs/home-page.md).
   */
  screens: {
    inbox: ScreenCopy;
    calendar: ScreenCopy;
    phone: ScreenCopy;
  };
  /**
   * The "Try it" section (src/components/Demo.tsx, src/components/WebmailDemo.tsx): WebMail's own /demo page in a frame, the real
   * workspace on a sample mailbox that answers in the visitor's browser and sends nothing.
   */
  demo: {
    title: string;
    description: string;
    /** The frame's title, its accessible name. */
    label: string;
    /** Shown over the frame until the demo has loaded. */
    loading: string;
    /** Added when the demo is slow to load (a slow network), before the link to it. */
    slow: string;
    /** The link to the demo in a new tab, offered when it is slow and without JavaScript. */
    open: string;
  };
  /** The "What's inside" section (src/components/Features.tsx): what a mailbox can do, and where it can be used. */
  features: {
    title: string;
    intro: readonly [string, string];
    items: readonly { icon: IconName; title: string; description: string }[];
    /** The privacy section links to the full security overview. */
    privacy: {
      action: string;
      title: string;
      /** The three promises under the title, each a short title and one sentence. */
      items: readonly { title: string; description: string }[];
    };
    /** Everyday features, with a short list of additional tools in the final disclosure. */
    more: { heading: string; title: string; items: readonly string[] };
    /** Under "And also": on to the comparison with other mail services (/compare/). */
    compareLink: string;
    /** The Mail section's title on the home page. */
    homeTitle: readonly [string, string];
    platformsTitle: string;
    /** The lead under "Use it anywhere". */
    platformsIntro: string;
    /** Each platform links either to a linked site (link) or to a page of this site (path, without the language prefix). */
    platforms: readonly {
      icon: IconName;
      name: string;
      description: string;
      action: string;
      link?: LinkKey;
      path?: string;
    }[];
  };
  start: {
    title: string;
    intro: readonly [string, string];
    entries: readonly {
      icon: IconName;
      eyebrow: string;
      title: string;
      description: string;
      link: LinkKey;
      action: string;
      primary?: boolean;
    }[];
    secondary: readonly LinkItem[];
    support: string;
  };
  /**
   * Plans and prices: the home page's pricing section, the pricing page (/pricing/), the address check and the "what every mailbox gets"
   * block. The plans themselves come from the live catalog (GET /api/shop/catalog); this is only the wording around them. The home
   * page's section and the address check are client components and get this through props, so every sentence with a number in it is a
   * template rather than a function.
   */
  pricing: {
    /** At the foot of the pricing page: the help center's plans and billing articles, then a link on to all of them. */
    questions: { title: string; all: string };
    metaTitle: string;
    metaDescription: string;
    title: string;
    intro: readonly [string, string];
    /** Lead of the pricing page, under its h1. */
    pageIntro: string;
    /** Home section: link to the pricing page. */
    compareLink: string;
    loading: string;
    /** The shop is not selling right now (catalog `available: false`, or no plans). */
    closedTitle: string;
    closedBody: string;
    /** The catalog could not be read. */
    errorTitle: string;
    errorBody: string;
    retry: string;
    shopLink: string;
    /** Under the plans: which currency the prices are in and when the buyer pays. */
    priceNote: string;
    plan: {
      /** A period of one day, and of several: the {period} of the templates below. */
      oneDay: string;
      days: Template<"days">;
      /** After the card amount, the headline of a plan with a card price. */
      cardUnitOnce: string;
      cardUnitPeriod: Template<"period">;
      /** The card price of a subscription in the comparison table's "By card" row. */
      cardRowPeriod: Template<"price" | "period">;
      mailboxOne: string;
      mailboxes: Template<"count">;
      storage: Template<"size">;
      /** quotaMb 0: the mail server's default quota applies. */
      storageDefault: string;
      /** No domain of the plan can enforce a per-mailbox quota; and only some can. */
      storageUnavailable: string;
      storageMixed: string;
      billingOnce: string;
      billingPeriod: Template<"period">;
      codeDays: Template<"days">;
      codeNoExpiry: string;
      choose: string;
      chooseAria: Template<"name">;
      /** After the card amount of a plan sold per mailbox (the catalog's `seatProducts`): every amount is for one mailbox. */
      cardSeatUnitOnce: string;
      cardSeatUnitPeriod: Template<"period">;
      /** The headline's unit when USDT is the only way the shop takes for a plan: per purchase or period, and per mailbox. */
      usdtUnitOnce: string;
      usdtUnitPeriod: Template<"period">;
      usdtManual: string;
      seatUsdtUnitOnce: string;
      seatUsdtUnitPeriod: Template<"period">;
      /** The card price per mailbox in the comparison table's "By card" row. */
      seatCardRowOnce: Template<"price">;
      seatCardRowPeriod: Template<"price" | "period">;
      /** How many mailboxes a seat plan can be bought with. */
      seatMailboxes: Template<"min" | "max">;
      /** Under a seat plan's price: the amount is per mailbox and the total is set at checkout. */
      seatNote: string;
      /** The unit of a per-mailbox price in the structured data (schema.org unitText). */
      seatUnitName: string;
      /** "Use my own domain": how many domains of their own a buyer of the plan may connect, and a plan without it. */
      ownDomains: Template<"count">;
      ownDomainOne: string;
      ownDomainsNone: string;
    };
    compare: {
      title: string;
      intro: string;
      /** Header of the first column, above the row names. */
      feature: string;
      rows: {
        /** The card price; the headline of a plan that has one. */
        card: string;
        /** The USDT price: shown only when a plan on sale can be bought with USDT. */
        usdt: string;
        billing: string;
        renewal: string;
        mailboxes: string;
        storage: string;
        domains: string;
        /** Shown only when a plan on sale includes it. */
        ownDomains: string;
        code: string;
      };
      /** A cell with nothing to say, such as the card price of a plan that cannot be bought by card. */
      none: string;
      /** The renewal of a one-time plan. */
      noRenewal: string;
    };
    /** What every mailbox gets, whatever the plan: limits known from mail's rules, not from the catalog. */
    included: {
      title: string;
      intro: string;
      items: readonly { icon: IconName; title: string; description: string }[];
    };
    /** The free trial strip (src/components/TrialNote.tsx), shown only while the shop's catalog offers a trial. */
    trial: {
      title: Template<"days">;
      body: Template<"size">;
      /** The size in the body when the catalog's quotaMb is 0, which means the mail server's default, not an empty mailbox. */
      defaultSize: string;
      action: string;
    };
    /** The price calculator on the pricing page (src/components/PriceCalculator.tsx). */
    calculator: {
      title: string;
      intro: string;
      count: string;
      fewer: string;
      more: string;
      plans: string;
      domain: string;
      anyDomain: string;
      ownDomain: string;
      nearby: string;
      total: string;
      /** What each later period costs; {price} is the plan's card renewal ("$4.00 every 30 days, renewing automatically"). */
      renewal: Template<"price">;
      /** The headline's unit when a plan can be bought only with USDT. */
      usdtUnitOnce: string;
      usdtUnitPeriod: Template<"period">;
      /** The USDT total beside a card total. */
      usdtOnce: Template<"price">;
      usdtPeriod: Template<"price" | "period">;
      estimate: string;
      checkout: string;
      none: Template<"count">;
      includes: string;
      /** Header above the right-hand ledger receipt column. */
      summaryTitle: string;
    };
    /** "Check your address" in the hero and on the pricing page (src/components/AddressCheck.tsx). */
    check: {
      title: string;
      hint: string;
      usernameLabel: string;
      domainLabel: string;
      placeholder: string;
      /** The username rule, shown when what was typed breaks it. */
      invalid: string;
      checking: string;
      /** While the home page waits for the catalog of domains. */
      loading: string;
      /**
       * Without JavaScript the home check cannot run. Markdown links use {pricing} and {shop} filled with the locale
       * paths (src/components/AddressCheck.tsx).
       */
      noscript: Template<"pricing" | "shop">;
      available: Template<"email">;
      taken: Template<"email">;
      rateLimited: string;
      failed: string;
      /** Goes to the shop with the address carried along. */
      proceed: string;
      note: string;
    };
  };
  /** The services the inquiry dialog can ask about (src/components/InquiryDialog.tsx). */
  services: {
    products: readonly Product[];
    consultAria: Template<"name">;
  };
  faq: {
    title: string;
    description: string;
    contact: string;
    /** Under the questions: on to the help center. */
    help: string;
    items: readonly { question: string; answer: string }[];
  };
  /**
   * The documentation (/docs/) and the frame it shares with the help center, the Claude connector guide and the security overview:
   * sidebar, search and page actions. The pages' own text is in src/content/docs/.
   */
  docs: {
    metaTitle: string;
    metaDescription: string;
    /** The breadcrumb's name for the home of the documentation. */
    navLabel: string;
    /** Name of the sidebar's landmark. */
    navTitle: string;
    /** The button that opens the same list on narrow screens. */
    menu: string;
    home: string;
    /** Headings in the sidebar; the help center's topics follow under their own names. */
    groups: Record<"start" | "agents" | "doppel" | "build" | "trust", string>;
    /** Guides on the developer site. */
    external: Record<"api" | "mcp" | "mailboxes" | "workers", string>;
    setupTabs: string;
    /** On every page: its Markdown version. */
    page: { markdown: string; copy: string; copied: string; failed: string };
    search: Record<"open" | "title" | "placeholder" | "loading" | "error" | "empty" | "start" | "close", string>;
  };
  /**
   * The help center (/help/ and /help/<slug>/): the wording around the articles. The articles themselves are in
   * src/content/help/, one file per language. The index's search is a client component and gets `search` through props.
   */
  help: {
    metaTitle: string;
    metaDescription: string;
    /** The entry in the footer and the breadcrumb. */
    navLabel: string;
    title: string;
    intro: string;
    search: {
      label: string;
      placeholder: string;
      /** Announced as the list narrows: one match, and several. */
      resultsOne: string;
      results: Template<"count">;
      empty: string;
      clear: string;
    };
    /** Name of the breadcrumb landmark, and its first entry (the home page). */
    breadcrumbLabel: string;
    home: string;
    tocLabel: string;
    /** At the foot of the index: on to support. */
    ask: { title: string; body: string };
    /** At the foot of every article: back to the index, or on to support. */
    wrong: { title: string; body: string; index: string; contact: string };
    /** Above that, the other articles of the same topic, named by the topic. */
    related: Template<"topic">;
  };
  /** The security and privacy overview (/security/): the wording around it. The text itself is in src/content/security/. */
  security: {
    metaTitle: string;
    metaDescription: string;
    /** The entry in the footer and the breadcrumb's own name of the page. */
    navLabel: string;
    /** Before the date the statements were last checked. */
    reviewedLabel: string;
    /** At the foot of the page: on to the full policy and to the help center. */
    policyLink: string;
    helpLink: string;
  };
  /** The comparison with other mail services (/compare/, src/content/compare/): the page's own words outside the table. */
  compare: {
    metaTitle: string;
    metaDescription: string;
    /** The entry in the footer and the breadcrumb's own name of the page. */
    navLabel: string;
    /** Before the date the cells were last checked against their sources. */
    reviewedLabel: string;
    /** The legend under the table: what each mark means. */
    legendLabel: string;
    selectService: string;
    allServices: string;
    legend: { yes: string; partial: string; no: string };
    /** At the foot of the page. */
    buy: string;
    pricingLink: string;
  };
  doppel: {
    metaTitle: string;
    title: string;
    lead: string;
    plans: string;
    plansMetaTitle: string;
    downloads: string;
    downloadsMetaTitle: string;
    guide: string;
    agent: string;
    agentGuide: string;
    pairing: { title: string; body: string; action: string; manage: string };
    activate: string;
    billing: string;
    period: string;
    checkout: Record<"solo" | "team", string>;
    capacity: Record<"solo" | "team", string>;
    closed: string;
    unavailable: string;
    setup: string;
    empty: string;
    download: string;
    platforms: Record<"worker" | "mac-arm64" | "linux-arm64" | "linux-x64" | "windows-arm64" | "windows-x64", string>;
    sample: {
      title: string;
      open: string;
      fill: string;
      click: string;
      extract: string;
      result: string;
      confirmation: string;
    };
    details: readonly { title: string; body: string }[];
  };
  /** The developer documentation, on its own site (developersSite in src/data/site.ts): its name in the footer and in llms.txt. */
  developers: {
    navLabel: string;
  };
  /** The Claude connector page (/claude/): the wording around it. The text itself is in src/content/claude/. */
  claude: {
    metaTitle: string;
    metaDescription: string;
    /** The entry in the footer and the breadcrumb's own name of the page. */
    navLabel: string;
    /** Before the date the statements were last checked. */
    reviewedLabel: string;
    /** At the foot of the page: on to the privacy policy and to the security overview. */
    policyLink: string;
    securityLink: string;
  };
  /** The close at the top of the footer on every page: a line set large, a sentence and the one big action. */
  closing: {
    titleLines: readonly [string, string];
    body: string;
    buy: string;
    custom: string;
  };
  /**
   * The live service status in the footer and under the hero (src/components/ServiceStatus.tsx): the state, then the availability
   * figure when there is one. It links to the status page.
   */
  serviceStatus: {
    states: { up: string; down: string; maintenance: string };
    /** {percent} is the figure without its sign, {days} how many days it covers. */
    uptime: Template<"percent" | "days">;
    /** What the link is, for assistive technology, before the state. */
    label: string;
  };
  footer: {
    backToTop: string;
    productLabel: string;
    supportLabel: string;
    contactLabel: string;
    productLinks: readonly LinkItem[];
    supportLinks: readonly LinkItem[];
    faq: string;
    emailAria: Template<"email">;
    /** <year></year> is where CurrentYear shows the year (the build's, then the visitor's in the browser). */
    copyright: Template<never>;
    legalLabel: string;
  };
  legalPages: readonly { path: string; label: string }[];
  /** Desktop client download page (/download/). Download addresses are in desktopDownloads in src/data/site.ts. */
  download: {
    metaTitle: string;
    metaDescription: string;
    /** Entry in the footer's product column. */
    navLabel: string;
    title: string;
    intro: string;
    macos: { name: string; requirement: string; download: string; brewLabel: string; firstLaunch: string };
    signInTitle: string;
    signInSteps: readonly string[];
    checksums: string;
    /** The "Current version 0.1.0 · Released 2026-11-07" line under the hero. Version data comes from src/lib/releases.ts. */
    currentLabel: string;
    releasedLabel: string;
    historyTitle: string;
    historyIntro: string;
    /** Shown in the past releases section when there is only one version. */
    historyEmpty: string;
    /** At the end of each past release row, linking to that version's latest.json. */
    historyChecksums: string;
    /** The button beside an install command (Homebrew, apt), and what it says for a moment after copying. */
    copyCommand: string;
    copiedCommand: string;
    copyFailed: string;
    /** Badge on the card when it fits the visitor's computer, which the browser works out after the page loads. */
    forThisComputer: string;
    /** Shown above the card to a visitor on a phone or tablet: the desktop app does not run there. */
    phone: { title: string; body: string; webmail: string; apps: string };
    /** Shown above the card to a visitor on a computer that is not a Mac (Windows, Linux, ChromeOS): the app is made for the Mac only. */
    otherComputer: { title: string; body: string; webmail: string; apps: string };
    /** Under the latest few previous versions: opens the rest. */
    historyMore: Template<"count">;
    webmailNote: string;
    webmailLink: string;
  };
  inquiry: {
    /** Small label above the dialog title. */
    kicker: string;
    close: string;
    title: string;
    description: readonly [string, string];
    productLabel: string;
    durationLabel: string;
    durations: readonly string[];
    otherProduct: string;
    undecidedProduct: string;
    undecidedLabel: string;
    notesLabel: string;
    optional: string;
    notesPlaceholder: string;
    previewLabel: string;
    copy: string;
    note: string;
    /** "Requests and services are covered by the {terms} and {privacy}.": {terms} and {privacy} are replaced with links to the terms and privacy policy; the spaces around the links are written in the copy. */
    legal: Template<"terms" | "privacy">;
    newWindow: string;
    copied: string;
    copyFailed: string;
  };
  legal: {
    effective: string;
    updated: string;
    tocLabel: string;
    tocHint: string;
    highlights: string;
    highlightsNote: string;
    contactTitle: string;
    contactBody: Template<"title">;
    contactPending: string;
    contactLabels: { email: string; wechat: string; telegram: string };
    colon: string;
    relatedLabel: string;
    seeAlso: Template<"label">;
    backHome: string;
  };
}

export type CopyMessages = MessageTree<Copy>;
