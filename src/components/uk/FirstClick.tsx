import othShortcutsPhone from '../../assets/uk-campaign/oth-shortcuts-phone-780.webp';
import { journey } from '../../data/ukEcommerceContent';
import Panel from './Panel';
import { body, display } from './ukShared';

// Panel 2: what we do and the platforms we do it with. A real storefront in a dark phone on the left; on
// the right three ruled rows, each a retailer's question, the platforms behind it and one sentence.
// On phones the rows come first and the phone follows.

export default function FirstClick() {
    return (
        <Panel id="services" labelledBy="services-title" from="left">
            <div className="flex flex-col py-12 lg:grid lg:grid-cols-12 lg:gap-x-6 lg:py-20">
                <h2 id="services-title" className={`${display} text-[clamp(2.5rem,6.2vw,6.25rem)] leading-[0.95] text-balance lg:col-span-10`}>
                    {journey.title[0]}<span className="text-uk-orange">{journey.title[1]}</span>
                </h2>

                <figure className="order-last mt-12 self-center lg:order-none lg:col-span-4 lg:row-start-2 lg:mt-16 lg:self-start">
                    {/* a dark handset, lit from the left like the panel */}
                    <div className="mx-auto w-[min(17rem,72vw)] rounded-[2.75rem] bg-[#060506] p-2.5 shadow-[-28px_30px_60px_-20px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_246_233/0.14),-1px_0_0_0_rgb(249_134_16/0.35)] lg:mx-0 lg:w-[min(19rem,100%)]">
                        {/* a status bar holds the camera, so the store's own header shows in full beneath it */}
                        <div className="relative overflow-hidden rounded-[2.2rem] bg-white pt-8">
                            <span aria-hidden="true" className="absolute top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-[#060506]" />
                            <img src={othShortcutsPhone} width={780} height={1260} alt={journey.phone.alt} loading="lazy" className="aspect-[9/16] w-full object-cover object-top" />
                        </div>
                    </div>
                    <figcaption className="mx-auto mt-4 max-w-[17rem] text-[15px] leading-snug text-uk-fog lg:mx-0 lg:max-w-[19rem]">{journey.phone.caption}</figcaption>
                </figure>

                <ol className="mt-10 border-b border-uk-cream/15 lg:col-span-7 lg:col-start-6 lg:row-start-2 lg:mt-16">
                    {journey.rows.map((row, i) => (
                        <li key={row.title} className="grid gap-y-3 border-t border-uk-cream/15 py-7 sm:grid-cols-[3rem_minmax(0,1fr)] lg:py-9">
                            <span aria-hidden="true" className="pt-1 text-[15px] font-medium text-uk-fog tabular-nums">0{i + 1}</span>
                            <div>
                                <h3 className={`${display} text-[clamp(1.625rem,2.6vw,2.375rem)] leading-[1.08] tracking-[-0.035em]`}>{row.title}</h3>
                                {row.platforms.length > 0 && (
                                    <ul aria-label={`${row.title}: platforms`} className="mt-3 flex flex-wrap gap-2">
                                        {row.platforms.map((platform) => (
                                            <li key={platform.name} className="inline-flex min-h-9 items-center gap-2 border border-uk-cream/25 px-3 text-[15px] font-semibold text-uk-cream sm:text-[16px]">
                                                {platform.logo && <img src={platform.logo} alt="" width={18} height={18} className="h-[18px] w-auto" />}
                                                {platform.name}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <p className={`mt-3 max-w-[36rem] text-pretty text-uk-cream/80 ${body}`}>{row.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </Panel>
    );
}
