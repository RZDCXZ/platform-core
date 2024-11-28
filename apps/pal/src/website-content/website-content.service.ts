import { CoreAPIClient as PmsCoreAPIClient } from '@haivivi/pms-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';

import { AboutUsPage } from './entities/about-us-page.entity';
import { ApplicationPage } from './entities/application-page.entity';
import { FaqPage } from './entities/faq-page.entity';
import { HomePage } from './entities/home-page.entity';
import { ProductDetailPage } from './entities/product-detail-page.entity';

@Injectable()
export class WebsiteContentService {
  constructor(
    @Inject('PMS_CLIENT') private readonly pmsClient: PmsCoreAPIClient,
  ) {}

  async listAboutUsPage(): Promise<AboutUsPage[]> {
    const res = await this.pmsClient.listAboutUsContents({});
    return res.data.map((item) => plainToClass(AboutUsPage, item));
  }

  async getAboutUsPage(langCode: string): Promise<AboutUsPage> {
    const res = await this.pmsClient.getAboutUsContent({ langCode });
    return plainToClass(AboutUsPage, res.data);
  }

  async listApplicationPage(): Promise<ApplicationPage[]> {
    const res = await this.pmsClient.listAboutUsContents({});
    return res.data.map((item) => plainToClass(ApplicationPage, item));
  }

  async getApplicationPage(langCode: string): Promise<ApplicationPage> {
    const res = await this.pmsClient.getApplicationContent({ langCode });
    return plainToClass(ApplicationPage, res.data);
  }

  async listFaqPage(): Promise<FaqPage[]> {
    const res = await this.pmsClient.listFaqContents({});
    return res.data.map((item) => plainToClass(FaqPage, item));
  }

  async getFaqPage(langCode: string): Promise<FaqPage> {
    const res = await this.pmsClient.getFaqContent({ langCode });
    return plainToClass(FaqPage, res.data);
  }

  async listHomePage(): Promise<HomePage[]> {
    const res = await this.pmsClient.listHomeContents({});
    return res.data.map((item) => plainToClass(HomePage, item));
  }

  async getHomePage(langCode: string): Promise<HomePage> {
    const res = await this.pmsClient.getFaqContent({ langCode });
    return plainToClass(FaqPage, res.data);
  }

  async listProductDetailPage(): Promise<ProductDetailPage[]> {
    const res = await this.pmsClient.listProductDetailContents({});
    return res.data.map((item) => plainToClass(ProductDetailPage, item));
  }

  async getProductDetailPage(langCode: string): Promise<ProductDetailPage> {
    const res = await this.pmsClient.getProductDetailContent({ langCode });
    return plainToClass(ProductDetailPage, res.data);
  }
}
