/**
 * Appointment Mocker - Genereert realistische afspraken na aankomsttijd
 */

import { PERSON_POOL, type Attendee } from './personPool';

export type { Attendee } from './personPool';

export interface MockAppointment {
  id: string;
  title: string;
  startTime: string; // HH:MM format
  endTime: string;   // HH:MM format
  duration: number;  // in minutes
  location?: string;
  type: 'meeting' | 'lunch' | 'presentation' | 'coffee' | 'call' | 'work' | 'personal' | 'sport' | 'shopping' | 'family' | 'appointment';
  priority: 'low' | 'medium' | 'high';
  attendees: Attendee[]; // 2-5 personen per afspraak
  trackerActive?: boolean; // Per afspraak tracker toggle
  notificationsSent?: number; // Aantal verzonden notificaties
}

// Uitgebreide lijst met realistische afspraken (werk + privé)
const APPOINTMENT_TEMPLATES = [
  // WERK - MEETINGS
  { title: 'Projectbespreking met Anna', type: 'meeting' as const, duration: 60, priority: 'high' as const, attendeeIds: ['p1', 'p2', 'p5'] },
  { title: 'Teammeeting Q4 Planning', type: 'meeting' as const, duration: 90, priority: 'high' as const, attendeeIds: ['p5', 'p8', 'p14', 'p17'] },
  { title: 'Review sessie met manager', type: 'meeting' as const, duration: 45, priority: 'high' as const, attendeeIds: ['p6', 'p10'] },
  { title: 'Budget bespreking Finance', type: 'meeting' as const, duration: 45, priority: 'high' as const, attendeeIds: ['p6', 'p22'] },
  { title: 'Sprint retrospective', type: 'meeting' as const, duration: 60, priority: 'medium' as const, attendeeIds: ['p5', 'p8', 'p14', 'p18'] },
  { title: 'Stakeholder update', type: 'meeting' as const, duration: 30, priority: 'high' as const, attendeeIds: ['p1', 'p10', 'p15'] },
  { title: 'Design review meeting', type: 'meeting' as const, duration: 45, priority: 'medium' as const, attendeeIds: ['p3', 'p12', 'p19'] },
  
  // WERK - PRESENTATIES & WORKSHOPS
  { title: 'Presentatie voorbereiden', type: 'work' as const, duration: 45, priority: 'high' as const, attendeeIds: ['p3', 'p20'] },
  { title: 'Workshop faciliteiten', type: 'work' as const, duration: 120, priority: 'medium' as const, attendeeIds: ['p3', 'p13', 'p20', 'p21'] },
  { title: 'Training nieuwe systeem', type: 'work' as const, duration: 90, priority: 'medium' as const, attendeeIds: ['p8', 'p14', 'p18'] },
  
  // WERK - CALLS & KOFFIE
  { title: 'Client call - Status update', type: 'call' as const, duration: 30, priority: 'medium' as const, attendeeIds: ['p9', 'p15'] },
  { title: 'Kennismakingsgesprek nieuwe collega', type: 'coffee' as const, duration: 30, priority: 'low' as const, attendeeIds: ['p7', 'p24'] },
  { title: 'Koffie met een klant', type: 'coffee' as const, duration: 30, priority: 'medium' as const, attendeeIds: ['p15', 'p25'] },
  { title: 'Informeel gesprek HR', type: 'coffee' as const, duration: 30, priority: 'low' as const, attendeeIds: ['p6'] },
  
  // WERK - LUNCH
  { title: 'Lunchafspraak met kantoor', type: 'lunch' as const, duration: 60, priority: 'medium' as const, attendeeIds: ['p4', 'p7', 'p9', 'p11'] },
  { title: 'Lunch met collega\'s', type: 'lunch' as const, duration: 60, priority: 'low' as const, attendeeIds: ['p2', 'p8', 'p14'] },
  { title: 'Business lunch klant', type: 'lunch' as const, duration: 90, priority: 'high' as const, attendeeIds: ['p15', 'p25'] },
  
  // PRIVÉ - SPORT & GEZONDHEID
  { title: 'Sportschool', type: 'sport' as const, duration: 60, priority: 'medium' as const, attendeeIds: [] },
  { title: 'Yogales', type: 'sport' as const, duration: 75, priority: 'low' as const, attendeeIds: [] },
  { title: 'Hardlopen rondje park', type: 'sport' as const, duration: 45, priority: 'low' as const, attendeeIds: [] },
  { title: 'Zwemmen', type: 'sport' as const, duration: 60, priority: 'low' as const, attendeeIds: [] },
  { title: 'Afspraak huisarts', type: 'appointment' as const, duration: 30, priority: 'high' as const, attendeeIds: [] },
  { title: 'Tandarts controle', type: 'appointment' as const, duration: 45, priority: 'high' as const, attendeeIds: [] },
  { title: 'Fysiotherapie', type: 'appointment' as const, duration: 30, priority: 'medium' as const, attendeeIds: [] },
  
  // PRIVÉ - BOODSCHAPPEN & HUISHOUDEN
  { title: 'Boodschappen doen', type: 'shopping' as const, duration: 60, priority: 'medium' as const, attendeeIds: [] },
  { title: 'Passen bij de kapper', type: 'personal' as const, duration: 45, priority: 'low' as const, attendeeIds: [] },
  { title: 'Pakketje ophalen postkantoor', type: 'personal' as const, duration: 20, priority: 'low' as const, attendeeIds: [] },
  { title: 'Bank afspraak', type: 'appointment' as const, duration: 45, priority: 'medium' as const, attendeeIds: [] },
  
  // PRIVÉ - FAMILIE & SOCIAAL
  { title: 'Kids ophalen van school', type: 'family' as const, duration: 30, priority: 'high' as const, attendeeIds: [] },
  { title: 'Kinderen naar voetbal brengen', type: 'family' as const, duration: 45, priority: 'high' as const, attendeeIds: [] },
  { title: 'Ouderavond school', type: 'family' as const, duration: 90, priority: 'high' as const, attendeeIds: [] },
  { title: 'Afspraak met vriend(in)', type: 'personal' as const, duration: 90, priority: 'medium' as const, attendeeIds: [] },
  { title: 'Borrel met vrienden', type: 'personal' as const, duration: 120, priority: 'low' as const, attendeeIds: [] },
  { title: 'Diner bij ouders', type: 'family' as const, duration: 150, priority: 'medium' as const, attendeeIds: [] },
  { title: 'Verjaardag familie', type: 'family' as const, duration: 180, priority: 'high' as const, attendeeIds: [] },
  
  // PRIVÉ - HOBBY\'S
  { title: 'Piano les', type: 'personal' as const, duration: 60, priority: 'low' as const, attendeeIds: [] },
  { title: 'Fotografie cursus', type: 'personal' as const, duration: 120, priority: 'low' as const, attendeeIds: [] },
  { title: 'Boekclub bijeenkomst', type: 'personal' as const, duration: 90, priority: 'low' as const, attendeeIds: [] },
];

// Mogelijke locaties voor afspraken (werk + privé)
const LOCATIONS = [
  // Werk locaties
  'Vergaderzaal A',
  'Office Campus 2',
  'Kantoor Utrecht',
  'Online (Teams)',
  'Online (Zoom)',
  'Conferentieruimte 3.14',
  'Werkplek 2e verdieping',
  'Boardroom',
  // Horeca & ontmoeting
  'Restaurant Centraal',
  'Café de Zaak',
  'Grand Café Plaza',
  'Bar Central',
  // Privé locaties
  'Sportschool FitZone',
  'Yoga Studio',
  'Zwembad De Klomp',
  'Park', 
  'Huisarts Centrum',
  'Tandartspraktijk',
  'Supermarkt Albert Heijn',
  'Winkelcentrum Hoog Catharijne',
  'School',
  'Thuis',
];

/**
 * Hulpfunctie om minuten toe te voegen aan een tijd string (HH:MM)
 */
function addMinutesToTime(timeString: string, minutesToAdd: number): string {
  const [hours, minutes] = timeString.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + minutesToAdd;
  
  const newHours = Math.floor(totalMinutes / 60) % 24;
  const newMinutes = totalMinutes % 60;
  
  return `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}`;
}

/**
 * Selecteert 2-5 random attendees uit de pool
 */
function getRandomAttendees(suggestedIds?: string[]): Attendee[] {
  // Als er suggesties zijn, gebruik die
  if (suggestedIds && suggestedIds.length > 0) {
    return suggestedIds.map(id => PERSON_POOL.find(p => p.id === id)!).filter(Boolean);
  }
  
  // Anders: selecteer 2-5 random personen
  const count = Math.floor(Math.random() * 4) + 2; // 2-5 personen
  const shuffled = [...PERSON_POOL].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Genereert 6-10 mock afspraken na de aankomsttijd om de hele dag te vullen
 * Mix van werk en privé activiteiten voor realistische agenda
 * 
 * @param arrivalTime - Aankomsttijd in HH:MM formaat
 * @param numAppointments - Optioneel: aantal afspraken (default: random 6-10)
 * @returns Array van MockAppointment objecten
 */
export function generateMockAppointments(
  arrivalTime: string,
  numAppointments?: number
): MockAppointment[] {
  // Bepaal aantal afspraken (6-10 voor een volle dag)
  const count = numAppointments || Math.floor(Math.random() * 5) + 6; // 6-10 afspraken
  
  // Selecteer random templates zonder duplicaten
  const shuffledTemplates = [...APPOINTMENT_TEMPLATES]
    .sort(() => Math.random() - 0.5)
    .slice(0, count);
  
  const appointments: MockAppointment[] = [];
  let currentTime = arrivalTime;
  
  shuffledTemplates.forEach((template, index) => {
    // Bereken start tijd met kortere buffers voor vollere dag
    // Eerste afspraak: 15-45 min buffer, daarna: 10-30 min buffer
    const bufferMinutes = index === 0 
      ? Math.floor(Math.random() * 31) + 15  // 15-45 min voor eerste
      : Math.floor(Math.random() * 21) + 10; // 10-30 min tussen afspraken
    const startTime = addMinutesToTime(currentTime, bufferMinutes);
    const endTime = addMinutesToTime(startTime, template.duration);
    
    // Selecteer random locatie
    const location = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
    
    // Selecteer attendees (gebruik suggesties uit template of lege array voor privé)
    const attendees = getRandomAttendees(template.attendeeIds);
    
    appointments.push({
      id: `appointment-${Date.now()}-${index}`,
      title: template.title,
      startTime,
      endTime,
      duration: template.duration,
      location,
      type: template.type,
      priority: template.priority,
      attendees,
      trackerActive: false, // Default uit
      notificationsSent: 0,
    });
    
    // Update current time voor volgende afspraak
    currentTime = endTime;
  });
  
  return appointments;
}

/**
 * Genereert een enkele random afspraak
 * Handig voor testing of dynamische toevoegingen
 */
export function generateSingleAppointment(afterTime: string): MockAppointment {
  const template = APPOINTMENT_TEMPLATES[Math.floor(Math.random() * APPOINTMENT_TEMPLATES.length)];
  const bufferMinutes = Math.floor(Math.random() * 31) + 30;
  const startTime = addMinutesToTime(afterTime, bufferMinutes);
  const endTime = addMinutesToTime(startTime, template.duration);
  const location = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
  const attendees = getRandomAttendees(template.attendeeIds);
  
  return {
    id: `appointment-${Date.now()}`,
    title: template.title,
    startTime,
    endTime,
    duration: template.duration,
    location,
    type: template.type,
    priority: template.priority,
    attendees,
    trackerActive: false,
    notificationsSent: 0,
  };
}

/**
 * Formateert tijd voor weergave (optioneel met dag overgang)
 */
export function formatAppointmentTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  
  if (hours >= 24) {
    const adjustedHours = hours % 24;
    return `${String(adjustedHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} (volgende dag)`;
  }
  
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
