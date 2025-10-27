export interface EggVolume {
  size0: number; // Size 0 eggs
  size1: number; // Size 1 eggs
  size2: number; // Size 2 eggs
  size3: number; // Size 3 eggs
  size4: number; // Size 4 eggs
  size5: number; // Size 5 eggs
}

export interface ChickenReport {
  name: string; // Reporter name
  timestamp: string; // ISO timestamp
  eggVolumes: EggVolume; // Eggs by size
  feedVolumeKg: number; // Volume of fed food in kg
  deadChickenVolume: number; // Volume of dead chickens
  currentChickenCount: number; // How many chickens now
  sickChickenCount?: number; // Volume of sick chickens (optional)
  sickChickenCause?: string; // Cause of sick chickens if known (optional)
}

export interface ReportSubmissionResponse {
  success: boolean;
  message: string;
  rowId?: number;
}