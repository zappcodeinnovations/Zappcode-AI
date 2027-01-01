import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import mark from '../../assets/intro-mark.webp';
import { curtainDue, curtainPlayed, openCurtain } from './curtain';
import { playOpening } from './openingScene';

// The opening film: a spark wakes, nine nodes (one for each agent) feed it, their light gathers into
// the logo, and the camera goes through the robot's visor into the homepage underneath.
// The picture is drawn in openingScene.ts; the words are real text, moved by CSS.
// Any click, key, scroll or swipe goes straight to the homepage.

const NAME = 'ZAPPCODE AI';
const TAGLINE = ['THINK.', 'ACT.', 'EVOLVE.'];
const order = (i: number) => ({ '--i': i }) as CSSProperties;

export default function OpeningCurtain() {
    const [shown, setShown] = useState(curtainDue);
    const root = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const button = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const box = root.current;
        if (!shown || !box || !canvas.current) return;
        curtainPlayed();

        const finish = () => { openCurtain(); setShown(false); };
        const film = playOpening(canvas.current, mark, {
            layout: (below) => box.style.setProperty('--below', `${below}px`),
            words: () => box.classList.add('opening-words'),
            leave: () => box.classList.add('opening-leave'),
            reveal: openCurtain,
            done: finish,
        });
        if (!film) {
            const frame = requestAnimationFrame(finish); // no WebGL: straight to the homepage
            return () => cancelAnimationFrame(frame);
        }

        const key = (event: KeyboardEvent) => {
            if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
            if (event.key === 'Tab') { // to the skip button, not to something hidden behind the film
                event.preventDefault();
                button.current?.focus();
                return;
            }
            film.skip();
        };
        window.addEventListener('keydown', key);
        window.addEventListener('wheel', film.skip, { passive: true });
        window.addEventListener('touchmove', film.skip, { passive: true });
        const giveUp = window.setTimeout(finish, 11_000);
        return () => {
            film.stop();
            window.clearTimeout(giveUp);
            window.removeEventListener('keydown', key);
            window.removeEventListener('wheel', film.skip);
            window.removeEventListener('touchmove', film.skip);
        };
    }, [shown]);

    if (!shown) return null;

    return (
        // a click anywhere, the button included, is heard by the film through the canvas's parent
        <div ref={root} className="opening">
            <canvas ref={canvas} aria-hidden="true" className="opening-film" />
            <div aria-hidden="true" translate="no" className="opening-lockup font-head">
                <p className="opening-name">
                    {[...NAME].map((letter, i) => (
                        <span key={i} style={order(i - (NAME.length - 1) / 2)}>{letter === ' ' ? '\u00A0' : letter}</span>
                    ))}
                </p>
                <p className="opening-tagline">
                    <i className="opening-line" />
                    {TAGLINE.map((word, i) => <span key={word} style={order(i)}>{word}</span>)}
                    <i className="opening-line" />
                </p>
            </div>
            <button ref={button} type="button" className="opening-skip">Skip intro</button>
        </div>
    );
}
