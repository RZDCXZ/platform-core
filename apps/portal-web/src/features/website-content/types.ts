export type ProductDetail = {
  videoUrl?: string;
};

export type ProductDetailPage = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  hero?: ProductDetail;
  langCode: string;
};

export type Shop = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  langCode: string;
  tmallUrl?: string;
  tmallQr?: string;
  tikTokCommand?: string;
  tikTokQr?: string;
  officialUrl?: string;
  officialQr?: string;
};
