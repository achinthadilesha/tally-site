/** Facts used on more than one page. Keep prices, limits and contact in step with the app. */
export const STUDIO = 'Dilesha Studio';
export const EMAIL = 'achinthadev97@gmail.com';
export const YEAR = 2026;

/** An address inside the site, whatever folder it is served from. */
export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

export const accents = ['violet', 'blue', 'teal', 'pink', 'orange', 'graphite'] as const;

export const plans = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    per: '',
    lines: ['Track everything, with up to 2 savings goals and 2 debts.', 'No account and no ads.'],
    action: 'What’s in Free',
  },
  {
    id: 'monthly',
    name: 'Monthly',
    price: '$2.99',
    per: '/ month',
    lines: ['All of Pro.', 'Cancel whenever you like.'],
    action: 'Monthly plan',
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: '$19.99',
    per: '/ year',
    lines: ['14 days free, then billed yearly.', 'About $1.67 a month.'],
    action: 'Yearly plan',
    tag: 'Save 44%',
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    price: '$39.99',
    per: 'once',
    lines: ['Pay once, keep Pro.', 'No renewals.'],
    action: 'Lifetime plan',
  },
];

export const priceNote =
  'Prices are in US dollars. Google Play shows the price for your country, and that is what you pay. Pro is bought inside the app; this website takes no payments.';

type Cell = boolean | string;
export const compare: [string, Cell, Cell][] = [
  ['Unlimited entries: spending, income, debts, savings', true, true],
  ['Day, week and month views, and the calendar', true, true],
  ['Spending by category', true, true],
  ['Light and dark themes', true, true],
  ['Backup export and import', true, true],
  ['Savings goals', '2', 'No limit'],
  ['Debts', '2', 'No limit'],
  ['Year view and trends', false, true],
  ['Income stats and drill-down', false, true],
  ['Budgets and alerts', false, true],
  ['Recurring entries', false, true],
  ['Custom categories', false, true],
  ['App lock', false, true],
  ['CSV export', false, true],
  ['Accent colours', false, true],
];

export const faq = [
  ['Is my data sent anywhere?', 'No. Your records stay on your phone. Your phone’s own backup may include app data, and you can turn that off in the phone’s settings.'],
  ['Does it work without internet?', 'Yes. Only buying or restoring Pro needs a connection.'],
  ['Can I back up or move my data?', 'Export everything as a file and import it on another phone, free. Pro adds a CSV export for spreadsheets.'],
  ['What happens if I stop paying for Pro?', 'Your data stays and nothing is hidden or deleted. Pro features lock, and the accent colour returns to violet until you subscribe again.'],
  ['Which currencies are supported?', 'Pick your currency in Settings. Tally uses one at a time and does not convert between currencies.'],
  ['When can I get it?', 'It is not in the store yet. Android comes first, and an iPhone version later.'],
];

export const billingFaq = [
  ['How does the free trial work?', 'The yearly plan starts with 14 days free for accounts that have not had the trial. Cancel before it ends and you pay nothing; otherwise the year is billed.'],
  ['How do I cancel?', 'In Google Play, under Payments and subscriptions, then Subscriptions. Cancel at least 24 hours before the period ends. Uninstalling the app does not cancel.'],
  ['Can I get a refund?', 'Purchases are handled by Google Play, so its refund rules apply.'],
  ['I bought Pro. How do I get it on a new phone?', 'Sign in to the same store account and tap Restore on the Tally Pro screen.'],
  ['What happens to my data if Pro ends?', 'Nothing is deleted or hidden. Pro features lock until you subscribe again.'],
];
