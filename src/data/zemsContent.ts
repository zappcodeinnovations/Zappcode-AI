import {
    Bell, CalendarCheck, ChartColumn, ClipboardList, LifeBuoy, MapPin,
    IndianRupee, Plane, ReceiptText, Smartphone, Target, UserPlus,
} from 'lucide-react';

// All text for the ZEMS product page.

export const seo = {
    title: 'ZEMS – Employee Management System for Attendance, Leave, Payroll & Daily Work Tracking',
    description:
        'ZEMS brings attendance with geofenced selfie punch-in, leave, payroll, expenses, daily task sheets and a client support desk into one web and mobile platform. Built by Zappkode Solutions.',
};

export const hero = {
    headline: 'Run your whole team from one place.',
    intro: 'ZEMS is the employee management system from Zappkode Solutions. Attendance, leave, payroll, expenses, daily work reports and client support all work together, on the web and on your team’s phones.',
    highlights: [
        { icon: MapPin, text: 'Geofenced selfie attendance' },
        { icon: ClipboardList, text: 'Daily task sheets linked to attendance' },
        { icon: IndianRupee, text: 'Payroll with PF, ESI and PT' },
        { icon: Smartphone, text: 'Web + Android/iOS app' },
    ],
};

export const about = {
    title: 'One Connected System',
    text: [
        'ZEMS (Zappkode Employee Management System) was built to replace scattered spreadsheets, WhatsApp approvals and paper registers.',
        'An employee punches in from the mobile app, writes the day’s plan, takes breaks, applies for leave or claims expenses. Managers approve from the same place, and HR and admins get the reports. Every step is tied to the same employee record, so nothing has to be entered twice.',
    ],
};

export const modules = [
    {
        id: 'reports', icon: ChartColumn, title: 'Reports & Dashboards',
        points: [
            ['Personal dashboard', 'With a weekly schedule view for every employee.'],
            ['Reports', 'Attendance, leave and task sheet.'],
            ['Excel export', 'Take data further for analysis.'],
        ],
    },
    {
        id: 'attendance', icon: CalendarCheck, title: 'Smart Attendance',
        points: [
            ['Selfie punch-in with geofencing', 'Employees punch in only from approved office locations, with a selfie as proof.'],
            ['Breaks with limits', 'Break start and end are recorded, with automatic reminders when a break runs long.'],
            ['Morning and evening reminders', 'Push reminders to clock in and clock out, so fewer days are missed.'],
            ['Correction requests', 'Forgot to punch out? Request a correction and the manager approves it.'],
            ['Worked hours', 'Daily and monthly worked time, ready for reports.'],
        ],
    },
    {
        id: 'leave', icon: Plane, title: 'Leave Management',
        points: [
            ['Apply anywhere', 'Full or half-day leave from the web or the app.'],
            ['Quotas and rules', 'Yearly leave quotas and leave rules are applied automatically.'],
            ['One-click approvals', 'Reporting managers and HR approve or reject.'],
            ['Clear balances', 'A leave balance and breakdown for every employee.'],
        ],
    },
    {
        id: 'task-sheet', icon: ClipboardList, title: 'Daily Task Sheet',
        points: [
            ['The day’s tasks', 'Each task has a project, start and end time and work points.'],
            ['Linked to attendance', 'The sheet is part of the punch-in and punch-out flow.'],
            ['Carry forward', 'Unfinished tasks move to the next day automatically.'],
            ['Reviews', 'Team leaders review, approve or send back sheets.'],
            ['Testing', 'Test reports and bug counts show QA work next to development work.'],
            ['Reports', 'Daily and team reports for managers.'],
        ],
    },
    {
        id: 'expenses', icon: ReceiptText, title: 'Expense Claims',
        points: [
            ['Claims', 'Employees submit claims with details of the place visited.'],
            ['Google Maps links', 'Approvers can see exactly where the expense happened.'],
            ['Approvals', 'A workflow for managers and accounts.'],
        ],
    },
    {
        id: 'lifecycle', icon: UserPlus, title: 'Recruitment & Employee Lifecycle',
        points: [
            ['Hiring', 'Candidate and interview tracking, with interview emails.'],
            ['Offer letters', 'Generated and emailed from the system.'],
            ['Exit', 'Termination, relieving letters and final settlement in one place.'],
            ['Records', 'Complete employee records from joining to exit.'],
        ],
    },
    {
        id: 'performance', icon: Target, title: 'Projects & Performance',
        points: [
            ['Projects', 'Projects, milestones and scrum reports.'],
            ['Performance', 'Targets, field visits and performance forms.'],
        ],
    },
    {
        id: 'z-tickets', icon: LifeBuoy, title: 'Z-Tickets Client Support',
        points: [
            ['From their own apps', 'Clients raise support tickets and bug reports directly.'],
            ['Two-way updates', 'Every ticket reaches your team, and status goes back to the client.'],
            ['Email reports', 'Weekly and monthly ticket reports.'],
            ['ClickUp integration', 'Track QA bugs per developer and project on a dashboard.'],
        ],
    },
    {
        id: 'communication', icon: Bell, title: 'Communication',
        points: [
            ['Push notifications', 'Approvals, reminders, news and events on the mobile app.'],
            ['News and events', 'A company feed with visibility by department.'],
            ['Preferences', 'Employees choose which notifications they receive.'],
        ],
    },
];

export const roles = [
    ['Admin', 'Full control: masters, payroll, role permissions, menu setup and exemptions'],
    ['HR', 'Employee lifecycle, leave and attendance approvals, letters, recruitment, payroll'],
    ['Managers', 'Their team’s attendance, leave and correction approvals in one view'],
    ['Team Leaders', 'Daily task sheet reviews and team reports'],
    ['Testers', 'Assigned tasks to test, and test reports'],
    ['Employees', 'Punch in and out, breaks, leave, expenses, task sheet, notifications and profile'],
    ['Clients', 'Raise and follow support tickets from their own app'],
];

export const platforms = {
    title: 'Works Where Your Team Works',
    text: 'The ZEMS web app gives admins, HR and managers full control from the desk. The ZEMS mobile app (Flutter, Android and iOS) puts attendance, breaks, leave, expenses, notifications and support tickets in every employee’s pocket.',
};

export const benefits = [
    ['One system, not five tools', 'Attendance, HR, payroll, work tracking and client support share the same data.'],
    ['Honest attendance', 'Geofence and selfie punch-in show where each person clocked in, with photo proof.'],
    ['Real visibility into work', 'Daily task sheets show what each person planned and finished, not just that they were present.'],
    ['Fewer follow-ups', 'Automatic reminders for punch-in, punch-out and long breaks.'],
    ['Faster approvals', 'Leave, corrections and expenses are approved in a click, on web or mobile.'],
    ['Made for Indian businesses', 'PF, ESI and Professional Tax are built into payroll.'],
    ['Clients stay in the loop', 'Support tickets flow from their app straight to your team.'],
];

export const steps = [
    { title: 'Set Up', description: 'Add your offices, departments, roles and employees.' },
    { title: 'Go Live', description: 'Employees install the app and punch in from day one.' },
    { title: 'Manage', description: 'Approve, review and pull reports from one dashboard.' },
];

export const faqs = [
    ['Does ZEMS work on mobile?', 'Yes. There is a web app for admins and managers and a mobile app for employees.'],
    ['Can employees punch in from home?', 'Only from locations you approve. Geofencing blocks punch-ins outside the allowed radius.'],
    ['Does it handle Indian payroll rules?', 'Yes. PF, ESI and Professional Tax are supported, and payslips are generated as PDFs.'],
    ['Can our clients report issues to us through ZEMS?', 'Yes. With Z-Tickets, clients raise tickets from their own app and get status updates back.'],
];

export const closing = {
    title: 'Ready to Manage Your Team the Smarter Way?',
    text: 'See ZEMS in action with a free walkthrough from the Zappkode team.',
    button: 'Book a Free Demo',
};
