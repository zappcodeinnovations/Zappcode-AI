import {
    Boxes, FileSpreadsheet, Gauge, Globe, LineChart, ListChecks, MessageSquareText, Newspaper, Plug,
    ShieldCheck, SlidersHorizontal, Target, Undo2, Users, Eye, type LucideIcon,
} from 'lucide-react';

// Everything the ZappcodeAI+ page says. It describes the real product's screens: a sales and stock
// dashboard, demand forecasts with a range, "what if" planning, recommendations, and questions asked
// in plain words. No company, person or figure from a real customer appears here.

export const seo = {
    title: 'ZappcodeAI+ Demand Forecasting for Footwear and Leather Goods | Zappcode',
    description: 'ZappcodeAI+ turns the sales files of footwear and leather goods brands into demand forecasts, shows which styles will run short or pile up, and tells your team what to reorder, move or hold.',
};

export const hero = {
    name: 'ZappcodeAI+',
    headline: 'Know what to stock',
    accent: 'before you run short',
    intro: 'Made for footwear and leather goods. Drop in your sales files and ZappcodeAI+ forecasts demand week by week, then tells your team what to reorder, move or hold.',
};

/** Set this to the demo video file once it is ready, for example by importing it from src/assets/demand. */
export const demoVideo: { src: string; poster?: string } | null = null;

export const whatIs = {
    title: 'What is demand planning?',
    text: [
        'Demand planning means working out how many pairs of each style you will sell, and when, so you stock the right amount. Too little and you lose sales. Too much and your cash sits on the shelf.',
        'Most teams do it in spreadsheets and by feel. ZappcodeAI+ does it from your own sales history: you drop in your files, and it forecasts demand, shows where stock will fall short and suggests what to do next.',
    ],
    without: [
        'Forecasts built by hand in spreadsheets',
        'Stock-outs found when customers ask',
        'Cash tied up in slow-moving styles',
    ],
    withIt: [
        'A forecast for every style, with a range',
        'Stock risk flagged weeks ahead',
        'Clear actions: reorder, move or hold',
    ],
    caption: 'A short walk-through of the dashboard, the forecast and the recommendations.',
};

export const how = {
    title: 'From spreadsheet to decision in three steps',
    intro: 'No months of integration. You start with the files you already export.',
    steps: [
        { icon: FileSpreadsheet, title: 'Drop in your sales files', text: 'Upload sales orders and your style list as Excel or CSV. The columns are checked and matched for you.' } as { icon: LucideIcon; title: string; text: string },
        { icon: LineChart, title: 'Get the forecast', text: 'The AI learns your seasons and trends, then forecasts demand with a range, by style, channel and market.' },
        { icon: ListChecks, title: 'Act on what it suggests', text: 'Reorders, stock moves and watch lists arrive with the risk, the urgency and the impact on sales.' },
    ],
};

export const features: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Newspaper, title: 'A briefing written for you', text: 'Key highlights and management priorities, drawn from your own sales, stock and returns, ready to export.' },
    { icon: LineChart, title: 'Forecasts with a range', text: 'See the likely demand and the best and worst case around it, so you plan for uncertainty, not one number.' },
    { icon: Boxes, title: 'Stock and dead stock', text: 'Weeks of cover for every style, and the slow-moving lines that tie up your cash.' },
    { icon: SlidersHorizontal, title: 'Try "what if" first', text: 'Change the price, a promotion or a supplier delay and compare the outcomes before you decide.' },
    { icon: ListChecks, title: 'Clear recommendations', text: 'Purchase orders to raise, pairs to move between depots and returns to watch, each with its urgency and impact.' },
    { icon: MessageSquareText, title: 'Ask in plain words', text: 'Type a question such as "which styles may run out?" and get the answer from your own data.' },
    { icon: Globe, title: 'Channels, markets and cities', text: 'Compare marketplaces, your website, wholesale, countries and cities side by side.' },
    { icon: Undo2, title: 'Returns and net revenue', text: 'Follow gross sales down to net revenue, with the return rate and the main reasons products come back.' },
];

export const insights = {
    title: 'Your sales, stock and returns at a glance',
    text: 'Charts that answer the usual questions without a spreadsheet. The ones below are examples with made-up figures.',
    also: [
        'Marketing and ads', 'Competitor view', 'New launches', 'Seasonal best sellers', 'Price bands',
        'Style, colour and material mix', 'Import and export files', 'Roles and permissions', 'Audit trail', 'PNG and PDF export',
    ],
};

export const scenario = {
    title: 'Try a decision before you make it',
    text: 'Move the sliders to see how a price change, a promotion or a late supplier changes demand, revenue and the day you run out. These numbers are an example.',
};

export const why = {
    title: 'Why ZappcodeAI+',
    reasons: [
        { icon: ShieldCheck, title: 'No made-up numbers', text: 'With too little sales history it says so, instead of drawing a forecast that only looks real.' },
        { icon: Target, title: 'Built for footwear and leather goods', text: 'Styles, colours, materials, sizes and seasons are part of the product, not something you add on.' },
        { icon: Eye, title: 'Shows its reasoning', text: 'Each forecast comes with the seasonality it used and how closely it matched past sales.' },
        { icon: Gauge, title: 'The whole picture on one page', text: 'Sales, stock and returns sit on one executive dashboard, ready to export as a PDF.' },
        { icon: Users, title: 'One set of numbers', text: 'Planners, buyers and managers work from the same forecast, not from their own spreadsheets.' },
        { icon: Plug, title: 'Works with the files you have', text: 'Start from the Excel or CSV you already export. Nothing has to be rebuilt first.' },
    ] as { icon: LucideIcon; title: string; text: string }[],
};

export const closing = {
    title: 'See it with your own sales data',
    text: 'Book a demo and we will walk you through the forecast, the stock cover and the recommendations, using a sample of your own sales file.',
};
