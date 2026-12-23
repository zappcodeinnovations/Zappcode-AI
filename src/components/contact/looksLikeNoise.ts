// everyday English and Hinglish, plus the words people use about this business
const COMMON = new Set(
    ('a an and are as at be but by can do for from get has have hello hi how i in is it me my need no not of on or our ' +
    'please so that the this to us want we what when where why will with would you your help know more about tell ' +
    'demo product price pricing cost stock sales demand forecast forecasting inventory purchase order store shop retail ' +
    'business company team data report ai software platform agent agents erp pos partner partnership meeting call book ' +
    'thanks thank interested looking contact email problem issue season supply chain planning footwear ' +
    'hai hain ka ke ki ko se me mein aur nahi kya kaise chahiye mujhe hum hamara apna karna kar baat liye').split(' '),
);

/** One word that no one would type on purpose: keyboard mashing, not a language check. */
const odd = (word: string) => {
    if (/[.@/]/.test(word.slice(1, -1))) return false; // links, addresses, "Pvt.Ltd"
    const letters = word.toLowerCase().replace(/[^a-z]/g, '');
    return (
        letters.length > 24 ||
        /([a-z])\1{3}/.test(letters) || // "aaaa"
        /q(?!u)/.test(letters) || // "qw"
        /[^aeiouy]{6}/.test(letters) || // "hsbdjh"
        (letters.length > 4 && !/[aeiouy]/.test(letters))
    );
};

/** True when at least half of what was typed looks like mashed keys. */
export function looksLikeNoise(text: string) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    return words.length > 0 && words.filter(odd).length * 2 >= words.length;
}

/** For a written message: also true when hardly any of its words are everyday ones. Real sentences are full of them. */
export function looksLikeNonsense(text: string) {
    const latin = text.toLowerCase().match(/[a-z]+/g) ?? [];
    const known = latin.filter((w) => COMMON.has(w)).length;
    return looksLikeNoise(text) || (latin.length >= 3 && known < latin.length * 0.15);
}
