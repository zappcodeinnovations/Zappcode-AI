// Shared text and button styles for the homepage. Square edges throughout.

export const headline = 'font-head font-light tracking-[-0.035em] text-balance';
// One size for every section heading on the homepage, so none looks bigger than its neighbour.
export const sectionTitle = 'text-[clamp(1.9rem,3.8vw,3.25rem)] leading-[1.1]';
export const h2 = `${headline} ${sectionTitle}`;

const button =
    'inline-flex items-center justify-center px-8 py-4 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400';
export const buttons = {
    orange: `${button} bg-orange-500 text-[#07081A] hover:bg-orange-400`,
    ghost: `${button} border border-white/25 text-white hover:bg-white/10`,
    dark: `${button} bg-[#07081A] text-white hover:bg-blue-700`,
    // the outlined button for pale sections
    ghostLight: `${button} border border-[#0B1030]/25 text-[#0B1030] hover:bg-[#0B1030]/5`,
};
