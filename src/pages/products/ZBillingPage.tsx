import { BarChart3, CreditCard, FileText, Percent } from 'lucide-react';
import ProductPageLayout from '../../components/ProductPageLayout';
import useSeo from '../../components/useSeo';
import { products } from '../../data/products';

const seo = {
    title: 'Billing Software for Businesses | Z Billing by Zappcode',
    description:
        'Simplify business billing with Z Billing. Manage invoices, streamline billing processes and improve business efficiency with easy-to-use billing software.',
};

const steps = [
    { title: 'Think', description: 'Reads invoices, tracks due dates and analyses past payment behaviour with online billing software.' },
    { title: 'Act', description: 'Identify at-risk payments early with business billing software and follow up promptly to improve payment management.' },
    { title: 'Evolve', description: 'Billing system software provides real-time updates as each invoice is settled.' },
];

const featuresIntro =
    'Explore the powerful features of Z-Billing, designed to simplify billing system software and streamline everyday financial operations. Manage invoices, track payments, monitor transactions, and access key billing insights from one platform. Everything you need to improve billing accuracy, save time, and manage your business more efficiently.';

const features = [
    { icon: FileText, title: 'Invoicing', description: 'Create and send clear, professional invoices.' },
    { icon: CreditCard, title: 'Payment Tracking', description: 'See what is paid, pending and overdue.' },
    { icon: Percent, title: 'Taxes & Discounts', description: 'Apply them consistently on every bill.' },
    { icon: BarChart3, title: 'Reports', description: 'Review revenue and outstanding amounts.' },
];

export default function ZBillingPage() {
    useSeo(seo.title, seo.description);

    return (
        <ProductPageLayout
            product={products.billing}
            headline="See late payments before they impact your cash flow."
            intro="Z-Billing handles your invoices and uses AI to point out the ones that need a follow-up."
            stepsTitle="How the AI Works"
            steps={steps}
            features={features}
            featuresIntro={featuresIntro}
        />
    );
}
