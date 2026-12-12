import clockFile from '../../assets/audio/clock-ticking.mp3';

// The ticking of a clock, from a recording, looped without a gap. The recording is 7.7 s long:
// its ticks fall exactly one second apart from 0.7 s to 6.7 s, but it ends with a second of
// quiet, so playing it as it is leaves a long pause before every repeat. Looping only the part
// from 0.2 s to 7.2 s (seven whole seconds of ticks) keeps the rhythm unbroken.

const LOOP_START = 0.2;
const LOOP_END = 7.2;
const VOLUME = 0.5;   // 1 is the recording as it is

let context: AudioContext | null = null;
let ready: Promise<AudioBufferSourceNode> | null = null;
let wanted = false;

function load(ctx: AudioContext) {
    ready ??= fetch(clockFile)
        .then((response) => response.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes))
        .then((buffer) => {
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.loop = true;
            source.loopStart = LOOP_START;
            source.loopEnd = LOOP_END;
            const volume = ctx.createGain();
            volume.gain.value = VOLUME;
            source.connect(volume).connect(ctx.destination);
            source.start(0, LOOP_START);
            return source;
        });
    return ready;
}

// Browsers only allow sound after the visitor has clicked, tapped or pressed a key once; this
// is called again after that first gesture. Stopping holds the clock where it is, and starting
// carries on from there.
export async function startClockSound() {
    wanted = true;
    try {
        context ??= new AudioContext();
        await load(context);
        if (wanted) await context.resume();
    } catch {
        ready = null;   // try again next time
    }
}

export function stopClockSound() {
    wanted = false;
    if (context?.state === 'running') void context.suspend();
}
