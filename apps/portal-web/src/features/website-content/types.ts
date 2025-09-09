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
