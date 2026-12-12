import type { ReactNode } from 'react';
import robot from '../../assets/robot-agent.webp';
import robotGreen from '../../assets/robot-agent-green.webp';
import hand from '../../assets/robot-hand.webp';
import handGreen from '../../assets/robot-hand-green.webp';

// The agent clock floating in a robot's open hand. The hand rocks gently up and down with the clock above it,
// and every blue light on the robot (eyes, headphones, shoulders, wrist) slowly turns green and back again,
// 10 seconds for the whole round. Green twins of the pictures fade in and out over the blue ones.
// Layers, back to front: the robot (without eyes or hand), its eyes,
// the far side of the light rings, a glow, the clock, the hand again so its fingers sit in front,
// and last the near side of the rings.
// Positions are percentages of the 1312×1199 robot picture.

const picture = 'pointer-events-none absolute inset-0 h-full w-full select-none';

// The two eye slits, end to end, in picture units. Each is drawn as a thin leaf shape.
const eyes = [
    { from: [518, 290], to: [607, 337] },
    { from: [800, 290], to: [711, 337] },
].map(({ from, to }) => {
    const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const n = [-(to[1] - from[1]) / length, (to[0] - from[0]) / length];
    const bow = (k: number) => `${(mid[0] + n[0] * k).toFixed(1)} ${(mid[1] + n[1] * k).toFixed(1)}`;
    return { path: `M ${from.join(' ')} Q ${bow(10)} ${to.join(' ')} Q ${bow(-10)} ${from.join(' ')} Z`, middle: mid };
});

// The colours the eyes drift between (the page's CSS holds the same pairs for the movement).
const colours = {
    blue: { main: '#3AA8FF', core: '#E4F7FF', glow: '#1D6FFF' },
};

// Live eyes: two glowing slits that flow from blue to green and back, on the same 10 second round as the rest.
function Eyes({ moving }: { moving: boolean }) {
    const look = colours.blue;   // what a visitor sees if movement is switched off
    const run = { animationPlayState: moving ? 'running' : 'paused' } as const;
    return (
        <svg viewBox="0 0 1312 1199" aria-hidden="true" className={picture} style={{ overflow: 'visible' }}>
            {eyes.map(({ path, middle }, i) => (
                <g key={i}>
                    <path className="agent-eye-glow" d={path} fill={look.glow} stroke={look.glow} strokeWidth="16" strokeLinejoin="round" opacity="0.55" style={{ filter: 'blur(9px)', ...run }} />
                    <path className="agent-eye" d={path} fill={look.main} stroke={look.main} strokeWidth="2" strokeLinejoin="round" style={run} />
                    <path className="agent-eye-core" d={path} fill={look.core} opacity="0.9" style={run} transform={`translate(${middle[0]} ${middle[1]}) scale(0.55) translate(${-middle[0]} ${-middle[1]})`} />
                </g>
            ))}
        </svg>
    );
}

const fadeOut = { maskImage: 'linear-gradient(to bottom, #000 84%, transparent 100%)' };

// Orbits round the lower half of the dial: their near sides sweep just under it, across the fingers.
const rings = [
    { cx: 645, cy: 712, rx: 415, ry: 140, tilt: -10, colour: '#38BDF8', seconds: 9 },
    { cx: 645, cy: 728, rx: 380, ry: 124, tilt: 9, colour: '#FB923C', seconds: 13 },
];

// One half of each ring: the far half goes behind the hand, the near half in front of it.
// Neither shows where it would pass behind the dial.
function Rings({ moving, near }: { moving: boolean; near: boolean }) {
    const side = near ? 'near' : 'far';
    return (
        <svg viewBox="0 0 1312 1199" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
            <mask id={`behind-dial-${side}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1312" height="1199">
                <rect width="1312" height="1199" fill="white" />
                {/* The dial's outline, in the same picture units used to place the clock. */}
                <circle cx="645" cy="588" r="258" fill="black" />
            </mask>
            <g mask={`url(#behind-dial-${side})`} fill="none">
                {rings.map((ring, i) => (
                    <g key={ring.colour} className={ring.colour === '#38BDF8' ? 'agent-ring' : undefined} style={{ animationPlayState: moving ? 'running' : 'paused' }} transform={`rotate(${ring.tilt} ${ring.cx} ${ring.cy})`} stroke={ring.colour}>
                        <clipPath id={`ring-${side}-${i}`}>
                            <rect x="0" y={near ? ring.cy : ring.cy - ring.ry - 20} width="1312" height={ring.ry + 20} />
                        </clipPath>
                        <g clipPath={`url(#ring-${side}-${i})`}>
                            <ellipse cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} strokeOpacity={near ? 0.45 : 0.2} strokeWidth={near ? 2.5 : 2} />
                            {/* A bright stretch that travels round the ring. */}
                            <ellipse
                                cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry}
                                pathLength="1000" strokeDasharray="170 830" strokeWidth={near ? 5 : 3} strokeLinecap="round"
                                strokeOpacity={near ? 1 : 0.7}
                                className="ai-orbit"
                                style={{ animationDuration: `${ring.seconds}s`, animationPlayState: moving ? 'running' : 'paused' }}
                            />
                        </g>
                    </g>
                ))}
            </g>
        </svg>
    );
}

export default function RobotClock({ moving, children }: { moving: boolean; children: ReactNode }) {
    return (
        <div className="mx-auto w-full max-w-[min(100%,calc((100svh-7rem)*1.094),760px)] overflow-hidden">
            {/* Phones zoom in on the hand so the clock stays big enough to use. */}
            <div className="relative aspect-[1312/1199] max-sm:-ml-[20%] max-sm:w-[140%] [container-type:inline-size]">
                <img src={robot} alt="" width={1312} height={1199} loading="lazy" className={picture} style={fadeOut} />
                <img src={robotGreen} alt="" width={1312} height={1199} loading="lazy" className={`${picture} agent-tint opacity-0`} style={{ ...fadeOut, animationPlayState: moving ? 'running' : 'paused' }} />
                <Eyes moving={moving} />

                <Rings moving={moving} near={false} />
                {/* The lens and the clock float up and down together, in step with the hand. */}
                <div className="agent-float pointer-events-none absolute inset-0" style={{ animationPlayState: moving ? 'running' : 'paused' }}>
                {/* A dark lens behind the clock keeps it readable against the white armour. */}
                <div aria-hidden="true" className="absolute left-[30.4%] top-[28.5%] aspect-square w-[37.5%] rounded-full bg-[radial-gradient(closest-side,rgba(7,8,26,0.98)_0%,rgba(7,8,26,0.96)_88%,rgba(7,8,26,0)_100%)] shadow-[0_24px_70px_rgba(15,23,42,0.35)]" />

                {/* Placed so the clock floats just clear of every fingertip, with the eyes still showing. */}
                <div className="pointer-events-auto absolute left-[29.05%] top-[22.7%] w-[40.2%]">{children}</div>
                </div>


                {/* The hand rocks about the wrist; its green twin rocks with it. */}
                <div className="agent-hand pointer-events-none absolute inset-0 drop-shadow-[0_8px_14px_rgba(15,23,42,0.25)]" style={{ animationPlayState: moving ? 'running' : 'paused' }}>
                    <img src={hand} alt="" width={1312} height={1199} loading="lazy" className={picture} style={fadeOut} />
                    <img src={handGreen} alt="" width={1312} height={1199} loading="lazy" className={`${picture} agent-tint opacity-0`} style={{ ...fadeOut, animationPlayState: moving ? 'running' : 'paused' }} />
                </div>
                <Rings moving={moving} near />
            </div>
        </div>
    );
}
