import { BarChart3, CreditCard, FileText, Percent } from 'lucide-react';
import ProductPageLayout from '../../components/ProductPageLayout';
import { products } from '../../data/products';

const steps = [
    { title: 'Think', description: 'Reads invoices, due dates and past payment behaviour.' },
    { title: 'Act', description: 'Flags payments at risk so you can follow up early.' },
    { title: 'Evolve', description: 'Sharpens its warnings as each invoice is settled.' },
];

const features = [
    { icon: FileText, title: 'Invoicing', description: 'Create and send clear, professional invoices.' },
    { icon: CreditCard, title: 'Payment Tracking', description: 'See what is paid, pending and overdue.' },
    { icon: Percent, title: 'Taxes & Discounts', description: 'Apply them consistently on every bill.' },
    { icon: BarChart3, title: 'Reports', description: 'Review revenue and outstanding amounts.' },
];

export default function ZBillingPage() {
    return (
        <ProductPageLayout
            product={products.billing}
            headline="See late payments before they happen"
            intro="Z-Billing handles your invoices and uses AI to point out the ones that need a follow-up."
            stepsTitle="How the AI Works"
            steps={steps}
            features={features}
        />
    );
}
