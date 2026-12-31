import {
    Boxes, FileSpreadsheet, Gauge, Globe, LineChart, ListChecks, MessageSquareText, Newspaper, Plug,
    ShieldCheck, SlidersHorizontal, Target, Undo2, Users, Eye, type LucideIcon,
} from 'lucide-react';

// Everything the ZappcodeAI+ page says. It describes the real product's screens: a sales and stock
// dashboard, demand forecasts with a range, "what if" planning, recommendations, and questions asked
// in plain words. No company, person or figure from a real customer appears here.

export const seo = {
    title: 'AI Demand Forecasting Software | Zappcode',
    description: 'Improve demand planning with AI-powered forecasting, predictive insights, and smarter inventory decisions using Zappcode Demand AI.',
};

export const hero = {
    name: 'ZappcodeAI+',
    headline: 'Predict Demand. Prevent Stockouts.',
    accent: 'Optimize Inventory.',
    intro: 'Upload your sales data and let ZappcodeAI+ forecast weekly demand with smart recommendations on what to reorder, transfer or hold.',
};

/** Set this to the demo video file once it is ready, for example by importing it from src/assets/demand. */
export const demoVideo: { src: string; poster?: string } | null = null;

export const whatIs = {
    title: 'Understanding Demand Planning',
    text: [
        'Demand planning helps you predict how many units of each product you need and when to stock them. Order too little, and you risk losing sales. Order too much, and valuable cash gets tied up in excess inventory.',
        'Many businesses still rely on spreadsheets and manual estimates to plan demand. Zappcode AI makes the process smarter by analyzing your sales data, forecasting future demand, identifying potential stock shortages and recommending the next steps to keep inventory aligned with business needs.',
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
    title: 'Turn Spreadsheets into Smarter Decisions in Three Simple Steps',
    intro: 'No months of integration. You start with the files you already export.',
    steps: [
        { icon: FileSpreadsheet, title: 'Upload your sales files', text: 'Upload your sales orders and style list in Excel or CSV format. Our system automatically validates and maps the columns for a seamless setup.' } as { icon: LucideIcon; title: string; text: string },
        { icon: LineChart, title: 'Get the forecast', text: 'The AI analyzes seasonal patterns and market trends to deliver accurate demand forecasts across products, styles, sales channels and markets.' },
        { icon: ListChecks, title: 'Act on what it suggests', text: 'Reorders, stock transfers and priority watch lists are delivered with clear insights into risk levels, urgency and potential sales impact.' },
    ],
};

export const featuresTitle = 'Everything You Need for Smarter Stock Planning';

export const features: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Newspaper, title: 'Insights Tailored to Your Business', text: 'Get actionable insights and management priorities from your sales, inventory and returns data, all organized and ready to export.' },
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
