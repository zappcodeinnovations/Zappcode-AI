// Everything the /uk/digital-marketing page says, in one place.
//
// THE EVIDENCE RULE
// Every client picture is something the client has published, and every claim has a `source` the
// team can check. `source` is never shown on the page. Neither client has supplied sales figures,
// so the results below are what could be verified on their live stores. When a sales figure is
// approved, it replaces that client's `figures` (see Client results).

import crickBoots from '../assets/uk-work/crick-boots-819.webp';
import othAdvertL from '../assets/uk-work/oth-advert-1024.webp';
import othAdvertS from '../assets/uk-work/oth-advert-640.webp';
import othShortcutsPoster from '../assets/uk-campaign/oth-shortcuts-phone-780.webp';
import othHolidayPoster from '../assets/uk-campaign/oth-home-phone-780.webp';
import crickGuidePoster from '../assets/uk-campaign/crick-guide-phone-780.webp';
import crickHomePoster from '../assets/uk-campaign/crick-home-tall-780.webp';

export const agency = {
    company: 'ZappKode Solutions',
    // Confirmed in src/data/zappkodeContent.ts as the address for projects and services.
    email: 'sales@zappkode.com',
};

export const page = {
    seoTitle: 'Digital marketing for UK e-commerce brands | Zappcode.AI',
    seoDescription:
        'We help UK online retailers reach the right shoppers, turn more visits into purchases and bring customers back. Book your free growth consultation.',
};

/** Every one of these goes to the same enquiry form. */
export const cta = { full: 'Book your free growth consultation', results: 'See client results' };

// ── Hero ────────────────────────────────────────────────────────────────────────────────────

export const hero = {
    eyebrow: 'Digital marketing for UK e-commerce brands',
    /** Two large lines; the last word is set in the logo's orange. */
    headline: ['Drive more', 'orders.'],
    lead: 'Grow your e-commerce brand.',
    intro: 'We help you reach the right shoppers and turn more visits into orders.',
};

// ── From first click to checkout ────────────────────────────────────────────────────────────
// Services and platforms are named only where the project supports them: src/data/zappkodeContent.ts
// ("SEO, Google and social ads, email and content"), the agency's own adverts (AEO, CRO) and the theme
// work on both client stores. A platform shows its logo only from an approved file; there are none
// yet, so each appears as its name. A row with no confirmed tool shows none rather than a guess.

export type Platform = { name: string; /** an approved logo file, when there is one */ logo?: string; source: string };

export const journey = {
    title: ['From first click to ', 'checkout.'],
    phone: {
        alt: 'Off The Hook London’s women’s boots page on a phone, with one-tap shortcuts for ankle, knee-high and Chelsea boots above the products',
        caption: 'Off The Hook London: the style shortcuts we added to the women’s boots page',
        // Captured from offthehooklondon.com on 18 December 2026, like uk-work/oth-shortcuts-780.webp. Still to be approved.
        source: 'src/assets/uk-campaign/oth-shortcuts-phone-780.webp',
    },
    rows: [
        {
            title: 'Reach the right shoppers',
            platforms: [
                { name: 'Meta Ads', source: 'The agency’s own adverts; zappkodeContent.ts lists “social ads”' },
                { name: 'Google Ads', source: 'zappkodeContent.ts services: “SEO, Google and social ads”' },
                { name: 'SEO', source: 'zappkodeContent.ts services' },
                { name: 'AEO', source: 'The agency’s own adverts' },
            ] as Platform[],
            text: 'We run ads where shoppers scroll and search, and help Google (SEO) and AI assistants such as ChatGPT (AEO) recommend your products.',
        },
        {
            title: 'Make buying easier',
            platforms: [
                {
                    name: 'Shopify',
                    source: 'Both client stores: theme commits 412ae32 and 1a94859 on Shopify-style /collections and /blogs/blog addresses. To be confirmed by the team.',
                },
                // WooCommerce: not in the project content. Add it here once the team confirms it.
            ] as Platform[],
            text: 'We make products easier to find and checkout simpler, then test each change to keep the ones that win more orders.',
        },
        {
            title: 'See what drives sales',
            // No analytics or tracking tool is named anywhere in the project. Add the verified ones here.
            platforms: [] as Platform[],
            text: 'We track which campaigns lead to orders and where shoppers leave before they buy.',
        },
    ],
};

// ── Client results ──────────────────────────────────────────────────────────────────────────
// Neither client has supplied orders, revenue, conversion rate or ad-spend figures. Each result is
// therefore a count made on the live store before and after our change, with the date it applies to.
// When an approved sales figure arrives, replace `figures` with it, over comparable periods, and
// rewrite `summary` from the two numbers. A result with no verified figures leaves `figures` out:
// the report then shows `summary` alone, as the qualitative outcome.

export type Picture = { src: string; srcSet?: string; width: number; height: number; alt: string; caption: string; source: string };

export type CaseStudy = {
    id: string;
    client: string;
    /** One approved campaign or storefront picture. */
    picture: Picture;
    /** In plain English, as a visitor would say it. */
    metric: string;
    figures?: { before: { value: string; date: string }; after: { value: string; date: string } };
    /** One sentence on what the difference means, worked out from the figures. */
    summary: string;
    /** The one piece of work the result follows from. */
    changed: string;
    source: string;
    /** The live page where the change can be seen. */
    live: { label: string; href: string };
};

export const results = {
    title: 'What changed for our clients?',
    chooser: 'Choose a client',
    before: 'Before working with us',
    after: 'After working with us',
    changed: 'What we changed',
};

export const caseStudies: CaseStudy[] = [
    {
        id: 'off-the-hook-london',
        client: 'Off The Hook London', // spelt this way on offthehooklondon.com
        picture: {
            src: othAdvertL,
            srcSet: `${othAdvertS} 640w, ${othAdvertL} 1024w`,
            width: 1024,
            height: 1365,
            alt: 'Christmas sale advert: a woman in tan knee-high boots strides past shop windows hung with garlands, with the words “Sleigh Your Style. Upto 40% off!”',
            caption: 'Off The Hook London’s Christmas sale advert, December 2026',
            source: 'Live on offthehooklondon.com, checked 18 December 2026. Who made it is still to be confirmed, so the caption credits the store.',
        },
        metric: 'Women’s styles a shopper can reach with a one-tap shortcut',
        figures: {
            before: { value: '0', date: 'Until 10 Dec 2026' },
            after: { value: '171', date: 'On 15 Dec 2026' },
        },
        // 171 ÷ 215 = 79.5%, so "about 4 in 5"
        summary: 'Shoppers can now jump straight to 171 of the 215 women’s styles, about 4 in 5, where before they had only a category and colour menu.',
        changed: 'We added one-tap shortcuts above the women’s boots, shoes and sandals pages, each leading to a single style such as ankle, knee-high, Chelsea or Western boots.',
        source: 'Theme commit 412ae32, 10 December 2026; keyword-product-audit-20261215, section 2 (171 of 215 on 15 December 2026). Before the commit the only menu was the automatic category and colour one.',
        live: { label: 'See the shortcuts live', href: 'https://www.offthehooklondon.com/collections/women-chunky-chelsea-leather-boots-london' },
    },
    {
        id: 'thomas-crick-uk',
        client: 'Thomas Crick UK', // thomascrick.com calls itself "Thomas Crick UK"
        picture: {
            src: crickBoots,
            width: 819,
            height: 893,
            alt: 'A man in a navy shirt and stone chinos sits on a rock, wearing polished brown Chelsea boots',
            caption: 'Brown Chelsea boots, from the Thomas Crick UK homepage',
            source: 'thomascrick.com homepage (sec-3-img-2.jpg), checked 18 December 2026',
        },
        metric: 'Headlines at the top of the “What to wear with brown boots” style guide',
        figures: {
            before: { value: '2', date: 'Until 14 Dec 2026' },
            after: { value: '1', date: 'On 18 Dec 2026' },
        },
        summary: 'Readers now meet one clear headline instead of two stacked on top of each other, and all 10 of the store’s style guides open the same way.',
        changed: 'We changed the page template behind the style guides, so each one opens with a single, clear headline, and left every guide’s title in search results as it was.',
        source: 'Theme commit 1a94859, 14 December 2026; every guide listed at thomascrick.com/blogs/blog checked on 18 December 2026 (10 of 10 with one headline).',
        live: { label: 'Read the guide live', href: 'https://www.thomascrick.com/blogs/blog/what-to-wear-with-brown-boots-for-men' },
    },
];

// ── Selected client work ────────────────────────────────────────────────────────────────────

export const selectedWork = {
    title: 'Selected client work',
    open: 'View case study',
    back: 'Back to work',
    previous: 'Previous project',
    next: 'Next project',
    pause: 'Pause the gallery',
    play: 'Play the gallery',
    changed: 'What we changed',
    result: 'The result',
};

export type Accent = 'orange' | 'magenta' | 'violet' | 'cyan';

export type WorkPoster = {
    id: string;
    /** the case study it opens, one of caseStudies[].id */
    study: string;
    title: string;
    /** one sentence; it claims as our work only what the case study records */
    description: string;
    image: {
        src: string;
        width: number;
        height: number;
        alt: string;
        /** where the 3:4 crop centres, as fractions across and down the picture (CSS object-position) */
        focus: [number, number];
    };
    accent: Accent;
    source: string;
};

// Every poster is a genuine client asset: an advert, a storefront captured on a phone, or product photography.
// Clients alternate around the orbit. Six posters leave the loop open rather than crowded.
export const workPosters: WorkPoster[] = [
    {
        id: 'oth-christmas',
        study: 'off-the-hook-london',
        title: 'Christmas sale advert',
        description: 'The ‘Sleigh Your Style’ Christmas sale, as shoppers saw it on the storefront in December 2026.',
        image: {
            src: othAdvertL, width: 1024, height: 1365, focus: [0.5, 0.5],
            alt: 'Christmas sale advert: a woman in tan knee-high boots strides past shop windows hung with garlands, with the words “Sleigh Your Style. Upto 40% off!”',
        },
        accent: 'orange',
        source: 'uk-work/oth-advert-1024.webp, live on offthehooklondon.com, checked 18 December 2026. Who made the advert is not confirmed, so the description does not claim it.',
    },
    {
        id: 'crick-boots',
        study: 'thomas-crick-uk',
        title: 'Brown Chelsea boots',
        description: 'Brown Chelsea boots, photographed for the Thomas Crick UK homepage.',
        image: {
            src: crickBoots, width: 819, height: 893, focus: [0.42, 0.5],
            alt: 'A man in a navy shirt and stone chinos sits on a rock, wearing polished brown Chelsea boots',
        },
        accent: 'cyan',
        source: 'uk-work/crick-boots-819.webp, thomascrick.com homepage (sec-3-img-2.jpg), checked 18 December 2026. The photographer is not credited, so the description does not claim it.',
    },
    {
        id: 'oth-shortcuts',
        study: 'off-the-hook-london',
        title: 'Style shortcuts',
        description: 'One-tap shortcuts on the women’s boots page now take shoppers straight to ankle, knee-high, Chelsea or Western boots.',
        image: {
            src: othShortcutsPoster, width: 780, height: 1260, focus: [0.5, 0],
            alt: 'Off The Hook London’s women’s boots page on a phone, with one-tap shortcuts for ankle, knee-high and Chelsea boots above the products',
        },
        accent: 'magenta',
        source: 'uk-campaign/oth-shortcuts-phone-780.webp, captured 18 December 2026; the work is theme commit 412ae32.',
    },
    {
        id: 'crick-guide',
        study: 'thomas-crick-uk',
        title: 'Style guide template',
        description: 'All 10 of the store’s style guides now open with a single, clear headline.',
        image: {
            src: crickGuidePoster, width: 780, height: 1260, focus: [0.5, 0],
            alt: 'The Thomas Crick UK guide “What to wear with brown boots for men” on a phone, opening with a single headline',
        },
        accent: 'violet',
        source: 'uk-campaign/crick-guide-phone-780.webp; the work is theme commit 1a94859, 10 of 10 guides checked on 18 December 2026.',
    },
    {
        id: 'oth-holiday',
        study: 'off-the-hook-london',
        title: 'Holiday Edit on mobile',
        description: 'The store’s ‘Holiday Edit’ sale, up to 40% off, on the mobile homepage.',
        image: {
            src: othHolidayPoster, width: 780, height: 1260, focus: [0.5, 0],
            alt: 'Off The Hook London’s mobile homepage: a woman in a dark coat and black knee-high boots walks past a doorway, under the words “Upto 40% off! Holiday Edit”',
        },
        accent: 'orange',
        source: 'uk-campaign/oth-home-phone-780.webp, captured from offthehooklondon.com. Who made the banner is not confirmed, so the description does not claim it.',
    },
    {
        id: 'crick-home',
        study: 'thomas-crick-uk',
        title: 'Mobile homepage',
        description: 'The Thomas Crick UK homepage on a phone, opening with its ‘Elevate your journey’ sale.',
        image: {
            src: crickHomePoster, width: 780, height: 1068, focus: [0.5, 0],
            alt: 'Thomas Crick UK’s mobile homepage: brown tasselled loafers beside a “Sale, up to 15% off” badge, above the words “Elevate your journey”',
        },
        accent: 'cyan',
        source: 'uk-campaign/crick-home-tall-780.webp, captured from thomascrick.com. Who designed the homepage is not confirmed, so the description does not claim it.',
    },
];

// ── Enquiry ─────────────────────────────────────────────────────────────────────────────────

export type GoalId = 'reach' | 'convert' | 'return';

export const enquiryCopy = {
    title: ['Where would you like your store to ', 'grow?'],
    intro: 'Send us a few details and we’ll reply by email to arrange your free growth consultation.',
    question: 'Choose a goal',
    goals: [
        { id: 'reach', label: 'Find new customers' },
        { id: 'convert', label: 'Increase orders' },
        { id: 'return', label: 'Improve repeat sales' },
    ] satisfies { id: GoalId; label: string }[],
    prompt: 'Anything you’d like us to know',
    submit: 'Request my free consultation',
};

/**
 * Enquiries go through the EmailJS account and template the London event forms already use
 * (LondonNavbar.tsx, LondonEventPage.tsx), so they reach the same inbox. These are public,
 * browser-side identifiers. The template's field names are fixed, hence the mapping in EnquirySection.
 */
export const enquiryDestination = {
    url: 'https://api.emailjs.com/api/v1.0/email/send',
    serviceId: 'service_sz5rk8z',
    templateId: 'template_25gmazl',
    publicKey: 'XngtQj2zxYRWGVbqS',
};
