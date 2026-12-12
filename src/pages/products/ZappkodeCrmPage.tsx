import { Bell, ContactRound, KanbanSquare, PieChart } from 'lucide-react';
import ProductPageLayout from '../../components/ProductPageLayout';
import { products } from '../../data/products';

const steps = [
    { title: 'Think', description: 'Reads enquiries, calls and deal history.' },
    { title: 'Act', description: 'Scores each lead and reminds you to follow up.' },
    { title: 'Evolve', description: 'Learns from the deals you win and lose.' },
];

const features = [
    { icon: ContactRound, title: 'Lead Management', description: 'Capture every enquiry and assign an owner.' },
    { icon: KanbanSquare, title: 'Sales Pipeline', description: 'See each deal and the stage it is in.' },
    { icon: Bell, title: 'Follow-ups', description: 'Set reminders so no customer is forgotten.' },
    { icon: PieChart, title: 'Sales Reports', description: 'Understand where deals are won and lost.' },
];

export default function ZappkodeCrmPage() {
    return (
        <ProductPageLayout
            product={products.crm}
            headline="Know which lead to call first"
            intro="ZappKode CRM uses AI to rank your enquiries, so your sales team spends time where it counts."
            stepsTitle="How the AI Works"
            steps={steps}
            features={features}
        />
    );
}
