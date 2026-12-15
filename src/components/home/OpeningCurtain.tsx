import { useEffect, useState } from 'react';
import { curtainDue, curtainPlayed } from './curtain';

// The name on a light sheet, which lifts off the page with a brand-coloured sheet following it.
// CSS does the moving and the hiding, so a slow script never leaves the page covered.
export default function OpeningCurtain() {
    const [shown, setShown] = useState(curtainDue);

    useEffect(() => {
        curtainPlayed();
        const skip = (event: KeyboardEvent) => { if (event.key === 'Escape') setShown(false); };
        window.addEventListener('keydown', skip);
        return () => window.removeEventListener('keydown', skip);
    }, []);

    if (!shown) return null;

    return (
        <div
            aria-hidden="true"
            className="opening"
            onClick={() => setShown(false)}
            onAnimationEnd={(event) => { if (event.target === event.currentTarget) setShown(false); }}
        >
            <span className="opening-sheet opening-sheet-follow bg-gradient-brand" />
            <span className="opening-sheet opening-sheet-front">
                {/* written the same way as the line above the headline */}
                <span translate="no" className="opening-name font-head font-semibold tracking-tight">
                    Zappkode <span className="text-gradient-brand">AI</span>
                </span>
            </span>
        </div>
    );
}
