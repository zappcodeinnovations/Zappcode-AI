import useSeo from '../components/useSeo';
import UkMarketingFrame from '../components/uk-marketing/UkMarketingFrame';
import ClientWork from '../components/uk/ClientWork';
import EnquirySection from '../components/uk/EnquirySection';
import FirstClick from '../components/uk/FirstClick';
import WorkGallery from '../components/uk/WorkGallery';
import { useHashOnArrival, usePageLanguage } from '../components/uk/ukShared';
import { page } from '../data/ukEcommerceContent';

// /uk/digital-marketing: a landing page for UK online retailers, inside the homepage's header and footer.
// A series of poster panels: the offer, what we do and with what, selected client work, client results, and how to get in touch.
export default function UkDigitalMarketingPage() {
    useSeo(page.seoTitle, page.seoDescription);
    usePageLanguage('en-GB');
    useHashOnArrival();

    return (
        <UkMarketingFrame>
            <FirstClick />
            <WorkGallery />
            <ClientWork />
            <EnquirySection />
        </UkMarketingFrame>
    );
}
