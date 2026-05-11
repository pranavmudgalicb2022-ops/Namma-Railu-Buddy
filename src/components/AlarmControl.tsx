import React, { useState, useEffect } from 'react';
import { useGeolocation } from '../hooks/use-location';
import { calculateDistance, cn } from '../lib/utils';
import { Station } from '../types';
import { Bell, BellOff, MapPin, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AlarmControlProps {
  destination: Station | null;
}

export const AlarmControl: React.FC<AlarmControlProps> = ({ destination }) => {
  const { location, error } = useGeolocation();
  const [isAlarmOn, setIsAlarmOn] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [hasTriggered, setHasTriggered] = useState(false);

  useEffect(() => {
    if (location && destination) {
      const d = calculateDistance(
        location.coords.latitude,
        location.coords.longitude,
        destination.location.lat,
        destination.location.lng
      );
      setDistance(d);

      if (isAlarmOn && d <= 5 && !hasTriggered) {
        triggerAlarm();
      }
    }
  }, [location, destination, isAlarmOn, hasTriggered]);

  const triggerAlarm = () => {
    setHasTriggered(true);
    // In a real app, we would use local notifications or play sound
    // Here we'll just show a dramatic UI state
    if (navigator.vibrate) {
      navigator.vibrate([500, 200, 500, 200, 500]);
    }
  };

  const toggleAlarm = () => {
    if (!destination) return;
    setIsAlarmOn(!isAlarmOn);
    setHasTriggered(false);
  };

  if (!destination) return null;

  return (
    <div className="bg-[#1f2937] border border-white/10 rounded-[32px] p-8 shadow-xl flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mb-1">Arrival Monitor</span>
          <h3 className="font-display font-bold text-2xl flex items-center gap-3">
            <Bell size={28} className={cn("transition-all", isAlarmOn ? "text-rail-yellow animate-pulse" : "text-white/10")} />
            Wake-up Alarm
          </h3>
        </div>
        <button 
          onClick={toggleAlarm}
          className={cn(
            "relative w-16 h-8 rounded-full transition-all duration-500 border border-white/10 flex items-center px-1.5",
            isAlarmOn ? "bg-rail-yellow" : "bg-white/5 shadow-inner"
          )}
        >
          <motion.div 
            animate={{ x: isAlarmOn ? 30 : 0 }}
            className={cn("w-5 h-5 rounded-full shadow-lg transition-colors", isAlarmOn ? "bg-black" : "bg-white/20")}
          />
        </button>
      </div>

      <div className="flex flex-col items-center justify-center py-10 relative">
         <div className={cn(
           "w-48 h-48 rounded-full border-8 transition-colors duration-500 flex flex-col items-center justify-center gap-2",
           isAlarmOn ? "border-rail-yellow shadow-[0_0_40px_rgba(251,191,36,0.1)]" : "border-white/5"
         )}>
            <div className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em]">Distance</div>
            <div className={cn(
              "font-display font-black text-4xl transition-colors",
              isAlarmOn ? "text-rail-yellow" : "text-white/20"
            )}>
              {distance !== null ? `${distance.toFixed(1)}km` : '---'}
            </div>
            {isAlarmOn && (
              <div className="text-[8px] font-black text-rail-yellow/50 uppercase tracking-[0.4em] animate-pulse">Monitoring</div>
            )}
         </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
          <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest mb-2">Target</div>
          <div className="font-bold text-sm tracking-tight truncate">
            {destination.name}
          </div>
        </div>
        <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
          <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest mb-2">Status</div>
          <div className={cn("font-bold text-xs uppercase tracking-tight", isAlarmOn ? "text-green-500" : "text-white/40")}>
            {isAlarmOn ? 'Armed' : 'Inactive'}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {hasTriggered && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-rose-600 p-6 rounded-[28px] border border-rose-400/30 flex flex-col items-center gap-4 text-center shadow-2xl shadow-rose-900/40"
          >
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
              <Bell className="animate-bounce" size={32} />
            </div>
            <div className="space-y-1">
              <div className="font-display font-black text-2xl uppercase tracking-tighter">DEBOARD NOW!</div>
              <p className="text-xs font-bold text-white/70 px-4 leading-relaxed uppercase">You are less than 5km from {destination.name}</p>
            </div>
            <button 
              onClick={() => setHasTriggered(false)}
              className="w-full py-4 bg-white text-rose-600 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl active:scale-[0.98] transition-all"
            >
              Stop Alarm
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-[10px] text-white/20 font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2">
        <Navigation size={12} className={cn(isAlarmOn && "text-rail-yellow animate-pulse")} />
        Active Geofence Security
      </div>
      
      {error && (
        <div className="text-[10px] text-rose-400 bg-rose-500/10 p-3 rounded-xl font-bold border border-rose-500/20 text-center">
          GPS PERMISSION REQUIRED
        </div>
      )}
    </div>
  );
};
