/**
 * Centralized Person Pool - Gedeelde pool van personen voor attendees
 */

export interface Attendee {
  id: string;
  name: string;
  role: string; // Functie/positie
  company?: string;
  phone: string;
  email: string;
  avatar?: string; // Avatar URL of initialen
  whatsapp: string; // WhatsApp nummer
  location?: string; // Stad/kantoor
}

// Pool van 25 realistische Nederlandse personen
export const PERSON_POOL: Attendee[] = [
  { id: 'p1', name: 'Anna de Vries', role: 'Product Manager', company: 'TechCorp', phone: '+31612345001', email: 'anna.devries@techcorp.nl', avatar: 'AV', whatsapp: '+31612345001', location: 'Amsterdam' },
  { id: 'p2', name: 'Pieter Jansen', role: 'Senior Developer', company: 'CodeWorks', phone: '+31612345002', email: 'p.jansen@codeworks.nl', avatar: 'PJ', whatsapp: '+31612345002', location: 'Utrecht' },
  { id: 'p3', name: 'Sophie Bakker', role: 'UX Designer', company: 'DesignHub', phone: '+31612345003', email: 'sophie@designhub.nl', avatar: 'SB', whatsapp: '+31612345003', location: 'Rotterdam' },
  { id: 'p4', name: 'Lars van Dam', role: 'Marketing Manager', company: 'BrandCo', phone: '+31612345004', email: 'lars.vandam@brandco.nl', avatar: 'LV', whatsapp: '+31612345004', location: 'Amsterdam' },
  { id: 'p5', name: 'Emma Visser', role: 'Scrum Master', company: 'AgileTech', phone: '+31612345005', email: 'e.visser@agiletech.nl', avatar: 'EV', whatsapp: '+31612345005', location: 'Den Haag' },
  { id: 'p6', name: 'Thomas Smit', role: 'CFO', company: 'FinanceFirst', phone: '+31612345006', email: 'thomas.smit@financefirst.nl', avatar: 'TS', whatsapp: '+31612345006', location: 'Amsterdam' },
  { id: 'p7', name: 'Lisa Mulder', role: 'HR Manager', company: 'PeopleWorks', phone: '+31612345007', email: 'lisa.mulder@peopleworks.nl', avatar: 'LM', whatsapp: '+31612345007', location: 'Utrecht' },
  { id: 'p8', name: 'Daan Bos', role: 'Lead Developer', company: 'DevOps Pro', phone: '+31612345008', email: 'daan@devopspro.nl', avatar: 'DB', whatsapp: '+31612345008', location: 'Eindhoven' },
  { id: 'p9', name: 'Fleur Koning', role: 'Sales Manager', company: 'SalesForce NL', phone: '+31612345009', email: 'fleur.koning@salesforce.nl', avatar: 'FK', whatsapp: '+31612345009', location: 'Amsterdam' },
  { id: 'p10', name: 'Bas de Jong', role: 'CTO', company: 'InnovateTech', phone: '+31612345010', email: 'bas@innovatetech.nl', avatar: 'BJ', whatsapp: '+31612345010', location: 'Delft' },
  { id: 'p11', name: 'Julia Peters', role: 'Content Manager', company: 'MediaNL', phone: '+31612345011', email: 'julia.peters@medianl.nl', avatar: 'JP', whatsapp: '+31612345011', location: 'Rotterdam' },
  { id: 'p12', name: 'Mark Hendriks', role: 'Business Analyst', company: 'ConsultCorp', phone: '+31612345012', email: 'mark@consultcorp.nl', avatar: 'MH', whatsapp: '+31612345012', location: 'Utrecht' },
  { id: 'p13', name: 'Nina van Leeuwen', role: 'Data Scientist', company: 'DataLab', phone: '+31612345013', email: 'nina@datalab.nl', avatar: 'NL', whatsapp: '+31612345013', location: 'Amsterdam' },
  { id: 'p14', name: 'Robin Vermeer', role: 'Frontend Developer', company: 'WebStudio', phone: '+31612345014', email: 'robin@webstudio.nl', avatar: 'RV', whatsapp: '+31612345014', location: 'Groningen' },
  { id: 'p15', name: 'Sarah de Wit', role: 'Account Manager', company: 'ClientFirst', phone: '+31612345015', email: 'sarah.dewit@clientfirst.nl', avatar: 'SW', whatsapp: '+31612345015', location: 'Den Haag' },
  { id: 'p16', name: 'Kevin Brouwer', role: 'DevOps Engineer', company: 'CloudTech', phone: '+31612345016', email: 'kevin.brouwer@cloudtech.nl', avatar: 'KB', whatsapp: '+31612345016', location: 'Amsterdam' },
  { id: 'p17', name: 'Anouk Jacobs', role: 'Project Manager', company: 'ProjectPro', phone: '+31612345017', email: 'anouk@projectpro.nl', avatar: 'AJ', whatsapp: '+31612345017', location: 'Utrecht' },
  { id: 'p18', name: 'Tim van Dijk', role: 'Backend Developer', company: 'ServerSide', phone: '+31612345018', email: 'tim@serverside.nl', avatar: 'TV', whatsapp: '+31612345018', location: 'Rotterdam' },
  { id: 'p19', name: 'Eva Meijer', role: 'Legal Counsel', company: 'LegalWorks', phone: '+31612345019', email: 'eva.meijer@legalworks.nl', avatar: 'EM', whatsapp: '+31612345019', location: 'Amsterdam' },
  { id: 'p20', name: 'Luuk Scholten', role: 'Creative Director', company: 'CreativeHub', phone: '+31612345020', email: 'luuk@creativehub.nl', avatar: 'LS', whatsapp: '+31612345020', location: 'Utrecht' },
  { id: 'p21', name: 'Iris Willems', role: 'Quality Assurance', company: 'TestLab', phone: '+31612345021', email: 'iris@testlab.nl', avatar: 'IW', whatsapp: '+31612345021', location: 'Eindhoven' },
  { id: 'p22', name: 'Sven Dekker', role: 'Operations Manager', company: 'OpsCo', phone: '+31612345022', email: 'sven.dekker@opsco.nl', avatar: 'SD', whatsapp: '+31612345022', location: 'Amsterdam' },
  { id: 'p23', name: 'Lotte van den Berg', role: 'Communications Lead', company: 'CommNL', phone: '+31612345023', email: 'lotte@commnl.nl', avatar: 'LB', whatsapp: '+31612345023', location: 'Den Haag' },
  { id: 'p24', name: 'Jasper Hoekstra', role: 'Security Specialist', company: 'SecureNet', phone: '+31612345024', email: 'jasper@securenet.nl', avatar: 'JH', whatsapp: '+31612345024', location: 'Amsterdam' },
  { id: 'p25', name: 'Mila Vos', role: 'Customer Success', company: 'ClientCare', phone: '+31612345025', email: 'mila.vos@clientcare.nl', avatar: 'MV', whatsapp: '+31612345025', location: 'Rotterdam' },
];
