import { collection, doc, getDocs, setDoc, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { Station, Train } from '../types';

export const MOCK_STATIONS: Partial<Station>[] = [
  { name: 'Mandya', code: 'MYA', location: { lat: 12.5224, lng: 76.8958 } },
  { name: 'Birur', code: 'RRB', location: { lat: 13.6191, lng: 75.9733 } },
  { name: 'Arasikere', code: 'ASK', location: { lat: 13.3155, lng: 76.2570 } },
  { name: 'Tumakuru', code: 'TK', location: { lat: 13.3379, lng: 77.1025 } },
  { name: 'Bengaluru KSR', code: 'SBC', location: { lat: 12.9779, lng: 77.5667 } },
];

export const MOCK_TRAINS: Partial<Train>[] = [
  { 
    number: '06214', 
    name: 'MYS-SBC Passenger', 
    source: 'Mysuru', 
    destination: 'Bengaluru',
    coachLayout: { coaches: ['Engine', 'General', 'General', 'Ladies', 'General', 'General', 'Guard'] }
  },
  { 
    number: '06576', 
    name: 'ASK-SBC MEMU', 
    source: 'Arasikere', 
    destination: 'Bengaluru',
    coachLayout: { coaches: ['Engine', 'General', 'Ladies', 'General', 'General', 'General', 'Guard'] }
  },
  { 
    number: '16229', 
    name: 'MYS-RRB Passenger', 
    source: 'Mysuru', 
    destination: 'Birur',
    coachLayout: { coaches: ['Engine', 'General', 'General', 'General', 'Ladies', 'General', 'Guard'] }
  }
];

export async function seedInitialData() {
  try {
    const stationSnap = await getDocs(collection(db, 'stations'));
    if (stationSnap.empty) {
      console.log('Starting initial data seed...');
      for (const s of MOCK_STATIONS) {
        const id = s.code?.toLowerCase() || s.name?.toLowerCase().replace(/\s/g, '-');
        await setDoc(doc(db, 'stations', id!), s);
      }
      for (const t of MOCK_TRAINS) {
        await setDoc(doc(db, 'trains', t.number!), t);
      }
      console.log('Seeded initial railway data successfully');
    }
  } catch (err) {
    console.error('Seed error (likely permissions - please sign in first):', err);
  }
}
