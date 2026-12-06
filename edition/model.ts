// What one edition of the page is made of. The layout reads only these shapes, so a later, fuller day's reporting
// replaces edition/stories.ts and nothing else.
import type { Scene } from './art.ts';

export type Region = 'Americas' | 'Europe' | 'Middle East' | 'Africa' | 'Asia' | 'Oceania';

/** How sure the page is of a story: on the record, two or more outlets, one outlet, or one side's word. */
export type Status = 'OFFICIAL' | 'CONFIRMED' | 'REPORTED' | 'CLAIM';

export const REGION_COLOR: Record<Region, string> = {
  Americas: '#1F6FB2',
  Europe: '#6A4C9C',
  'Middle East': '#C77700',
  Africa: '#2E7D32',
  Asia: '#C2185B',
  Oceania: '#00838F',
};

export const STATUS_COLOR: Record<Status, string> = {
  OFFICIAL: '#1B5E20',
  CONFIRMED: '#0B4F6C',
  REPORTED: '#8A5A00',
  CLAIM: '#B71C1C',
};

export interface Lead {
  scene: Scene;
  /** Flag stripes drawn in the picture's corner, top to bottom (or left to right when flagVertical). */
  flag?: string[];
  flagVertical?: boolean;
  region: Region;
  /** Country first, then the place, as the label above the headline shows it. */
  place: string;
  lat: number;
  lon: number;
  /** The figure or outcome stamped on the picture, a few words at most. */
  stamp: string;
  headline: string;
  dek: string;
  status: Status;
  source: string;
  field: string;
}

export interface Brief {
  region: Region;
  place: string;
  text: string;
  source: string;
  field: string;
}

export interface Edition {
  weekday: string;
  date: string;
  /** When the reporting this edition draws on was last read, shown so a reader knows how final it is. */
  asOf: string;
  numbers: { figure: string; label: string }[];
  leads: Lead[];
  briefs: Brief[];
  /** Stories near this day that the page leaves out because they happened on another day. */
  notToday: string[];
  sources: string;
}
