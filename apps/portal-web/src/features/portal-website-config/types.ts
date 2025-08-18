export interface PortalBaseInfo {
  logo?: string;
  contactNum: string;
  welcomeMessage: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface UpsertPortalBaseInfoDto {
  logo?: string;
  contactNum: string;
  welcomeMessage: string;
}

export interface PortalMenu {
  items: PortalMenuItem[];
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface PortalMenuItem {
  title: string;
  url: string;
  children?: PortalMenuItem[];
}

export interface UpsertPortalMenuDto {
  items: PortalMenuItem[];
}

export interface PortalAd {
  images: string[];
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface UpsertPortalAdDto {
  images: string[];
}

export interface PortalApp {
  icon: string;
  name: string;
  notes: string;
  appId: string;
  appPermId: string;
  runParams: string;
  showInList: boolean;
}

export interface UpsertPortalAppListDto {
  items: PortalApp[];
}

export interface PortalPushConfig {
  id: string;
  projectId: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface UpsertPortalPushConfigDto {
  projectId: string;
}
