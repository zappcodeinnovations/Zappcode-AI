import { BellRing, Boxes, LineChart, Plug } from 'lucide-react';
import ProductPageLayout from '../../components/ProductPageLayout';
import { products } from '../../data/products';

const steps = [
    { title: 'Think', description: 'Reads sales history from your ERP, POS or spreadsheets.' },
    { title: 'Act', description: 'Forecasts demand and suggests when to reorder.' },
    { title: 'Evolve', description: 'Compares forecasts with actual sales and adjusts.' },
];

const features = [
    { icon: LineChart, title: 'Demand Forecasts', description: 'Predict upcoming demand from your sales history.' },
    { icon: Boxes, title: 'Stock Planning', description: 'See what to reorder and when.' },
    { icon: BellRing, title: 'Early Alerts', description: 'Spot likely stock-outs and overstock sooner.' },
    { icon: Plug, title: 'Works With Your Data', description: 'Connect your ERP, POS or spreadsheets.' },
];

export default function DemandAiTemplatePage() {
    return (
        <ProductPageLayout
            product={products.demand}
            headline="Know what your customers will need next"
            intro="Zappcode AI turns your sales data into forecasts your team can plan around."
            stepsTitle="How the AI Works"
            steps={steps}
            features={features}
        />
    );
}
