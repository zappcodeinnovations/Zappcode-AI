import { motion, useSpring, useTransform, type MotionValue } from 'framer-motion';
import gate from '../../assets/zappkode/gate.webp';
import palmLeft from '../../assets/zappkode/palm-left.webp';
import palmRight from '../../assets/zappkode/palm-right.webp';
import ground from '../../assets/zappkode/ground.webp';
import roof from '../../assets/zappkode/roof.webp';
import sign from '../../assets/zappkode/sign.webp';

// The office photo, put together one cut-out at a time by an overhead robot crane.
// `built` counts finished steps: 0 is an empty plot, 6 the whole building, 7 the lights on.

const SIZE = 1254; // the cut-outs are all this square, so they line up on top of each other
const DROP = 420; // how far above its place a piece starts
const PARKED = 96; // where the hook waits when there is nothing to carry
// The ground floor cut-out includes the gate, so it cannot be lowered over it without showing two
// gates. Its walls are raised from behind the gate instead, from this height to this one.
const WALLS = { from: 1000, to: 579 };

// Listed back to front, as the photo stacks them. `step` is when each one is lowered in, and
// (x, y) is the point where the hook holds it.
const PIECES = [
    { src: gate, step: 0, x: 706, y: 778 },
    { src: palmLeft, step: 3, x: 70, y: 345 },
    { src: palmRight, step: 4, x: 1190, y: 380 },
    { src: ground, step: 1, x: 560, y: WALLS.to, rises: true },
    { src: roof, step: 2, x: 556, y: 360 },
    { src: sign, step: 5, x: 560, y: 446 },
];
const BY_STEP = [...PIECES].sort((a, b) => a.step - b.step);

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const lifted = (progress: number) => DROP * (1 - progress) ** 1.4;
const wallTop = (progress: number) => WALLS.from - (WALLS.from - WALLS.to) * progress;

/** The piece on the hook right now, if one is part of the way down. */
function carrying(built: number) {
    const step = Math.floor(built);
    const progress = built - step;
    return step < BY_STEP.length && progress > 0.004 && progress < 0.996 ? { piece: BY_STEP[step], progress } : null;
}

function Piece({ src, step, rises, built, still }: { src: string; step: number; rises?: boolean; built: MotionValue<number>; still: boolean }) {
    const opacity = useTransform(built, (v) => clamp((v - step) * 4));
    const y = useTransform(built, (v) => (still || rises ? '0%' : `${(-lifted(clamp(v - step)) / SIZE) * 100}%`));
    const clipPath = useTransform(built, (v) => {
        const progress = clamp(v - step);
        return !rises || still || progress === 1 ? 'none' : `inset(${(wallTop(progress) / SIZE) * 100}% 0 0 0)`;
    });
    return (
        <motion.img src={src} alt="" aria-hidden="true" draggable={false} style={{ opacity, y, clipPath }}
            className="absolute inset-0 h-full w-full select-none" />
    );
}

function Crane({ built }: { built: MotionValue<number> }) {
    // the trolley stays over the last piece it set down until there is a new one
    const trolley = useTransform(built, (v) => (carrying(v)?.piece ?? BY_STEP[Math.max(0, Math.min(5, Math.ceil(v) - 1))]).x);
    const reach = useTransform(built, (v) => {
        const load = carrying(v);
        if (!load) return PARKED;
        // the hook comes down with a piece, or goes up with the rising walls
        const height = load.piece.rises ? wallTop(load.progress) : load.piece.y - lifted(load.progress);
        return Math.max(PARKED, height);
    });
    const x = useSpring(trolley, { stiffness: 220, damping: 30 });
    const y = useSpring(reach, { stiffness: 320, damping: 36 });
    const cable = useTransform(y, (v) => Math.max(0, v - 62));
    const grip = useTransform(built, (v) => (carrying(v) ? 1 : 0));

    return (
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
            {/* the rail the trolley runs on */}
            <rect x="0" y="22" width={SIZE} height="16" fill="#0F172A" />
            {Array.from({ length: 21 }, (_, i) => (
                <rect key={i} x={i * 64 + 14} y="26" width="24" height="8" rx="2" fill="#475569" />
            ))}
            <motion.g style={{ x }}>
                <rect x="-46" y="30" width="92" height="36" rx="10" fill="#F97316" />
                <circle cx="-26" cy="30" r="10" fill="#1E293B" />
                <circle cx="26" cy="30" r="10" fill="#1E293B" />
                <motion.circle cx="0" cy="50" r="8" style={{ opacity: grip }} fill="#67E8F9" />
                <motion.rect x="-4" y="66" width="8" height={cable} fill="#0F172A" />
                <motion.g style={{ y }}>
                    {/* the hand: a motor block with two fingers that close on the piece */}
                    <rect x="-22" y="-30" width="44" height="22" rx="7" fill="#F97316" stroke="#0F172A" strokeWidth="4" />
                    <path d="M-16-10 L-32 8 L-18 22" fill="none" stroke="#0F172A" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M16-10 L32 8 L18 22" fill="none" stroke="#0F172A" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                </motion.g>
            </motion.g>
        </svg>
    );
}

export default function BuildStage({ built, still }: { built: MotionValue<number>; still: boolean }) {
    const evening = useTransform(built, (v) => clamp(v - 6));
    return (
        <div role="img" aria-label="The ZappKode office, built up piece by piece as you scroll"
            className="relative aspect-square w-full overflow-hidden rounded-[24px] bg-linear-to-b from-[#bcdcf5] via-[#e6f1fb] to-[#fde3cc] shadow-[0_30px_60px_-30px_rgba(11,16,48,0.45)]">
            <motion.div style={{ opacity: evening }} className="absolute inset-0 bg-linear-to-b from-[#1e3a8a] via-[#6366a8] to-[#fb923c]" />
            {/* drawing-board grid, and a faint plan of what is still to come */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(37,99,235,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(37,99,235,0.09)_1px,transparent_1px)] bg-[size:6.25%_6.25%]" />
            <div className="absolute inset-0 opacity-[0.13] grayscale">
                {PIECES.map((piece) => (
                    <img key={piece.src} src={piece.src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full" />
                ))}
            </div>
            {PIECES.map((piece) => (
                <Piece key={piece.src} {...piece} built={built} still={still} />
            ))}
            {/* lights come on once the building is finished */}
            <motion.div style={{ opacity: evening }} aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_29%_72%,rgba(255,196,90,0.75),transparent_13%),radial-gradient(circle_at_55%_75%,rgba(255,180,80,0.55),transparent_17%),radial-gradient(circle_at_45%_44%,rgba(255,236,200,0.5),transparent_26%)] mix-blend-soft-light" />
            {!still && <Crane built={built} />}
        </div>
    );
}
