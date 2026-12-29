import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import yaml from 'js-yaml';

export interface PhotoEntry {
  key: string;
  category: string;
  webp: string;
  jpg: string;
  width: number;
  height: number;
  alt: string;
  sourceFile: string;
}

export function getPhotoManifest(): Record<string, PhotoEntry> {
  const fullPath = resolve(process.cwd(), 'src/data/photo-manifest.json');
  return JSON.parse(readFileSync(fullPath, 'utf-8')) as Record<string, PhotoEntry>;
}

export function getPhotosByCategory(category: string): PhotoEntry[] {
  const manifest = getPhotoManifest();
  return Object.values(manifest).filter((p) => p.category === category);
}

function loadYaml<T>(relativePath: string): T {
  const fullPath = resolve(process.cwd(), 'src/data', relativePath);
  return yaml.load(readFileSync(fullPath, 'utf-8')) as T;
}

export interface OfficerEntry { role: string; name: string; }
export interface TrusteeEntry { term: string; name: string; }
export interface CommitteeEntry {
  committee: string;
  category: string;
  schedule: string;
  chair?: string;
  summary?: string;
  link?: string;
}

export function getOfficersData() {
  return loadYaml<{
    officers: OfficerEntry[];
    trustees: TrusteeEntry[];
    committees: CommitteeEntry[];
  }>('officers.yaml');
}

export interface HallPackage {
  name: string;
  memberPrice: string;
  nonMemberPrice: string;
  badge: string;
  includes: string[];
}

export function getHallRentalData() {
  return loadYaml<{
    specs: {
      capacity: string;
      accessibility: string;
      location: string;
      parking: string;
      eventsHosted: string[];
    };
    packages: HallPackage[];
    policies: {
      bar: string[];
      catering: string[];
      parkingAndAccess: string[];
    };
  }>('hall-rental.yaml');
}

export interface CalendarHighlight {
  day: number;
  status: 'available' | 'reserved' | 'lodge-event';
}

export interface CalendarMonth {
  id: string;
  label: string;
  year: number;
  monthIndex: number;
  startDayOffset: number;
  daysInMonth: number;
  highlights: CalendarHighlight[];
}

export function getHallCalendarData() {
  return loadYaml<{
    googleCalendarEmbedUrl: string;
    months: CalendarMonth[];
  }>('hall-calendar.yaml');
}

export interface PricingEventType {
  id: string;
  label: string;
  baseRate: number;
  flatRate: boolean;
}

export interface PricingMultiplier {
  label: string;
  multiplier: number;
}

export interface PricingGuestTier {
  id: string;
  label: string;
  extraBartenderFee: number;
}

export interface PricingAddOn {
  id: string;
  label: string;
  price: number;
}

export interface HallPricingConfig {
  memberDiscountPercent: number;
  annualRegularDues: number;
  eventTypes: PricingEventType[];
  dayMultipliers: {
    weekday: PricingMultiplier;
    weekend: PricingMultiplier;
    saturday: PricingMultiplier;
  };
  seasonMultipliers: {
    winter: PricingMultiplier;
    standard: PricingMultiplier;
    peak: PricingMultiplier;
  };
  guestTiers: PricingGuestTier[];
  addOns: PricingAddOn[];
}

export function getHallPricingData(): HallPricingConfig {
  return loadYaml<HallPricingConfig>('hall-pricing.yaml');
}

export interface WeeklyGame { day: string; time: string; title: string; location: string; }
export interface UpcomingEvent {
  title: string;
  dateDisplay: string;
  time: string;
  location: string;
  audience: string;
  description: string;
}
export interface NewsletterIssue {
  issue: string;
  highlights: string;
  ctaLabel: string;
  ctaUrl: string;
}

export function getEventsData() {
  return loadYaml<{
    weeklyGames: WeeklyGame[];
    upcomingEvents: UpcomingEvent[];
    newsletterArchive: NewsletterIssue[];
  }>('events.yaml');
}

export interface ProgramItem { title: string; summary: string; link?: string; }

export function getProgramsData() {
  return loadYaml<{
    veteransPrograms: ProgramItem[];
    communityPrograms: ProgramItem[];
    communitiesServed: string[];
  }>('programs.yaml');
}

export interface FaqItem { question: string; answer: string; }

export function getFaqs(): FaqItem[] {
  const data = loadYaml<{ faqs: FaqItem[] }>('faq.yaml');
  return data.faqs ?? [];
}
