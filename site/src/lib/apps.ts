// Single source of truth for the /apps/ hub: the two apps that stay under Apps, and the old apps that moved.

export interface Link {
  readonly label: string;
  readonly href: string;
}

export interface RelatedLink extends Link {
  readonly description: string;
}

export interface Faq {
  readonly q: string;
  readonly a: string;
}

export interface AppEntry {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly link: Link;
  readonly linkNote: string;
  readonly operatingSystem: string;
  readonly applicationCategory: string;
  readonly steps: readonly string[];
  readonly features: readonly string[];
  readonly related: readonly RelatedLink[];
  readonly faqs: readonly Faq[];
  readonly note?: string;
}

export const APPS: readonly AppEntry[] = [
  {
    id: 'chat',
    name: 'Oriz Chat',
    summary: 'A free AI chat that runs in your browser. No sign-up and no server of ours.',
    link: { label: 'Open Oriz Chat', href: '/apps/chat/' },
    linkNote: 'Opens in your browser. Nothing to install.',
    operatingSystem: 'Any (web browser)',
    applicationCategory: 'CommunicationApplication',
    steps: [
      'Open Oriz Chat and type a message in the box at the bottom.',
      'Pick a preset (general, code, brainstorm, explain, rewrite or translate) if you want a focused answer.',
      'Leave the provider on Auto. It tries an in-browser model first, then a free hosted model.',
      'Want your own model? Open the provider picker and add an OpenAI-compatible base URL, model and key.',
      'Download a chat as Markdown or JSON from the history list when you are done.',
    ],
    features: [
      'Streaming answers, token by token.',
      'Every reply shows which provider answered.',
      'Optional bring-your-own key. The key stays in this browser.',
      'Chat history is saved on your device in IndexedDB.',
      'Markdown output with code blocks and tables, sanitized before display.',
      'Drop a .txt or .md file into the box to use it as context.',
      'Export any chat as Markdown or JSON.',
      'Optional backup of chats to your own Google Drive.',
    ],
    related: [
      { label: 'AI tools', href: '/tools/ai/', description: 'Free AI helpers that run in your browser.' },
      { label: 'Text tools', href: '/tools/text/', description: 'Count, clean up and convert text.' },
      { label: 'AI guides', href: '/blog/ai/', description: 'Plain guides to AI tools and models.' },
      { label: 'Learn', href: '/learn/', description: 'Study aids and courses.' },
    ],
    faqs: [
      { q: 'Is Oriz Chat free?', a: 'Yes. It is free and open source. There is no paid plan.' },
      { q: 'Do I need an account?', a: 'No. You can chat without signing up.' },
      {
        q: 'Where are my chats stored?',
        a: 'On your device, in your browser. They are not sent to an Oriz server. The only network calls are the AI requests you start.',
      },
      {
        q: 'Can I use my own API key?',
        a: 'Yes. Add an OpenAI-compatible base URL, model and key in the provider picker. The key stays in this browser and is never backed up.',
      },
    ],
  },
  {
    id: 'screen-watch',
    name: 'Screen watch',
    summary:
      'A value-stock tracker. It reads screener.in ratios, ranks a watchlist cheapest first and can ping you on Telegram.',
    link: { label: 'Open Screen watch', href: '/apps/screen-watch/' },
    linkNote: 'Opens the ranked dashboard in your browser. Nothing to install.',
    operatingSystem: 'Any (web browser). The optional scraper runs on Python 3.12.',
    applicationCategory: 'FinanceApplication',
    steps: [
      'Open the dashboard and read the ranked table. It is updated on trading days.',
      'Sort by value score, P/E, P/B or dividend yield, or filter by ticker or company name.',
      'Switch between the 4-factor Value 50 ranking and the 3-factor Enhanced ranking.',
      'Want your own watchlist? Run the scraper from github.com/chirag127/oriz-screen-watch. Optional Telegram alerts need TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.',
    ],
    features: [
      'Real screener.in ratios: market cap, price, P/E, book value, dividend yield, ROCE and ROE.',
      'Value score from E/P, B/P, S/P and dividend yield, ranked cheapest first.',
      'A second 3-factor ranking that leaves out dividend yield.',
      'Saves state as JSON files in git, so history is easy to read.',
      'Telegram alerts only when a stock newly enters the top ranks.',
      'A missing ratio stays empty. It is never guessed.',
      'One failed fetch is skipped and logged. The run keeps going.',
    ],
    related: [
      { label: 'Markets', href: '/money/markets/', description: 'Stock and market tools.' },
      { label: 'Money tools', href: '/money/', description: 'Calculators for saving, tax and loans.' },
      {
        label: 'Investing guides',
        href: '/blog/invest/',
        description: 'Plain guides to investing in India.',
      },
      { label: 'Learn', href: '/learn/', description: 'Study aids and courses.' },
    ],
    faqs: [
      {
        q: 'Is Screen watch free?',
        a: 'Yes. It is free and open source. It uses free data pages and free GitHub features.',
      },
      {
        q: 'Is this investment advice?',
        a: 'No. A value score is a quantitative screen, not a recommendation. A low valuation can be a value trap. Do your own research and ask a registered adviser.',
      },
      {
        q: 'Where does the data come from?',
        a: 'From public company pages on screener.in. The data can be late or wrong, so check it on the source.',
      },
      {
        q: 'Do I need Telegram?',
        a: 'No. Alerts are optional. Without credentials the tool runs and skips the alerts.',
      },
    ],
    note: 'For general information only. Not investment advice.',
  },
];

export interface MovedApp {
  readonly name: string;
  readonly summary: string;
  readonly href: string;
  readonly cta: string;
}

/** Old /apps/<name>/ apps and where they live now. Matches public/_redirects. */
export const MOVED: readonly MovedApp[] = [
  {
    name: 'Tools',
    summary: 'Documents and PDF, images, text, developer tools and design tools.',
    href: '/tools/',
    cta: 'Open Tools',
  },
  { name: 'Markets', summary: 'Stock and market tools.', href: '/money/markets/', cta: 'Open Markets' },
  { name: 'Cards', summary: 'Credit card tools and comparisons.', href: '/money/cards/', cta: 'Open Cards' },
  { name: 'Learning', summary: 'Study aids and courses.', href: '/learn/', cta: 'Open Learn' },
];
