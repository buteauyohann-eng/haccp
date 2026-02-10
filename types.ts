
export enum TaskType {
  HACCP = 'HACCP',
  PREP = 'PREP'
}

export enum PrepStatus {
  MASTER = 'MASTER', // In the main catalog
  TODAY = 'TODAY',   // Selected for today's service
  DONE = 'DONE'      // Completed today
}

export type HaccpFrequency = 'Quotidien' | 'Hebdomadaire' | 'Mensuel';

export interface HACCPTask {
  id: string;
  title: string;
  category: 'Cleaning' | 'Temperature' | 'Delivery' | 'Storage' | 'Other';
  frequency: HaccpFrequency;
  description?: string;
  completedAt?: string; // ISO Date
  weekNumber: number;
  year: number;
  isDone: boolean;
}

export interface PrepTask {
  id: string;
  title: string;
  category: 'Alimentaire' | 'Annexes';
  status: PrepStatus;
  lastCompletedAt?: string;
}

export interface Appliance {
  id: string;
  name: string;
  type: 'Fridge' | 'Freezer' | 'Cellar' | 'Other';
  targetTempMin: number;
  targetTempMax: number;
}

export interface TemperatureReading {
  id: string;
  applianceId: string;
  applianceName: string;
  date: string; // YYYY-MM-DD
  morningValue?: number;
  eveningValue?: number;
  weekNumber: number;
  year: number;
}

export interface ArchiveRecord {
  week: number;
  year: number;
  tasks: HACCPTask[];
}
