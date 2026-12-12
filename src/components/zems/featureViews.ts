// What the preview shows when one point of a feature is clicked, keyed by feature id and then by
// the point's name. The people, clients, files and numbers are all made up.

export type PointViewData = { tiles: [string, string][]; columns: string[]; rows: string[][] };

export const pointViews: Record<string, Record<string, PointViewData>> = {
    reports: {
        'Personal dashboard': {
            tiles: [['Worked this week', '46h 10m'], ['Tasks done', '14'], ['Leave left', '30 days']],
            columns: ['Day', 'Shift', 'Worked', 'Status'],
            rows: [
                ['Mon 7 Dec', '9:30 – 6:30', '8h 05m', 'On time'],
                ['Tue 8 Dec', '9:30 – 6:30', '7h 58m', 'On time'],
                ['Wed 9 Dec', '9:30 – 6:30', '7h 40m', 'Late'],
                ['Thu 10 Dec', '9:30 – 6:30', '8h 12m', 'On time'],
                ['Fri 11 Dec', '9:30 – 6:30', '8h 02m', 'On time'],
                ['Sat 12 Dec', '9:30 – 6:30', '6h 13m', 'Running'],
            ],
        },
        Reports: {
            tiles: [['Attendance', '92%'], ['Leave requests', '16'], ['Task sheets', '512']],
            columns: ['Report', 'Period', 'Covers', 'Status'],
            rows: [
                ['Attendance summary', 'Nov 2026', '24 employees', 'Ready'],
                ['Attendance by department', 'Nov 2026', '6 teams', 'Ready'],
                ['Leave balance', 'Dec 2026', '24 employees', 'Ready'],
                ['Leave requests', 'Nov 2026', '16 requests', 'Ready'],
                ['Daily task sheet', 'Week 49', '144 sheets', 'Ready'],
                ['Team task summary', 'Nov 2026', '6 teams', 'Ready'],
            ],
        },
        'Excel export': {
            tiles: [['Files this month', '9'], ['Last export', '09:10 AM'], ['Format', '.xlsx']],
            columns: ['File', 'Rows', 'Exported', 'Status'],
            rows: [
                ['attendance-nov-2026.xlsx', '720', '1 Dec', 'Done'],
                ['leave-nov-2026.xlsx', '16', '1 Dec', 'Done'],
                ['task-sheet-week-49.xlsx', '144', '7 Dec', 'Done'],
                ['attendance-week-49.xlsx', '168', '7 Dec', 'Done'],
                ['leave-balance-dec.xlsx', '24', '12 Dec', 'Done'],
            ],
        },
    },
    attendance: {
        'Selfie punch-in with geofencing': {
            tiles: [['Inside the fence', '20'], ['Blocked today', '1'], ['Allowed radius', '100 m']],
            columns: ['Employee', 'Time', 'Location', 'Selfie', 'Result'],
            rows: [
                ['Asha S.', '09:28', 'Head office', 'Captured', 'Inside'],
                ['Kabir R.', '09:31', 'Head office', 'Captured', 'Inside'],
                ['Dev P.', '09:20', 'Branch office', 'Captured', 'Inside'],
                ['Meera N.', '10:12', 'Head office', 'Captured', 'Late'],
                ['Isha T.', '09:35', '1.2 km away', '—', 'Blocked'],
            ],
        },
        'Breaks with limits': {
            tiles: [['Break limit', '45 min'], ['On break now', '1'], ['Reminders sent', '2']],
            columns: ['Employee', 'Start', 'End', 'Length', 'Status'],
            rows: [
                ['Rohan V.', '1:05 PM', '1:45 PM', '40 min', 'Within limit'],
                ['Neel K.', '1:10 PM', '2:12 PM', '62 min', 'Over limit'],
                ['Asha S.', '1:15 PM', '1:58 PM', '43 min', 'Within limit'],
                ['Dev P.', '1:30 PM', '2:21 PM', '51 min', 'Over limit'],
                ['Tara M.', '4:00 PM', '—', '10 min', 'Running'],
            ],
        },
        'Morning and evening reminders': {
            tiles: [['Morning', '9:15 AM'], ['Evening', '6:30 PM'], ['Missed this week', '2']],
            columns: ['Day', 'Time', 'Reminder', 'Sent to', 'Status'],
            rows: [
                ['Today', '9:15 AM', 'Clock in', '24 people', 'Sent'],
                ['Today', '6:30 PM', 'Clock out', '21 people', 'Scheduled'],
                ['Fri 11 Dec', '9:15 AM', 'Clock in', '24 people', 'Sent'],
                ['Fri 11 Dec', '6:30 PM', 'Clock out', '23 people', 'Sent'],
                ['Thu 10 Dec', '9:15 AM', 'Clock in', '24 people', 'Sent'],
            ],
        },
        'Correction requests': {
            tiles: [['Waiting', '1'], ['Approved', '3'], ['Rejected', '1']],
            columns: ['Employee', 'Date', 'Change asked', 'Status'],
            rows: [
                ['Dev P.', '11 Dec', 'Punch out 6:40 PM', 'Pending'],
                ['Meera N.', '10 Dec', 'Punch in 9:30 AM', 'Approved'],
                ['Kabir R.', '8 Dec', 'Punch out 7:05 PM', 'Approved'],
                ['Neel K.', '7 Dec', 'Punch out 6:30 PM', 'Approved'],
                ['Asha S.', '4 Dec', 'Punch in 9:15 AM', 'Rejected'],
            ],
        },
        'Worked hours': {
            tiles: [['Average today', '7h 52m'], ['Team this week', '912h'], ['Short days', '3']],
            columns: ['Employee', 'Today', 'This week', 'This month'],
            rows: [
                ['Asha S.', '6h 13m', '46h 10m', '92h 30m'],
                ['Kabir R.', '6h 05m', '45h 40m', '90h 15m'],
                ['Meera N.', '5h 30m', '42h 05m', '84h 50m'],
                ['Dev P.', '6h 20m', '47h 25m', '95h 05m'],
                ['Rohan V.', '6h 02m', '40h 55m', '79h 20m'],
                ['Neel K.', '6h 18m', '46h 45m', '93h 10m'],
            ],
        },
    },
    leave: {
        'Apply anywhere': {
            tiles: [['From the app', '11'], ['From the web', '5'], ['Half days', '3']],
            columns: ['Employee', 'Leave', 'Duration', 'Applied from', 'Status'],
            rows: [
                ['Kabir R.', 'Sick', 'Full day', 'Mobile app', 'Pending'],
                ['Meera N.', 'Casual', 'Full day', 'Web', 'Approved'],
                ['Asha S.', 'Birthday', 'Full day', 'Mobile app', 'Approved'],
                ['Dev P.', 'Sick', 'Full day', 'Mobile app', 'Approved'],
                ['Kabir R.', 'Casual', 'Half day', 'Web', 'Approved'],
            ],
        },
        'Quotas and rules': {
            tiles: [['Yearly quota', '33 days'], ['Leave types', '4'], ['Applied', 'Automatically']],
            columns: ['Leave type', 'Per year', 'Half day', 'Status'],
            rows: [
                ['Casual leave', '12 days', 'Allowed', 'On'],
                ['Sick leave', '8 days', 'Allowed', 'On'],
                ['Earned leave', '12 days', 'Allowed', 'On'],
                ['Birthday leave', '1 day', 'Not allowed', 'On'],
                ['Unpaid leave', 'No limit', 'Allowed', 'On'],
            ],
        },
        'One-click approvals': {
            tiles: [['Waiting', '1'], ['Approved', '4'], ['Rejected', '1']],
            columns: ['Employee', 'Request', 'Decided by', 'Status'],
            rows: [
                ['Kabir R.', 'Sick, 7 Dec', 'Reporting manager', 'Pending'],
                ['Meera N.', 'Casual, 3 Dec', 'HR', 'Approved'],
                ['Rohan V.', 'Unpaid, 11 – 17 Dec', 'HR', 'Approved'],
                ['Asha S.', 'Birthday, 12 Dec', 'Reporting manager', 'Approved'],
                ['Dev P.', 'Sick, 7 Dec', 'Reporting manager', 'Approved'],
                ['Tara M.', 'Casual, 28 Nov', 'Reporting manager', 'Rejected'],
            ],
        },
        'Clear balances': {
            tiles: [['Employees', '24'], ['Yearly quota', '33 days'], ['As of', '12 Dec']],
            columns: ['Employee', 'Casual', 'Sick', 'Earned', 'Birthday', 'Total left'],
            rows: [
                ['Asha S.', '11', '7', '12', '0', '30'],
                ['Kabir R.', '11.5', '7', '12', '1', '31.5'],
                ['Meera N.', '7', '6', '10', '1', '24'],
                ['Isha T.', '12', '8', '12', '1', '33'],
                ['Rohan V.', '4', '3', '6', '1', '14'],
            ],
        },
    },
    'task-sheet': {
        'The day’s tasks': {
            tiles: [['Tasks today', '5'], ['Time planned', '8h'], ['Work points', '21']],
            columns: ['Task', 'Project', 'Start – end', 'Points'],
            rows: [
                ['Home screen layout', 'Website revamp', '9:30 – 11:30', '5'],
                ['Icon set', 'Mobile app v2', '11:30 – 1:00', '4'],
                ['Banner options', 'Brand campaign', '2:00 – 3:30', '4'],
                ['Form screens', 'Client portal', '3:30 – 5:30', '6'],
                ['Review notes', 'Website revamp', '5:30 – 6:30', '2'],
            ],
        },
        'Linked to attendance': {
            tiles: [['Punched in', '20'], ['Plan written', '19'], ['Sheet sent', '6']],
            columns: ['Employee', 'Punch in', 'Day plan', 'Punch out', 'Sheet'],
            rows: [
                ['Asha S.', '09:28', '09:34', '—', 'Not yet'],
                ['Kabir R.', '09:31', '09:40', '6:35 PM', 'Submitted'],
                ['Meera N.', '10:12', '10:18', '—', 'Not yet'],
                ['Dev P.', '09:20', '09:26', '6:30 PM', 'Submitted'],
                ['Neel K.', '09:15', '09:22', '6:20 PM', 'Submitted'],
            ],
        },
        'Carry forward': {
            tiles: [['Moved today', '4'], ['Oldest', '3 days'], ['Done after moving', '9']],
            columns: ['Task', 'Owner', 'From', 'Moved to', 'Status'],
            rows: [
                ['Fix export button', 'Dev P.', '11 Dec', '12 Dec', 'Moved'],
                ['Write test cases', 'Kabir R.', '11 Dec', '12 Dec', 'Moved'],
                ['Campaign copy', 'Meera N.', '9 Dec', '12 Dec', 'Moved'],
                ['Banner options', 'Asha S.', '10 Dec', '11 Dec', 'Done'],
                ['Call summary', 'Isha T.', '8 Dec', '9 Dec', 'Done'],
            ],
        },
        Reviews: {
            tiles: [['Waiting', '2'], ['Approved', '3'], ['Sent back', '1']],
            columns: ['Employee', 'Tasks', 'Reviewer', 'Status'],
            rows: [
                ['Asha S.', '6', 'Team leader', 'Approved'],
                ['Kabir R.', '9', 'Team leader', 'Pending'],
                ['Meera N.', '4', 'Team leader', 'Approved'],
                ['Isha T.', '3', 'Team leader', 'Sent back'],
                ['Rohan V.', '5', 'Team leader', 'Pending'],
                ['Neel K.', '5', 'Team leader', 'Approved'],
            ],
        },
        Testing: {
            tiles: [['Test cases', '126'], ['Bugs found', '11'], ['Bugs fixed', '7']],
            columns: ['Project', 'Tester', 'Cases', 'Bugs', 'Status'],
            rows: [
                ['Website revamp', 'Kabir R.', '42', '3', 'Done'],
                ['Mobile app v2', 'Tara M.', '38', '5', 'In review'],
                ['Client portal', 'Kabir R.', '18', '2', 'Running'],
                ['Support desk setup', 'Tara M.', '28', '1', 'Done'],
            ],
        },
        Reports: {
            tiles: [['Sheets this week', '144'], ['Approved', '131'], ['Points', '2,860']],
            columns: ['Team', 'Sheets', 'Approved', 'Points'],
            rows: [
                ['Design', '24', '23', '480'],
                ['Development', '42', '38', '910'],
                ['Testing', '24', '22', '470'],
                ['Marketing', '24', '21', '430'],
                ['Support', '18', '17', '340'],
                ['Video', '12', '10', '230'],
            ],
        },
    },
    expenses: {
        Claims: {
            tiles: [['Claims', '5'], ['Total', '₹6,769'], ['Waiting', '3']],
            columns: ['Employee', 'Place visited', 'Purpose', 'Amount', 'Status'],
            rows: [
                ['Kabir R.', 'Client A office', 'Travel, 11 km', '₹480', 'Pending'],
                ['Asha S.', 'City cafe', 'Lunch with client', '₹1,250', 'Pending'],
                ['Dev P.', 'Home', 'Broadband', '₹799', 'Approved'],
                ['Meera N.', 'Event venue', 'Two nights stay', '₹3,600', 'Paid'],
                ['Rohan V.', 'Stationery shop', 'Printer cartridges', '₹640', 'Pending'],
            ],
        },
        'Google Maps links': {
            tiles: [['With a map link', '5'], ['Without', '0'], ['Cities', '2']],
            columns: ['Employee', 'Place visited', 'Date', 'Amount', 'Location'],
            rows: [
                ['Kabir R.', 'Client A office', '10 Dec', '₹480', 'Open map'],
                ['Asha S.', 'City cafe', '9 Dec', '₹1,250', 'Open map'],
                ['Meera N.', 'Event venue', '28 Nov', '₹3,600', 'Open map'],
                ['Rohan V.', 'Stationery shop', '24 Nov', '₹640', 'Open map'],
            ],
        },
        Approvals: {
            tiles: [['With manager', '2'], ['With accounts', '1'], ['Paid', '1']],
            columns: ['Claim', 'Manager', 'Accounts', 'Status'],
            rows: [
                ['Kabir R. · ₹480', 'Waiting', '—', 'Pending'],
                ['Asha S. · ₹1,250', 'Waiting', '—', 'Pending'],
                ['Rohan V. · ₹640', 'Approved', 'Waiting', 'Pending'],
                ['Dev P. · ₹799', 'Approved', 'Approved', 'Approved'],
                ['Meera N. · ₹3,600', 'Approved', 'Approved', 'Paid'],
            ],
        },
    },
    lifecycle: {
        Hiring: {
            tiles: [['Candidates', '6'], ['Interviews', '2'], ['Emails sent', '4']],
            columns: ['Candidate', 'Role', 'Interview', 'Email'],
            rows: [
                ['Ira J.', 'UI designer', '14 Dec, 11:00', 'Sent'],
                ['Zane M.', 'Backend developer', '15 Dec, 3:30 PM', 'Sent'],
                ['Nia B.', 'QA tester', 'Done, 8 Dec', 'Sent'],
                ['Lia D.', 'Support executive', 'Not set', 'Not yet'],
                ['Veer A.', 'App developer', 'Not set', 'Not yet'],
            ],
        },
        'Offer letters': {
            tiles: [['Generated', '3'], ['Emailed', '2'], ['Accepted', '1']],
            columns: ['Candidate', 'Role', 'Letter', 'Emailed', 'Status'],
            rows: [
                ['Omar L.', 'Content writer', 'Generated', '20 Nov', 'Joined'],
                ['Nia B.', 'QA tester', 'Generated', '10 Dec', 'Pending'],
                ['Ira J.', 'UI designer', 'Draft', '—', 'Not yet'],
            ],
        },
        Exit: {
            tiles: [['In notice', '1'], ['Relieved', '2'], ['Settlements left', '1']],
            columns: ['Employee', 'Last day', 'Relieving letter', 'Final settlement'],
            rows: [
                ['Arun D.', '31 Dec', 'Not yet', 'Not yet'],
                ['Sana Q.', '30 Nov', 'Issued', 'Pending'],
                ['Joy F.', '31 Oct', 'Issued', 'Paid'],
            ],
        },
        Records: {
            tiles: [['Employees', '24'], ['Complete files', '22'], ['Missing papers', '2']],
            columns: ['Employee', 'Joined', 'Department', 'File'],
            rows: [
                ['Asha S.', 'Mar 2023', 'Design', 'Complete'],
                ['Kabir R.', 'Aug 2023', 'Testing', 'Complete'],
                ['Meera N.', 'Jan 2024', 'Marketing', 'Complete'],
                ['Dev P.', 'Jun 2025', 'Development', 'Pending'],
                ['Omar L.', 'Dec 2026', 'Marketing', 'Pending'],
            ],
        },
    },
    performance: {
        Projects: {
            tiles: [['Projects', '6'], ['Milestones due', '4'], ['Scrum reports today', '5']],
            columns: ['Project', 'Next milestone', 'Due', 'Status'],
            rows: [
                ['Website revamp', 'Design sign-off', '18 Dec', 'On track'],
                ['Mobile app v2', 'Beta build', '22 Dec', 'On track'],
                ['Client portal', 'Scope review', '16 Dec', 'Pending'],
                ['Brand campaign', 'Ad drafts', '10 Dec', 'On hold'],
                ['Test automation', 'First suite', '30 Dec', 'On track'],
            ],
        },
        Performance: {
            tiles: [['Targets met', '78%'], ['Field visits', '14'], ['Forms due', '3']],
            columns: ['Employee', 'Target', 'Field visits', 'Form'],
            rows: [
                ['Meera N.', '8 of 10 leads', '6', 'Submitted'],
                ['Isha T.', '42 of 45 tickets', '0', 'Submitted'],
                ['Rohan V.', '11 of 14 tasks', '2', 'Pending'],
                ['Asha S.', '9 of 9 screens', '1', 'Submitted'],
                ['Dev P.', '7 of 10 tasks', '5', 'Pending'],
            ],
        },
    },
    'z-tickets': {
        'From their own apps': {
            tiles: [['Raised today', '2'], ['Bugs', '5'], ['Feature requests', '3']],
            columns: ['Ticket', 'Client', 'Raised from', 'Type', 'Status'],
            rows: [
                ['ZT-0108', 'Client A', 'Their mobile app', 'Bug', 'Resolved'],
                ['ZT-0107', 'Client B', 'Their web app', 'Feature', 'In progress'],
                ['ZT-0105', 'Client C', 'Their mobile app', 'Bug', 'In review'],
                ['ZT-0104', 'Client B', 'Their web app', 'Feature', 'Open'],
                ['ZT-0102', 'Client C', 'Their mobile app', 'Bug', 'In review'],
            ],
        },
        'Two-way updates': {
            tiles: [['Updates today', '6'], ['Open', '1'], ['Closed', '2']],
            columns: ['Ticket', 'Your team sets', 'Client sees', 'Updated'],
            rows: [
                ['ZT-0108', 'Resolved', 'Resolved', '1 hr ago'],
                ['ZT-0107', 'In progress', 'In progress', '2 hr ago'],
                ['ZT-0105', 'In review', 'In review', '3 hr ago'],
                ['ZT-0104', 'Open', 'Open', 'Yesterday'],
                ['ZT-0103', 'Closed', 'Closed', '9 Dec'],
            ],
        },
        'Email reports': {
            tiles: [['Weekly', 'Every Monday'], ['Monthly', 'On the 1st'], ['Sent so far', '18']],
            columns: ['Report', 'Period', 'Tickets', 'Status'],
            rows: [
                ['Weekly tickets', '7 – 13 Dec', '8', 'Scheduled'],
                ['Weekly tickets', '30 Nov – 6 Dec', '11', 'Sent'],
                ['Monthly tickets', 'November', '37', 'Sent'],
                ['Weekly tickets', '23 – 29 Nov', '9', 'Sent'],
                ['Monthly tickets', 'October', '42', 'Sent'],
            ],
        },
        'ClickUp integration': {
            tiles: [['Open bugs', '9'], ['Fixed this week', '7'], ['Developers', '4']],
            columns: ['Developer', 'Project', 'Open bugs', 'Fixed'],
            rows: [
                ['Kabir R.', 'Website revamp', '2', '5'],
                ['Dev P.', 'Mobile app v2', '4', '3'],
                ['Rohan V.', 'Client portal', '2', '1'],
                ['Asha S.', 'Website revamp', '1', '2'],
            ],
        },
    },
    communication: {
        'Push notifications': {
            tiles: [['Sent today', '38'], ['Opened', '31'], ['Devices', '24']],
            columns: ['Message', 'Type', 'Time', 'Status'],
            rows: [
                ['Your leave is approved', 'Approval', '10:05 AM', 'Sent'],
                ['Time to clock out', 'Reminder', '6:30 PM', 'Scheduled'],
                ['Break is running long', 'Reminder', '2:05 PM', 'Sent'],
                ['Year-end party on 24 Dec', 'Event', '11:00 AM', 'Sent'],
                ['New holiday list', 'News', 'Yesterday', 'Sent'],
            ],
        },
        'News and events': {
            tiles: [['Posts this month', '6'], ['Events coming', '2'], ['Departments', '6']],
            columns: ['Post', 'Visible to', 'Date', 'Status'],
            rows: [
                ['Year-end party', 'Everyone', '24 Dec', 'Scheduled'],
                ['Design review day', 'Design', '18 Dec', 'Scheduled'],
                ['New holiday list', 'Everyone', '11 Dec', 'Sent'],
                ['Release notes', 'Development, Testing', '8 Dec', 'Sent'],
                ['Campaign kickoff', 'Marketing', '2 Dec', 'Sent'],
            ],
        },
        Preferences: {
            tiles: [['Turned on', '4'], ['Turned off', '1'], ['Chosen by', 'Each employee']],
            columns: ['Notification', 'On your phone'],
            rows: [
                ['Approvals', 'On'],
                ['Clock in and out reminders', 'On'],
                ['Break reminders', 'On'],
                ['News', 'Off'],
                ['Events', 'On'],
            ],
        },
    },
};
