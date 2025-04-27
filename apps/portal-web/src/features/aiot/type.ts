export interface GearStateResult {
  state?: GearState;
  stats?: GearStats;
}
export interface GearState {
  time?: number;
  update_at?: number;
  state?: string;
}
export interface GearStats {
  time?: number;
  last_reset_at?: number;
  volume?: GearVolume;
  battery?: GearBattery;
  wifi_network?: GearWifiNetwork;
  system_version?: GearSystemVersion;
  wifi_store?: GearWifiStore;
  wifi_scan?: GearWifiScan;
  system_cpu?: GearSystemCpu;
  system_mem?: GearSystemMem;
  system_disk?: GearSystemDisk[];
}
export interface GearVolume {
  update_at: number;
}
export interface GearBattery {
  percentage?: number;
  is_charging?: boolean;
  voltage?: number;
  temperature?: number;
  original_capacity?: number;
  current_capacity?: number;
  cycle_count?: number;
}
export interface GearWifiNetwork {
  ip?: string;
  gateway?: string;
  dns?: string[];
  ssid?: string;
  bssid?: string;
  security?: string;
  rssi?: number;
  mac?: string;
}
export interface GearSystemVersion {
  update_at?: number;
  current_build?: number;
  currenct_version?: string;
  installing_build?: number;
  installing_version?: string;
  installing_percentage?: number;
}
export interface GearWifiStore {
  update_at?: number;
  list?: WifiStore[];
}
export interface WifiStore {
  last_connect_at?: number;
  ssid?: string;
  security?: string;
}
export interface GearWifiScan {
  update_at?: number;
  list?: WifiScan[];
}
export interface WifiScan {
  ssid?: string;
  rssi?: number;
  security?: string;
  bssid?: string;
}
export interface GearSystemCpu {
  load_avg?: number;
  cores?: number;
  temperature?: number;
}
export interface GearSystemMem {
  total?: number;
  free?: number;
  used?: number;
}
export interface GearSystemDisk {
  total?: number;
  available?: number;
}
