import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogIn, 
  LogOut, 
  Train as TrainIcon, 
  Map as MapIcon, 
  Bell, 
  Search, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { auth, signInWithGoogle, db } from './lib/firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { Station, Train } from './types';
import { MOCK_STATIONS, MOCK_TRAINS, seedInitialData } from './lib/seed';
import { CoachVisualizer } from './components/CoachVisualizer';
import { PlatformPingSection } from './components/PlatformPingSection';
import { AlarmControl } from './components/AlarmControl';
import { cn, calculateDistance } from './lib/utils';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useGeolocation, useNearestStation } from './hooks/use-location';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [trains, setTrains] = useState<Train[]>([]);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null);
  const [view, setView] = useState<'stations' | 'train' | 'alarm'>('stations');
  const [isLoading, setIsLoading] = useState(true);
  const { location } = useGeolocation();
  const nearestStation = useNearestStation(stations, location);

  useEffect(() => {
    seedInitialData().catch(console.error);
    
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsLoading(false);
    });

    const qStations = query(collection(db, 'stations'));
    const unsubscribeStations = onSnapshot(qStations, (snap) => {
      if (!snap.empty) {
        setStations(snap.docs.map(d => ({ id: d.id, ...d.data() } as Station)));
      } else {
        // Fallback to mock data if DB is empty/seeding
        setStations(MOCK_STATIONS as Station[]);
      }
    }, () => setStations(MOCK_STATIONS as Station[]));

    const qTrains = query(collection(db, 'trains'));
    const unsubscribeTrains = onSnapshot(qTrains, (snap) => {
      if (!snap.empty) {
        setTrains(snap.docs.map(d => ({ id: d.id, ...d.data() } as Train)));
      } else {
        // Fallback to mock data if DB is empty/seeding
        setTrains(MOCK_TRAINS as Train[]);
      }
    }, () => setTrains(MOCK_TRAINS as Train[]));

    return () => {
      unsubscribeAuth();
      unsubscribeStations();
      unsubscribeTrains();
    };
  }, []);

  // Auto-select nearest station if none selected
  useEffect(() => {
     if (nearestStation && !selectedStation) {
        setSelectedStation(nearestStation);
     }
  }, [nearestStation, selectedStation]);

  const handleStationSelect = (s: Station) => {
    setSelectedStation(s);
  };

  const handleTrainSelect = (t: Train) => {
    setSelectedTrain(t);
    setView('train');
  };

  const [showHelp, setShowHelp] = useState(false);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        console.log('Sign-in popup closed by user');
        return;
      }
      console.error('Sign-in error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#111827] text-white">
        <TrainIcon size={48} className="animate-pulse mb-4 text-rail-yellow" />
        <h1 className="font-display font-bold text-2xl tracking-tight">Namma-Railu Buddy</h1>
        <div className="mt-8 w-12 h-1 bg-white/10 rounded-full overflow-hidden">
           <motion.div 
             animate={{ x: [-48, 48] }} 
             transition={{ repeat: Infinity, duration: 1.5 }}
             className="w-full h-full bg-rail-yellow" 
           />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col mobile-h-screen bg-[#111827] max-w-md mx-auto relative overflow-hidden font-sans text-white">
      {/* Help Modal */}
      <AnimatePresence>
        {showHelp && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md p-6 flex flex-col justify-center"
          >
            <motion.div 
              initial={{ y: 20, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              className="bg-[#1f2937] border border-white/10 rounded-[32px] p-8 shadow-2xl space-y-6"
            >
               <h2 className="font-display font-bold text-2xl">Use as Android App</h2>
               <div className="space-y-4 text-sm text-white/70 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                  <div className="p-3 bg-rail-yellow/10 border border-rail-yellow/20 rounded-xl mb-4">
                     <p className="text-xs font-bold text-rail-yellow uppercase mb-1">Recommended</p>
                     <p className="text-[11px] leading-tight text-white/80">The easiest way is to use <b>"Add to Home Screen"</b> in Chrome. It works exactly like an app.</p>
                  </div>

                  <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest px-1">Native Export (Android Studio)</p>
                  
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 text-white flex-shrink-0 flex items-center justify-center font-bold">1</div>
                    <p><b>Export Code:</b> Go to "Settings" (gear icon) in AI Studio and select <b>"Download ZIP"</b>.</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 text-white flex-shrink-0 flex items-center justify-center font-bold">2</div>
                    <p><b>Install Dependencies:</b> Extract the ZIP, open terminal, and run <code>npm install</code>.</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 text-white flex-shrink-0 flex items-center justify-center font-bold">3</div>
                    <p><b>Initialize Android:</b> Run <code>npx cap add android</code> followed by <code>npx cap copy</code>.</p>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 text-white flex-shrink-0 flex items-center justify-center font-bold">4</div>
                    <p><b>USB Transfer:</b> Open the <code>android</code> folder in <b>Android Studio</b>, plug in your phone via USB, and hit <b>Run</b>.</p>
                  </div>
               </div>

               <div className="pt-4 border-t border-white/10 space-y-3">
                  <p className="text-[10px] font-bold text-rail-yellow uppercase tracking-widest text-center">Developer Tools</p>
                  <button 
                    onClick={async () => {
                      if (!location) {
                        alert("Geolocation not ready");
                        return;
                      }
                      const testStation = {
                        name: "My Test Station",
                        code: "TEST",
                        location: {
                          lat: location.coords.latitude,
                          lng: location.coords.longitude
                        }
                      };
                      try {
                        const { doc, setDoc } = await import('firebase/firestore');
                        await setDoc(doc(db, 'stations', 'test-station'), testStation);
                        setShowHelp(false);
                      } catch (e) {
                         // Fallback for mock state
                         setStations(prev => [...prev, { id: 'test-station', ...testStation }]);
                         setShowHelp(false);
                      }
                    }}
                    className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-bold uppercase tracking-tight hover:bg-white/10 transition-colors"
                  >
                    Add Current Location as Test Station
                  </button>
               </div>

               <button 
                onClick={() => setShowHelp(false)}
                className="w-full py-4 bg-rail-yellow text-black rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-rail-yellow/20 active:scale-95 transition-transform"
               >
                 Got it
               </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="p-6 pb-8 z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-rail-yellow rounded-xl shadow-lg shadow-rail-yellow/20">
               <TrainIcon size={24} className="text-black" />
             </div>
             <div>
                <h1 className="font-display font-bold text-xl leading-tight">Railu Buddy</h1>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Commuter Guide</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowHelp(true)} className="p-2 bg-white/5 border border-white/10 rounded-full">
               <AlertCircle size={16} className="text-white/60" />
            </button>
            {user ? (
              <button onClick={() => auth.signOut()} className="p-2 bg-white/5 border border-white/10 rounded-full">
                <LogOut size={16} className="text-white/60" />
              </button>
            ) : (
              <button onClick={handleSignIn} className="p-2 bg-rail-yellow text-black rounded-full shadow-lg shadow-rail-yellow/20">
                <LogIn size={16} />
              </button>
            )}
          </div>
        </div>
        
        {!user && (
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-rail-yellow animate-pulse" />
             <p className="text-[11px] font-bold text-white/60 leading-tight uppercase tracking-tight">
               Sign in to contribute live platform pings.
             </p>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 bg-[#111827] overflow-y-auto px-6 py-4 relative z-20 pb-32">
        <AnimatePresence mode="wait">
          {view === 'stations' && (
            <motion.div 
              key="stations-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-6"
            >
              <section>
                 <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] flex items-center gap-2">
                       <MapIcon size={12} />
                       Live Stations
                    </h2>
                    {selectedStation && (
                      <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
                         <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                         <span className="text-[10px] font-bold text-green-500 uppercase">Live at {selectedStation.code}</span>
                      </div>
                    )}
                 </div>
                 <div className="grid grid-cols-1 gap-3">
                    {stations
                      .map(s => ({
                        ...s,
                        distance: location ? calculateDistance(
                          location.coords.latitude,
                          location.coords.longitude,
                          s.location.lat,
                          s.location.lng
                        ) : null
                      }))
                      .sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity))
                      .map(s => (
                        <button
                          key={s.id}
                          onClick={() => handleStationSelect(s)}
                          className={cn(
                            "w-full p-6 rounded-[28px] flex items-center justify-between border transition-all duration-300",
                            selectedStation?.id === s.id 
                              ? "bg-[#1f2937] border-rail-yellow shadow-xl shadow-rail-yellow/5" 
                              : "bg-white/5 border-white/10 hover:bg-white/10"
                          )}
                        >
                          <div className="flex items-center gap-4">
                             <div className={cn(
                               "w-12 h-12 rounded-2xl flex items-center justify-center font-display font-bold text-lg",
                               selectedStation?.id === s.id ? "bg-rail-yellow text-black" : "bg-white/5 text-white/40"
                             )}>
                               {s.code}
                             </div>
                             <div className="text-left">
                                <div className="font-bold text-lg tracking-tight leading-tight">{s.name}</div>
                                {s.distance !== null && (
                                  <div className="text-[10px] font-bold text-rail-yellow/50 uppercase tracking-[0.1em] mt-1">
                                    {s.distance.toFixed(1)} km away
                                  </div>
                                )}
                             </div>
                          </div>
                          {selectedStation?.id === s.id && <CheckCircle2 className="text-rail-yellow" size={20} />}
                        </button>
                      ))}
                 </div>
              </section>

              {selectedStation && (
                <motion.section 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                   <h2 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] flex items-center gap-2">
                      <Clock size={12} />
                      Available Trains
                   </h2>
                   <div className="grid grid-cols-1 gap-4">
                      {trains.map(t => (
                        <button
                          key={t.id}
                          onClick={() => handleTrainSelect(t)}
                          className="w-full bg-[#1f2937] border border-white/5 p-6 rounded-[32px] flex items-center justify-between group active:scale-[0.98] transition-all overflow-hidden relative"
                        >
                           {/* Subtle Gradient Accent */}
                           <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-rail-yellow/5 to-transparent pointer-events-none" />
                           
                           <div className="flex-1 text-left relative z-10">
                             <div className="text-[10px] font-bold text-rail-yellow uppercase tracking-[0.1em] mb-2">
                               Express #{t.number}
                             </div>
                             <div className="font-display font-bold text-2xl leading-none mb-3 tracking-tight">{t.name}</div>
                             <div className="flex items-center justify-between">
                                <div className="text-xs text-white/40 font-bold uppercase flex items-center gap-2">
                                  {t.source} <ArrowRight size={12} className="text-rail-yellow" /> {t.destination}
                                </div>
                                <div className="text-[28px] font-black text-rail-yellow">PF 02</div>
                             </div>
                          </div>
                        </button>
                      ))}
                   </div>
                </motion.section>
              )}
            </motion.div>
          )}

          {view === 'train' && (
            <motion.div 
              key="train-view"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4 py-2">
                 <button 
                   onClick={() => setView('stations')}
                   className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors"
                 >
                   <ArrowRight size={20} className="rotate-180" />
                 </button>
                 <div>
                    <h2 className="font-display font-bold text-2xl leading-none">
                      {selectedTrain ? selectedTrain.name : 'Select Train'}
                    </h2>
                    <p className="text-[10px] font-bold text-white/30 mt-1 uppercase tracking-widest leading-none">
                      {selectedTrain ? `Train #${selectedTrain.number}` : 'Pick a train to see layout'}
                    </p>
                 </div>
              </div>

              {!selectedTrain ? (
                <div className="space-y-4">
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Available Trains</p>
                  <div className="grid grid-cols-1 gap-3">
                    {trains.map(t => (
                      <button
                        key={t.id || t.number}
                        onClick={() => setSelectedTrain(t)}
                        className="w-full bg-[#1f2937] border border-white/5 p-6 rounded-[32px] text-left hover:border-rail-yellow/50 transition-all"
                      >
                         <div className="text-[10px] font-bold text-rail-yellow uppercase tracking-widest mb-1">#{t.number}</div>
                         <div className="font-display font-bold text-lg">{t.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div className="bg-[#1f2937] border border-white/10 p-6 rounded-[32px] space-y-6">
                    <div>
                      <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mb-4">
                        Coach Position
                      </h3>
                      <div className="font-bold text-lg leading-tight mb-6">General Coach is at the FRONT</div>
                      <CoachVisualizer coaches={selectedTrain.coachLayout.coaches} />
                    </div>
                  </div>

                  {selectedStation && (
                    <div className="bg-[#1f2937] border border-white/10 p-6 rounded-[32px]">
                      <PlatformPingSection stationId={selectedStation.id} trainId={selectedTrain.id || selectedTrain.number} />
                    </div>
                  )}

                  <button 
                    onClick={() => setSelectedTrain(null)}
                    className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-white/40 hover:bg-white/10"
                  >
                    Switch Train
                  </button>
                </>
              )}
            </motion.div>
          )}

          {view === 'alarm' && (
             <motion.div 
               key="alarm-view"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 20 }}
               className="space-y-6"
             >
                <div className="flex items-center gap-4 py-2">
                   <button 
                     onClick={() => setView('stations')}
                     className="p-3 bg-white/5 border border-white/10 rounded-2xl"
                   >
                     <ArrowRight size={20} className="rotate-180" />
                   </button>
                   <h2 className="font-display font-bold text-2xl">Geofence Alarm</h2>
                </div>
                
                <AlarmControl destination={selectedStation} />

                {!selectedStation && (
                  <div className="text-center py-16 px-8 bg-white/5 border-2 border-dashed border-white/10 rounded-[40px]">
                     <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                        <MapIcon size={32} className="text-white/20" />
                     </div>
                     <p className="text-sm font-bold text-white/40 uppercase tracking-widest leading-relaxed">
                        Select a station to enable location-based wake up calls.
                     </p>
                  </div>
                )}
             </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#111827]/80 backdrop-blur-2xl border-t border-white/5 px-8 py-6 pb-10 flex items-center justify-between z-50">
         <button 
           onClick={() => setView('stations')}
           className={cn(
             "flex flex-col items-center gap-1.5 transition-all relative",
             view === 'stations' ? "text-rail-yellow" : "text-white/30"
           )}
         >
           <MapIcon size={24} />
           <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Live</span>
           {view === 'stations' && <motion.div layoutId="nav" className="absolute -bottom-2 w-1 h-1 bg-rail-yellow rounded-full" />}
         </button>

         <button 
           onClick={() => setView('train')}
           className={cn(
             "flex flex-col items-center gap-1.5 transition-all relative",
             view === 'train' ? "text-rail-yellow" : "text-white/30"
           )}
         >
           <TrainIcon size={24} />
           <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Coach</span>
           {view === 'train' && <motion.div layoutId="nav" className="absolute -bottom-2 w-1 h-1 bg-rail-yellow rounded-full" />}
         </button>

         <button 
           onClick={() => setView('alarm')}
           className={cn(
             "flex flex-col items-center gap-1.5 transition-all relative",
             view === 'alarm' ? "text-rail-yellow" : "text-white/30"
           )}
         >
           <Bell size={24} />
           <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Alarm</span>
           {view === 'alarm' && <motion.div layoutId="nav" className="absolute -bottom-2 w-1 h-1 bg-rail-yellow rounded-full" />}
         </button>
      </nav>
    </div>
  );
}
