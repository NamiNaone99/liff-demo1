export interface EggVolume {
  sizeS: number; // Size S eggs (small)
  sizeM: number; // Size M eggs (medium)
  sizeL: number; // Size L eggs (large)
  damaged: number; // Damaged/bad eggs
}

export interface ChickenReport {
  name: string; // Line name (required)
  timestamp: string; // ISO timestamp
  eggVolumes: EggVolume; // Eggs by size
  feedVolumeKg: number; // Volume of fed food in kg
  deadChickenVolume: number; // Volume of dead chickens
  currentChickenCount: number; // How many chickens now
  sickChickenCount: number; // Volume of sick chickens
  sickChickenCauses: string[]; // Causes of sick chickens (multiple selection)
  userId?: string; // LINE user ID
  farmName?: string; // Farm name associated with the user
}

export interface ReportSubmissionResponse {
  success: boolean;
  message: string;
  rowId?: number;
  consecutiveDays?: number; // Number of consecutive days user has submitted
}

export interface FarmerProfile {
  lineUserId: string;
  farmName: string;
  registeredAt: string;
  isActive: boolean;
}

export interface TodayEggs {
  sizeS: number;
  sizeM: number;
  sizeL: number;
  damaged: number;
  total: number;
}

export interface ReportHistory {
  reports: ChickenReport[];
  totalReports: number;
  consecutiveDays: number;
  todayEggs?: TodayEggs; // Today's egg totals from all users in the farm
  farmName?: string; // Farm name
}