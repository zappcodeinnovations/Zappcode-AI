import type { ComponentType } from 'react';
import { BillingDemo, CrmDemo, DemandDemo, HrmsDemo } from '../components/ProductDemos';

export type Product = {
    name: string;
    path: string;
    description: string;
    Demo: ComponentType<{ light?: boolean }>;
};

export const products = {
    hrms: {
        name: 'ZEMS-HRMS',
        path: '/products/zems-hrms',
        description: 'Attendance, leave, payroll and daily task sheets for your whole team.',
        Demo: HrmsDemo,
    },
    demand: {
        name: 'ZappcodeAI+',
        path: '/products/demand-ai',
        description: 'AI forecasts that show what to stock before you run short.',
        Demo: DemandDemo,
    },
    billing: {
        name: 'Z-Billing',
        path: '/products/z-billing',
        description: 'Invoicing that points out which payments are at risk.',
        Demo: BillingDemo,
    },
    crm: {
        name: 'ZappKode CRM',
        path: '/products/zappkode-crm',
        description: 'A CRM that ranks your leads so you know who to call first.',
        Demo: CrmDemo,
    },
} satisfies Record<string, Product>;

export const productList: Product[] = Object.values(products);
