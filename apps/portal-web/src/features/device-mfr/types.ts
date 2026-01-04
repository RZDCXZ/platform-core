export interface DeviceMfr {
  mfrName: string;
  mfrNo: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface ListDeviceMfrQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  id?: string[];
  mfrName?: string;
  mfrName_like?: string;
  mfrNo?: number;
}

export interface CreateDeviceMfrDto {
  mfrName: string;
}

export interface UpdateDeviceMfrDto {
  mfrName?: string;
}
