/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Station {
  id: string;
  name: string;
  code: string;
  location: {
    lat: number;
    lng: number;
  };
}

export interface Train {
  id: string;
  number: string;
  name: string;
  source: string;
  destination: string;
  coachLayout: {
    coaches: CoachType[];
  };
}

export type CoachType = 'Engine' | 'General' | 'Ladies' | 'Sleeper' | 'AC' | 'Guard';

export interface PlatformPing {
  id: string;
  stationId: string;
  trainId: string;
  platform: string;
  timestamp: any; // Firestore Timestamp
  reporterId: string;
  confirmedBy: string[];
}
