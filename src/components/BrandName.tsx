// Writes a product name with its trailing "+" above the "AI": "ZappcodeAI+" is one word on one line,
// with the plus raised just after the I. Names without a trailing "+" are written as they are.

export default function BrandName({ name }: { name: string }) {
    const match = /^(.*?)(AI)\+$/.exec(name);
    if (!match) return <>{name}</>;
    const [, before, word] = match;
    return (
        <>
            {before}
            {word}
            <span aria-hidden="true" className="relative -top-[0.6em] ml-[0.04em] text-[0.7em] font-bold leading-none">+</span>
            <span className="sr-only">+</span>
        </>
    );
}

// Ordinary text in which every "ZappcodeAI+" is written with the plus raised after the I.
export function BrandText({ text }: { text: string }) {
    return (
        <>
            {text.split(/(ZappcodeAI\+)/).map((part, i) => (part === 'ZappcodeAI+' ? <BrandName key={i} name={part} /> : part))}
        </>
    );
}
