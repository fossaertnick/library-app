import type { MemberType } from '../modules/members/member.model.js';

export interface SeedMember {
  name: string;
  type: MemberType;
  joinedMonthsAgo: number;
  monthsLeft: number; // negative = the membership has ended
  blockedReason?: string;
}

export const SEED_MEMBERS: SeedMember[] = [
  { name: 'Ann Baker', type: 'adult', joinedMonthsAgo: 30, monthsLeft: 6 },
  { name: 'Bob Tanner', type: 'adult', joinedMonthsAgo: 11, monthsLeft: 1 },
  { name: 'Cleo Marsh', type: 'student', joinedMonthsAgo: 4, monthsLeft: 8 },
  { name: 'Dirk Vos', type: 'adult', joinedMonthsAgo: 26, monthsLeft: -2 },
  { name: 'Eve Sutton', type: 'youth', joinedMonthsAgo: 8, monthsLeft: 4 },
  { name: 'Farid Nasser', type: 'student', joinedMonthsAgo: 14, monthsLeft: 10 },
  { name: 'Greta Lund', type: 'adult', joinedMonthsAgo: 50, monthsLeft: 10, blockedReason: 'Three damaged books' },
  { name: 'Hugo Pires', type: 'youth', joinedMonthsAgo: 2, monthsLeft: 10 },
];

export const SEED_AUTHORS: Record<string, { country: string; born: number }> = {
  'Mira Holt': { country: 'Norway', born: 1970 },
  'Jonas Areli': { country: 'Belgium', born: 1958 },
  'Selma Quint': { country: 'Ireland', born: 1984 },
  'Peter Okonda': { country: 'Kenya', born: 1962 },
  'Ada Lindqvist': { country: 'Sweden', born: 1975 },
  'Corin Dale': { country: 'Scotland', born: 1966 },
  'Ruth Amsel': { country: 'Austria', born: 1949 },
  'Luca Ferri': { country: 'Italy', born: 1980 },
  'Nora Bly': { country: 'Canada', born: 1988 },
  'Ivo Brandt': { country: 'Germany', born: 1971 },
  'Hanne Moor': { country: 'Netherlands', born: 1979 },
  'Tilly Rowe': { country: 'England', born: 1990 },
};
