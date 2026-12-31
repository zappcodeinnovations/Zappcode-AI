import { cta } from '../../data/ukEcommerceContent';
import { ENQUIRY, orangeButton } from './ukShared';

/** The consultation button: the same square orange block wherever it appears, always leading to the form. */
export default function EnquiryLink({ className = '' }: { className?: string }) {
    return (
        <a href={ENQUIRY} className={`group w-full sm:w-auto ${orangeButton} ${className}`}>
            {cta.full}
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 shrink-0 fill-none stroke-current stroke-2 transition-transform duration-180 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none">
                <path d="M3 10h13M10.5 4.5 16 10l-5.5 5.5" />
            </svg>
        </a>
    );
}
