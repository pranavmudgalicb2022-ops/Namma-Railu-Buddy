import { useLayoutEffect, useState, useMemo } from 'react';
import { calculateDistance } from '../lib/utils';
import { Station } from '../types';

export function useWindowSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    function updateSize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener('resize', updateSize);
    updateSize();
    return () => window.removeEventListener('resize', updateSize);
  }, []);
  return size;
}

export function useGeolocation(options = {}) {
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported');
      return;
    }

    const watcher = navigator.geolocation.watchPosition(
      (pos) => setLocation(pos),
      (err) => setError(err.message),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0, ...options }
    );

    return () => navigator.geolocation.clearWatch(watcher);
  }, []);

  return { location, error };
}

export function useNearestStation(stations: Station[], location: GeolocationPosition | null) {
  return useMemo(() => {
    if (!location || stations.length === 0) return null;
    
    let nearest = stations[0];
    let minDistance = Infinity;
    
    stations.forEach(s => {
      const d = calculateDistance(
        location.coords.latitude,
        location.coords.longitude,
        s.location.lat,
        s.location.lng
      );
      if (d < minDistance) {
        minDistance = d;
        nearest = s;
      }
    });
    
    return minDistance < 10 ? nearest : null; // Only auto-select if within 10km
  }, [stations, location]);
}
