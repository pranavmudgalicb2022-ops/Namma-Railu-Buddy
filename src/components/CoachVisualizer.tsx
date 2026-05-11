import React from 'react';
import { CoachType } from '../types';
import { Train as TrainIcon, User, Users, ShieldCheck, Cog, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface CoachVisualizerProps {
  coaches: CoachType[];
}

export const CoachVisualizer: React.FC<CoachVisualizerProps> = ({ coaches }) => {
  return (
    <div className="flex flex-col items-center gap-2 py-6 bg-white/5 rounded-2xl overflow-hidden border border-white/5">
      <div className="text-[9px] uppercase font-bold text-white/30 mb-4 tracking-[0.3em] flex items-center gap-2">
        <ArrowRight size={10} className="rotate-90 text-rail-yellow" />
        Front of Train
      </div>
      <div className="flex flex-col gap-1.5 w-full px-4">
        {coaches.map((type, i) => (
          <motion.div
            key={`${type}-${i}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              "relative h-16 w-full rounded-xl border flex items-center justify-between px-5 transition-all overflow-hidden",
              type === 'Engine' ? "bg-zinc-700 border-zinc-600 text-white" : 
              type === 'Ladies' ? "bg-rose-500/10 border-rose-500/20 text-rose-400" :
              type === 'General' ? "bg-rail-yellow border-transparent text-black" :
              "bg-white/10 border-white/10 text-white/60"
            )}
          >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
            
            <div className="flex items-center gap-4 relative z-10">
              <div className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center",
                type === 'General' ? "bg-black/10" : "bg-white/5"
              )}>
                {type === 'Engine' && <Cog className="animate-spin-slow" size={20} />}
                {type === 'Ladies' && <User size={20} />}
                {type === 'General' && <Users size={20} />}
                {type === 'Guard' && <ShieldCheck size={20} />}
              </div>
              <span className="font-display font-bold text-base tracking-tight uppercase">{type}</span>
            </div>
            <span className="text-[10px] font-mono font-bold opacity-30 relative z-10">C-{i + 1}</span>
            
            {/* Stylized Wheels */}
            <div className="absolute -left-0 bottom-0.5 flex gap-1 px-4 w-full justify-between pointer-events-none opacity-20">
               <div className="flex gap-1">
                 <div className="w-1.5 h-1.5 rounded-full bg-current" />
                 <div className="w-1.5 h-1.5 rounded-full bg-current" />
               </div>
               <div className="flex gap-1">
                 <div className="w-1.5 h-1.5 rounded-full bg-current" />
                 <div className="w-1.5 h-1.5 rounded-full bg-current" />
               </div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="text-[9px] uppercase font-bold text-white/20 mt-4 tracking-[0.3em]">
        Rear End
      </div>
    </div>
  );
};
