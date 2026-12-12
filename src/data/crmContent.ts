import {
    BarChart3, Bell, ClipboardList, FileSpreadsheet, History, Layers, Megaphone,
    Phone, Settings2, ShieldCheck, Target, UploadCloud, UserCog, Users, type LucideIcon,
} from 'lucide-react';

// Everything the ZappKode CRM page says. The screens it describes are the real CRM's:
// leads by source and campaign, a dashboard with filters, telecaller assignment, tasks and
// end-of-day reports, team and master settings. No names or figures from a real customer appear here.

export const seo = {
    title: 'ZappKode CRM for Healthcare and Academies | Zappcode',
    description: 'ZappKode CRM keeps every enquiry, call and follow-up in one place, for hospitals, clinics and academies. See who to call next and what turns into revenue.',
};

export const hero = {
    name: 'ZappKode CRM',
    headline: 'Never lose an',
    accent: 'enquiry again',
    intro: 'Every lead from your calls, WhatsApp, website and ads in one place. Your team knows who to call next, and you see what turns into revenue.',
};

/** Set this to the demo video file once it is ready, for example by importing it from src/assets/crm. */
export const demoVideo: { src: string; poster?: string } | null = null;

export const whatIs = {
    title: 'What is a CRM?',
    text: [
        'CRM stands for customer relationship management. In simple words, it is one shared place where your team keeps every enquiry, every call and every follow-up.',
        'Without it, leads sit in notebooks, spreadsheets and chat groups, and nobody is sure who called whom. With ZappKode CRM everyone works from the same list, so the next call is never a guess.',
    ],
    without: [
        'Enquiries spread across sheets, chats and notebooks',
        'Follow-ups left to memory',
        'No clear view of which campaign works',
    ],
    withIt: [
        'Every enquiry in one list, from any source',
        'A call list and reminders for each person',
        'Reports by source, campaign and team member',
    ],
};

export const flow = {
    title: 'How every enquiry moves through the CRM',
    text: 'Leads arrive from every place you advertise. The CRM puts them in one list, your team calls and follows up, and you see what turned into a booking and revenue.',
    sources: ['Ads', 'Website', 'WhatsApp', 'Listings', 'Walk-ins'],
    hub: 'ZappKode CRM',
    team: ['Calls', 'WhatsApp chat', 'Follow-ups'],
    results: ['Booked', 'Revenue'],
    label: 'Enquiries from ads, the website, WhatsApp, listing sites and walk-ins flow into the CRM, your team calls, chats and follows up, and the result is bookings and revenue.',
};

export const features: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Layers, title: 'Every source in one list', text: 'Ads, website, WhatsApp, chatbot, listing sites and walk-ins all land in the same place, each tagged with where it came from.' },
    { icon: BarChart3, title: 'A dashboard that answers questions', text: 'Total leads, calls not done, bookings, conversion and revenue, filtered by stage, source, campaign, team member and date.' },
    { icon: Phone, title: 'Call and chat in one tap', text: 'Open a lead, call, send a WhatsApp message or update it, right from the lead list.' },
    { icon: Users, title: 'The right person on every lead', text: 'Assign leads to your telecallers and see how many each one has called and still has pending.' },
    { icon: Bell, title: 'Follow-ups that do not slip', text: 'Reminders and a "follow-ups pending" count keep every promised call on the calendar.' },
    { icon: ClipboardList, title: 'Tasks and end-of-day reports', text: 'Give tasks a priority and a due date, and see what each person reported at the end of the day.' },
    { icon: Megaphone, title: 'Campaign results', text: 'See how many leads each campaign brought and how many of them became customers.' },
    { icon: ShieldCheck, title: 'Roles, logs and audits', text: 'Decide who can see what, and keep a record of who changed which lead.' },
];

export const why = {
    title: 'Why Zappcode CRM',
    reasons: [
        { icon: Phone, title: 'Made for teams that make calls', text: 'The screens start from the call list: who is not called yet, who needs a follow-up, who is ready to book.' },
        { icon: Target, title: 'From first enquiry to revenue', text: 'Follow each lead through your own stages until it is won or lost, and see the revenue it brought in.' },
        { icon: UserCog, title: 'Everyone stays accountable', text: 'Tasks, end-of-day reports and user logs show the work that was done, without chasing people for updates.' },
        { icon: Settings2, title: 'Set up to match your business', text: 'Your stages, departments or courses, sources and users are configured for you, not squeezed into a fixed template.' },
        { icon: UploadCloud, title: 'Bring your data in, take it out', text: 'Import your existing leads from a spreadsheet and export your reports whenever you need them.' },
        { icon: History, title: 'Nothing gets lost', text: 'Lost and archived leads are kept and searchable, so an old enquiry can be brought back to life.' },
    ] as { icon: LucideIcon; title: string; text: string }[],
};

export const providedFor = {
    title: 'The CRM we provide',
    intro: 'The same CRM, set up for the way your business works.',
    healthcare: {
        name: 'Healthcare',
        for: 'Hospitals, clinics and diagnostic centres',
        points: [
            'Enquiries tracked by department and doctor',
            'Stages from enquiry to appointment booked, admitted and won',
            'OPD and IPD revenue in one view',
            'Enquiry volume by city and area',
            'Telecallers, follow-ups and results for every campaign',
            'Lost leads kept with the reason, so they can be won back',
        ],
    },
    academy: {
        name: 'Academy',
        for: 'Academies, coaching classes and training institutes',
        points: [
            'Student enquiries from every ad campaign and source',
            'Course, trainer and counsellor on every enquiry',
            'Stages from fresh enquiry to follow-up, visit planned and admission',
            'Admissions done and payments done, each in its own list',
            'Uncontacted leads and overdue follow-ups on the dashboard',
            'Bulk actions to update many enquiries in one go',
        ],
    },
};

export const setup = {
    title: 'Easy to set up',
    intro: 'It runs in the browser, and we do the set-up with you.',
    steps: [
        { icon: ClipboardList, title: 'Tell us how you work', text: 'Your stages, departments or courses, sources and who is on the team.' },
        { icon: Settings2, title: 'We configure it', text: 'Users, roles and your business profile are set up the way you described.' },
        { icon: FileSpreadsheet, title: 'Import your leads', text: 'Bring your existing leads in from a spreadsheet so you start with a full list.' },
        { icon: Phone, title: 'Your team starts calling', text: 'Telecallers log in, see their call list and begin follow-ups from day one.' },
    ] as { icon: LucideIcon; title: string; text: string }[],
};

export const closing = {
    title: 'See it with your own enquiries in mind',
    text: 'Book a demo and we will show you the dashboard, the lead list and the reports, and set up a CRM that fits your team.',
};
