import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { Bot, GraduationCap, LineChart, CheckCircle2, HeartPulse, Activity, Target, Sparkles, Plus, Rocket, Users, Shield, ArrowRight } from 'lucide-react';
import React, { useRef } from 'react';
import { Link } from 'react-router-dom';

const TiltCard = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    const ref = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
    const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["3deg", "-3deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-3deg", "3deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;

        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <div style={{ perspective: "1000px" }} className="h-full w-full">
            <motion.div
                ref={ref}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{
                    rotateX,
                    rotateY,
                    transformStyle: "preserve-3d",
                }}
                className={`relative rounded-3xl text-slate-900 shadow-[0_14px_36px_rgba(15,23,42,0.08)] transition-shadow duration-300 hover:shadow-[0_20px_44px_rgba(15,23,42,0.12)] h-full w-full ${className}`}
            >
                <div
                    style={{
                        transform: "translateZ(12px) scale(0.988)",
                        transformStyle: "preserve-3d",
                    }}
                    className="h-full"
                >
                    {children}
                </div>
            </motion.div>
        </div>
    );
};

export default function FinalCTA() {
    return (
        <section id="final-cta" className="relative bg-[#F4F5FA] py-16 md:py-20 overflow-hidden flex items-center">
            {/* A faint wash of colour */}
            <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-blue-400/15 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute top-[20%] right-[-10%] w-[800px] h-[800px] bg-orange-300/15 rounded-full blur-[120px] pointer-events-none" />

            {/* Floating glowing AI orb (top left) */}
            <div className="hidden 2xl:flex absolute top-[15%] left-[3%] w-24 h-24 rounded-full border border-blue-500/30 items-center justify-center relative shadow-[0_0_40px_rgba(59,130,246,0.2)]">
                <div className="absolute inset-0 border border-blue-400/20 rounded-full scale-150 animate-ping" style={{ animationDuration: '3s' }} />
                <div className="absolute inset-0 border border-blue-400/10 rounded-full scale-[2]" />
                <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center font-bold text-white shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                    AI
                </div>
            </div>

            <div className="max-w-[1240px] mx-auto px-4 relative z-10 w-full">

                {/* Header */}
                <div className="text-center mb-10 md:mb-12 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center border border-blue-200 rounded-full px-5 py-1.5 mb-5 bg-white shadow-sm"
                    >
                        <span className="text-[12px] font-bold tracking-widest text-blue-600">BEYOND ZAPPCODE</span>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-[clamp(1.9rem,3.8vw,3.25rem)] font-bold text-[#0B1030] mb-4 leading-[1.1] tracking-tight"
                    >
                        AI Solutions Built for the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Real World.</span><br className="hidden md:block" /> Proven Beyond Promises.
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-[15px] md:text-[17px] text-slate-500 max-w-3xl mx-auto"
                    >
                        Before Zappcode, we shipped AI products that real people use <span className="text-blue-600 font-semibold">every day</span>.<br /> Here's the proof.
                    </motion.p>
                </div>

                {/* 3 Product Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

                    {/* Card 1: Nelson Hospitals */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                        className="h-full"
                    >
                        <TiltCard className="border-2 border-blue-200 bg-gradient-to-br from-white via-white to-blue-50 group hover:border-blue-400">
                            {/* Corner Badge */}
                            <div className="absolute -top-3 -left-3 w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white shadow-[0_0_20px_rgba(59,130,246,0.5)] z-20">
                                01
                            </div>

                            <div className="p-6 h-full flex flex-col relative z-10">
                                {/* Icon Graphic */}
                                <div className="h-32 mb-4 flex items-center justify-center relative scale-90 origin-center">
                                    <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-2xl scale-150 group-hover:bg-blue-500/20 transition-colors" />
                                    <div className="absolute w-40 h-40 border border-blue-500/20 rounded-full" />
                                    <div className="absolute w-24 h-24 border border-blue-400/30 rounded-full" />

                                    <div className="bg-white p-4 rounded-3xl shadow-[0_10px_30px_rgba(59,130,246,0.22)] relative z-10 border border-blue-100">
                                        <Bot size={48} className="text-blue-600" />
                                    </div>
                                    <div className="absolute right-10 top-6 bg-blue-500 text-white w-8 h-8 flex items-center justify-center rounded-lg font-bold shadow-lg">
                                        H
                                    </div>
                                    <div className="absolute left-10 bottom-6 text-white w-8 h-8 flex items-center justify-center rounded-full bg-blue-600 shadow-md">
                                        <Plus size={18} strokeWidth={3} />
                                    </div>
                                </div>

                                <h3 className="text-[18px] font-bold mb-2 text-slate-900 tracking-wide">NELSON HOSPITALS</h3>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[12px] font-semibold flex items-center gap-1.5 border border-blue-200">
                                        <HeartPulse size={14} /> Healthcare AI Chatbot
                                    </div>
                                </div>

                                <p className="text-slate-600 mb-4 text-[13.5px] leading-relaxed flex-grow">
                                    Transform patient communication with an AI-powered healthcare chatbot. Answer patient queries, simplify appointment bookings and provide round-the-clock assistance while helping your hospital operate more efficiently.
                                </p>

                                <div className="space-y-2 mb-4 text-[13px] text-slate-700">
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 size={16} className="text-blue-500 mt-0.5 shrink-0" />
                                        <span>Live and running • Handling real patient queries daily</span>
                                    </div>
                                </div>

                                <Link to="#" className="text-blue-600 font-semibold text-[14px] flex items-center gap-1 hover:text-blue-800 transition-colors">
                                    See it live <ArrowRight size={16} />
                                </Link>
                            </div>
                        </TiltCard>
                    </motion.div>

                    {/* Card 2: GIXAA */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                        className="h-full"
                    >
                        <TiltCard className="border-2 border-purple-200 bg-gradient-to-br from-white via-white to-purple-50 group hover:border-purple-400">
                            {/* Corner Badge */}
                            <div className="absolute -top-3 -left-3 w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center font-bold text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] z-20">
                                02
                            </div>

                            <div className="p-6 h-full flex flex-col relative z-10">
                                {/* Icon Graphic */}
                                <div className="h-32 mb-4 flex items-center justify-center relative scale-90 origin-center">
                                    <div className="absolute inset-0 bg-purple-500/10 rounded-full blur-2xl scale-150 group-hover:bg-purple-500/20 transition-colors" />
                                    <div className="absolute w-40 h-40 border border-purple-500/20 rounded-full" />
                                    <div className="absolute w-24 h-24 border border-purple-400/30 rounded-full" />

                                    <div className="bg-white p-4 rounded-3xl shadow-[0_10px_30px_rgba(168,85,247,0.22)] relative z-10 border border-purple-100">
                                        <GraduationCap size={48} className="text-purple-600" />
                                    </div>
                                    <div className="absolute left-6 top-10 text-white w-8 h-8 flex items-center justify-center rounded-full bg-purple-600 shadow-lg">
                                        <Activity size={16} />
                                    </div>
                                    <div className="absolute right-8 bottom-8 flex items-end gap-1">
                                        <div className="w-2 h-4 bg-purple-600/50 rounded-sm" />
                                        <div className="w-2 h-6 bg-purple-500/70 rounded-sm" />
                                        <div className="w-2 h-10 bg-purple-400 rounded-sm" />
                                    </div>
                                </div>

                                <h3 className="text-[18px] font-bold mb-2 text-slate-900 tracking-wide">GIXAA</h3>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-[12px] font-semibold flex items-center gap-1.5 border border-purple-200">
                                        <Sparkles size={14} /> AI College Prediction Engine
                                    </div>
                                </div>

                                <p className="text-slate-600 mb-4 text-[13.5px] leading-relaxed flex-grow">
                                    An intelligent AI-powered model that analyzes years of ranking and cutoff trends to help students understand their admission chances before the official results are announced.
                                </p>

                                <div className="space-y-2 mb-4 text-[13px] text-slate-700">
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 size={16} className="text-purple-500 mt-0.5 shrink-0" />
                                        <span>Used by thousands of students every admission season</span>
                                    </div>
                                </div>

                                <Link to="#" className="text-purple-600 font-semibold text-[14px] flex items-center gap-1 hover:text-purple-800 transition-colors">
                                    See it live <ArrowRight size={16} />
                                </Link>
                            </div>
                        </TiltCard>
                    </motion.div>

                    {/* Card 3: MIRZA */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                        className="h-full"
                    >
                        <TiltCard className="border-2 border-orange-200 bg-gradient-to-br from-white via-white to-orange-50 group hover:border-orange-400">
                            {/* Corner Badge */}
                            <div className="absolute -top-3 -left-3 w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-white shadow-[0_0_20px_rgba(249,115,22,0.5)] z-20">
                                03
                            </div>

                            <div className="p-6 h-full flex flex-col relative z-10">
                                {/* Icon Graphic */}
                                <div className="h-32 mb-4 flex items-center justify-center relative scale-90 origin-center">
                                    <div className="absolute inset-0 bg-orange-500/10 rounded-full blur-2xl scale-150 group-hover:bg-orange-500/20 transition-colors" />
                                    <div className="absolute w-40 h-40 border border-orange-500/20 rounded-full" />
                                    <div className="absolute w-24 h-24 border border-orange-400/30 rounded-full" />

                                    <div className="bg-white p-4 rounded-3xl shadow-[0_10px_30px_rgba(249,115,22,0.22)] relative z-10 border border-orange-100 w-24 h-20 flex flex-col justify-end pb-2 px-3 gap-1">
                                        <LineChart size={24} className="text-orange-600 absolute top-3 left-3" />
                                        <div className="flex items-end gap-1.5 w-full">
                                            <div className="w-full bg-orange-700 rounded-sm h-3" />
                                            <div className="w-full bg-orange-500 rounded-sm h-6" />
                                            <div className="w-full bg-orange-400 rounded-sm h-10" />
                                        </div>
                                    </div>
                                    <div className="absolute right-6 top-4 text-white w-8 h-8 flex items-center justify-center rounded-full bg-orange-600 shadow-lg border border-orange-400/50">
                                        <Target size={16} />
                                    </div>
                                </div>

                                <h3 className="text-[18px] font-bold mb-2 text-slate-900 tracking-wide">MIRZA</h3>
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-[12px] font-semibold flex items-center gap-1.5 border border-orange-200">
                                        <LineChart size={14} /> AI Prediction & Analysis Platform
                                    </div>
                                </div>

                                <p className="text-slate-600 mb-4 text-[13.5px] leading-relaxed flex-grow">
                                    A powerful AI-driven prediction engine that transforms complex, real-world data into clear, actionable insights—delivering the intelligence behind smarter decisions and powering the Zappcode platform.
                                </p>

                                <div className="space-y-2 mb-4 text-[13px] text-slate-700">
                                    <div className="flex items-start gap-2">
                                        <CheckCircle2 size={16} className="text-orange-500 mt-0.5 shrink-0" />
                                        <span>Trusted for real-time predictions, at scale</span>
                                    </div>
                                </div>

                                <Link to="#" className="text-orange-600 font-semibold text-[14px] flex items-center gap-1 hover:text-orange-800 transition-colors">
                                    See it live <ArrowRight size={16} />
                                </Link>
                            </div>
                        </TiltCard>
                    </motion.div>

                </div>

                {/* Bottom Banner Card */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 }}
                    className="w-full bg-white border-2 border-blue-100 rounded-3xl p-5 md:p-6 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-[0_18px_44px_rgba(15,23,42,0.08)]"
                >
                    {/* Left: Branding */}
                    <div className="flex items-center gap-5 w-full lg:w-auto">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 flex items-center justify-center flex-shrink-0 shadow-[0_8px_20px_rgba(59,130,246,0.2)]">
                            <Users size={28} className="text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-[22px] font-bold text-slate-900 leading-tight">Same Team.</h3>
                            <h3 className="text-[22px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 leading-tight mb-1">Same AI Engine.</h3>
                            <p className="text-slate-500 text-[14px]">Now built for your supply chain.</p>
                        </div>
                    </div>

                    {/* Middle: Stats */}
                    <div className="flex items-center gap-8 md:gap-16 w-full lg:w-auto border-t border-b lg:border-t-0 lg:border-b-0 border-slate-200 py-6 lg:py-0">
                        <div className="flex flex-col items-center text-center gap-2">
                            <Rocket size={20} className="text-slate-500" />
                            <div>
                                <div className="text-[22px] font-bold text-slate-900">10+</div>
                                <div className="text-[12px] text-slate-500">Live AI Products</div>
                            </div>
                        </div>
                        <div className="flex flex-col items-center text-center gap-2">
                            <Users size={20} className="text-slate-500" />
                            <div>
                                <div className="text-[22px] font-bold text-slate-900">100K+</div>
                                <div className="text-[12px] text-slate-500">People Impacted</div>
                            </div>
                        </div>
                        <div className="flex flex-col items-center text-center gap-2">
                            <Shield size={20} className="text-slate-500" />
                            <div>
                                <div className="text-[22px] font-bold text-slate-900">99.9%</div>
                                <div className="text-[12px] text-slate-500">Accuracy at Scale</div>
                            </div>
                        </div>
                    </div>

                    {/* Right: CTA Button */}
                    <div className="flex flex-col items-center lg:items-end w-full lg:w-auto">
                        <Link
                            to="/book-demo"
                            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-4 rounded-xl font-bold text-[15px] transition-colors flex items-center justify-center gap-2 w-full lg:w-auto mb-3 shadow-[0_0_20px_rgba(37,99,235,0.4)]"
                        >
                            Book a Demo with Zappcode <ArrowRight size={18} />
                        </Link>
                        <p className="text-slate-500 text-[13px]">Let's build what's next — together.</p>
                    </div>
                </motion.div>

            </div>
        </section>
    );
}
