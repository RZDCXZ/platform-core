export interface DeviceSeller {
  licenseType?: Array<"MIIT">;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  sellerName: string;
  sellerNo: number;
}

export interface ListDeviceSellerQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  id?: string[];
  licenseType?: "MIIT";
  sellerName?: string;
  sellerName_like?: string;
  sellerNo?: number;
}

export interface UpdateDeviceSellerDto {
  licenseType?: Array<"MIIT">;
  sellerName?: string;
}

export interface CreateDeviceSellerDto {
  licenseType?: Array<"MIIT">;
  sellerName: string;
}
