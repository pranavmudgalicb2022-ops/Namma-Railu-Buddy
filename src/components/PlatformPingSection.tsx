import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType, auth } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, arrayUnion, serverTimestamp } from 'firebase/firestore';
import { PlatformPing } from '../types';
import { MapPin, CheckCircle2, MessageSquarePlus, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface PlatformPingSectionProps {
  stationId: string;
  trainId: string;
}

export const PlatformPingSection: React.FC<PlatformPingSectionProps> = ({ stationId, trainId }) => {
  const [pings, setPings] = useState<PlatformPing[]>([]);
  const [isPinging, setIsPinging] = useState(false);
  const [newPlatform, setNewPlatform] = useState('');

  useEffect(() => {
    if (!stationId || !trainId) return;

    const q = query(
      collection(db, 'pings'),
      where('stationId', '==', stationId),
      where('trainId', '==', trainId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const pingData = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as PlatformPing));
      // Sort by timestamp desc
      pingData.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
      setPings(pingData);
    }, (err) => handleFirestoreError(err, OperationType.GET, 'pings'));

    return () => unsubscribe();
  }, [stationId, trainId]);

  const handlePing = async () => {
    if (!newPlatform.trim() || !auth.currentUser) return;

    try {
      await addDoc(collection(db, 'pings'), {
        stationId,
        trainId,
        platform: newPlatform,
        timestamp: serverTimestamp(),
        reporterId: auth.currentUser.uid,
        confirmedBy: []
      });
      setNewPlatform('');
      setIsPinging(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'pings');
    }
  };

  const handleConfirm = async (pingId: string) => {
     if (!auth.currentUser) return;
     const ping = pings.find(p => p.id === pingId);
     if (!ping || ping.reporterId === auth.currentUser.uid || ping.confirmedBy.includes(auth.currentUser.uid)) return;

     try {
       await updateDoc(doc(db, 'pings', pingId), {
         confirmedBy: arrayUnion(auth.currentUser.uid)
       });
     } catch (err) {
       handleFirestoreError(err, OperationType.UPDATE, `pings/${pingId}`);
     }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] flex items-center gap-2">
          <MapPin size={14} className="text-rail-yellow" />
          Platform Ping
        </h3>
        <button 
          onClick={() => setIsPinging(!isPinging)}
          className="text-[10px] font-black bg-rail-yellow text-black px-3 py-1.5 rounded-full flex items-center gap-2 active:scale-95 transition-transform uppercase tracking-widest"
        >
          <MessageSquarePlus size={14} />
          Report
        </button>
      </div>

      <AnimatePresence>
        {isPinging && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex gap-2">
              <input 
                autoFocus
                placeholder="Platform #"
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-rail-yellow/50 transition-colors"
              />
              <button 
                onClick={handlePing}
                disabled={!newPlatform.trim()}
                className="bg-rail-yellow text-black px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest disabled:opacity-30"
              >
                Post
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {pings.length === 0 ? (
          <div className="text-center py-10 border border-white/5 bg-white/[0.02] rounded-[32px] text-white/20 text-[10px] font-bold uppercase tracking-widest">
            Waiting for passenger reports...
          </div>
        ) : (
          pings.map((ping) => (
            <motion.div 
              layout
              key={ping.id}
              className="bg-white/5 p-5 rounded-[28px] border border-white/5 flex items-center justify-between"
            >
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-rail-yellow rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-rail-yellow/10">
                  <span className="text-[10px] font-black text-black/40 uppercase leading-none mb-1">PF</span>
                  <span className="text-2xl font-display font-black text-black leading-none">{ping.platform}</span>
                </div>
                <div>
                   <div className="flex items-center gap-2 text-[10px] font-bold text-white/40 mb-1 uppercase tracking-widest">
                      <Clock size={12} className="text-rail-yellow" />
                      {ping.timestamp?.toDate()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'Just now'}
                   </div>
                   <div className="text-[11px] font-bold text-white/60">
                      {ping.confirmedBy.length} Passengers Verified
                   </div>
                </div>
              </div>
              
              <button 
                onClick={() => handleConfirm(ping.id)}
                disabled={!auth.currentUser || ping.reporterId === auth.currentUser.uid || ping.confirmedBy.includes(auth.currentUser?.uid || '')}
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center transition-all active:scale-90",
                  ping.confirmedBy.includes(auth.currentUser?.uid || '') 
                    ? "bg-green-500 text-black" 
                    : "bg-white/5 text-white/20 hover:bg-white/10 hover:text-white"
                )}
              >
                <CheckCircle2 size={28} />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
