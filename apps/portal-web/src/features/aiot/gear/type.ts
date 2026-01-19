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

export interface Gear {
  createBy?: string;
  updateBy?: string;
  projectId: string;
  eid: string;
  sn: string;
  bindTo?: string;
  data?: string;
  firstSeenIp?: string;
  firstSeenAt?: Date;
  lastSeenIp?: string;
  lastSeenAt?: Date;
  /**
   * 用户与设备对话的累计时长（毫秒）。
   * 仅用于 SN 检索页展示：由聚合接口从虚拟设备统计数据中取 `chatMilliSec`，不属于 Gear 实体本身。
   */
  chatMilliSec?: number;
  /**
   * 设备最后活跃 IP 对应的城市（用于展示）。
   * 仅用于 SN 检索页：由聚合接口计算/解析得到，不属于 Gear 实体本身。
   */
  lastSeenIpCity?: string;
  userScope?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface GetProjectGearData {
  path: {
    gearSearchCriteria: string;
    projectSearchCriteria: string;
  };
}

export interface CountProjectGearsData {
  path: {
    projectSearchCriteria: string;
  };
  query?: {
    bindTo?: string;
    createAt_gt?: Date;
    createAt_gte?: Date;
    createAt_lt?: Date;
    createAt_lte?: Date;
    eid?: string[];
    firstSeenAt_gt?: Date;
    firstSeenAt_gte?: Date;
    firstSeenAt_lt?: Date;
    firstSeenAt_lte?: Date;
    id?: string[];
    sn?: string[];
    updateAt_gt?: Date;
    updateAt_gte?: Date;
    updateAt_lt?: Date;
    updateAt_lte?: Date;
    userScope?: string;
  };
}

export type ListProjectGearsQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  bindTo?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  eid?: Array<string>;
  firstSeenAt_gt?: Date;
  firstSeenAt_gte?: Date;
  firstSeenAt_lt?: Date;
  firstSeenAt_lte?: Date;
  id?: Array<string>;
  sn?: Array<string>;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  userScope?: string;
};
