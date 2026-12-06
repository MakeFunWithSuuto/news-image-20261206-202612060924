// Sunday 6 December 2026, as reported so far. Each story is one that happened, or was first reported, on that day in
// some time zone; stories from 5 December that ran on into Sunday are dated by what happened on Sunday.
import type { Edition } from './model.ts';

export const edition: Edition = {
  weekday: 'Sunday',
  date: '6 December 2026',
  asOf: 'Early edition, reports to 01:00 UTC',
  numbers: [
    { figure: '5', label: 'tankers Iran says burned east of Hormuz' },
    { figure: '10', label: 'dead in Uganda bus and taxi crash' },
    { figure: '82', label: 'US aircraft lost or damaged in Iran war' },
    { figure: '15', label: 'killed at Bondi a year ago, remembered' },
  ],
  leads: [
    {
      scene: 'tankers-burning', flag: ['#239F40', '#FFFFFF', '#DA0000'], region: 'Middle East', place: 'Iran · Strait of Hormuz', lat: 25.6, lon: 57.2,
      stamp: '5 TANKERS', headline: 'Iran says five tankers burned east of Hormuz',
      dek: 'Iranian state media claim the blasts; no maritime authority has confirmed them.',
      status: 'CLAIM', source: 'Iranian state media via Straits brief', field: 'Conflict',
    },
    {
      scene: 'ballot-island', region: 'Europe', place: 'Northern Cyprus', lat: 35.2, lon: 33.4,
      stamp: 'POLLS OPEN', headline: 'Turkish Cypriots elect a parliament',
      dek: 'Legislative and local votes on one day; the first test for premier Ünal Üstel.',
      status: 'OFFICIAL', source: 'Cyprus Mail', field: 'Politics',
    },
    {
      scene: 'f1-finish', region: 'Middle East', place: 'UAE · Abu Dhabi', lat: 24.5, lon: 54.6,
      stamp: 'SEASON FINALE', headline: 'F1 ends its season at Yas Marina',
      dek: 'Isack Hadjar starts from his first pole in the last race of 2026.',
      status: 'CONFIRMED', source: 'Road & Track, F1', field: 'Sport',
    },
    {
      scene: 'marbles', region: 'Africa', place: 'The Gambia', lat: 13.4, lon: -16.6,
      stamp: 'COUNTING', headline: 'Gambia counts its presidential vote',
      dek: 'Marbles in party drums: Barrow v Darboe and Bensouda; no result yet.',
      status: 'CONFIRMED', source: 'AP', field: 'Politics',
    },
    {
      scene: 'bus-crash', region: 'Africa', place: 'Uganda · Kassanda', lat: 0.5, lon: 31.8,
      stamp: '10 DEAD', headline: 'Bus hits taxi in Uganda, killing 10',
      dek: 'Six more were seriously hurt in the collision in Kassanda District.',
      status: 'REPORTED', source: 'Xinhua', field: 'Disaster',
    },
    {
      scene: 'memorial', region: 'Oceania', place: 'Australia · Sydney', lat: -33.9, lon: 151.3,
      stamp: '15 REMEMBERED', headline: 'Bondi marks a year since its shooting',
      dek: 'PM Albanese calls the weekend "very difficult" for Jewish Australians.',
      status: 'CONFIRMED', source: 'Reuters, ABC', field: 'Society',
    },
    {
      scene: 'jet-down', region: 'Middle East', place: 'US · Gulf', lat: 26.6, lon: 52.2,
      stamp: '82 AIRCRAFT', headline: '82 US aircraft lost or damaged in Iran war',
      dek: 'A tally after an F-16 went down near Hormuz; its pilot was recovered.',
      status: 'REPORTED', source: 'Al Jazeera, Fox News', field: 'Conflict',
    },
    {
      scene: 'parliament', region: 'Middle East', place: 'Israel', lat: 31.8, lon: 35.2,
      stamp: '27 SEATS', headline: 'Eisenkot draws level with Likud',
      dek: 'Six lawmakers from Bennett\'s dissolved party join his Yashar list.',
      status: 'REPORTED', source: 'ANI', field: 'Politics',
    },
    {
      scene: 'drill-ships', region: 'Asia', place: 'Cambodia', lat: 11.6, lon: 104.9,
      stamp: 'DRILLS GO ON', headline: 'Cambodia and China keep drilling',
      dek: 'Golden Dragon ground exercises run on to 9 December.',
      status: 'OFFICIAL', source: 'THE AsiaN', field: 'Defence',
    },
    {
      scene: 'virus-check', region: 'Oceania', place: 'Nauru · Fiji', lat: -0.5, lon: 166.9,
      stamp: 'HIV TESTS', headline: 'Nauru screens Fiji travellers for HIV',
      dek: 'A response to Fiji\'s public health emergency over rising infections.',
      status: 'OFFICIAL', source: 'AFP', field: 'Health',
    },
    {
      scene: 'airliner', region: 'Asia', place: 'Singapore · US', lat: 1.35, lon: 103.9,
      stamp: 'NEW ROUTE', headline: 'Delta to fly Singapore to Seattle daily',
      dek: 'The nonstop service is due to start in late 2027.',
      status: 'REPORTED', source: 'Asian Aviation', field: 'Business',
    },
    {
      scene: 'landslide', region: 'Asia', place: 'Afghanistan · Kunar', lat: 34.9, lon: 71.1,
      stamp: '3 DEAD', headline: 'Landslide buries a house in Kunar',
      dek: 'Three people were killed and two injured.',
      status: 'REPORTED', source: 'Xinhua', field: 'Disaster',
    },
  ],
  briefs: [
    { region: 'Asia', place: 'South Korea', text: 'Hearing for foreign minister nominee Lim Woong-soon set for 10 Dec', source: 'Yonhap', field: 'Politics' },
    { region: 'Asia', place: 'Malaysia', text: 'UNHCR urged to find more third countries for refugees', source: 'Bernama', field: 'Society' },
    { region: 'Oceania', place: 'Indonesia · Australia', text: 'TransNusa to link Bali and Darwin', source: 'Asian Aviation', field: 'Business' },
    { region: 'Middle East', place: 'Gulf', text: 'Brent at $91.63, down 1.4%, as Hormuz stays shut to most ships', source: 'Straits brief', field: 'Markets' },
  ],
  notToday: [
    'Fort Hood gunman executed (Sat 5 Dec)',
    'Reko Diq mine attack, 8 dead (Sat 5 Dec)',
    'F-16 down over Hormuz (Fri 4–Sat 5 Dec)',
    'Araghchi at Doha Forum (Sat 5 Dec)',
  ],
  sources: 'AP, Reuters, AFP, Xinhua, Al Jazeera, Cyprus Mail, ANI, ABC',
};
