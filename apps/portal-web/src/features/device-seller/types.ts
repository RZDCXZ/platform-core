export interface DeviceSeller {
  sellerName: string;
  sellerNo: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface ListDeviceSellerQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  id?: string[];
  sellerName?: string;
  sellerName_like?: string;
  sellerNo?: number;
}
