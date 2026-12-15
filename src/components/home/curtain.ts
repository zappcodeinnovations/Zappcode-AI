// The opening curtain plays once, when the site is opened or reloaded on the homepage.
// Coming to the homepage later by a link does not replay it.

let played = window.location.pathname !== '/';

export const curtainDue = () => !played && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const curtainPlayed = () => { played = true; };
