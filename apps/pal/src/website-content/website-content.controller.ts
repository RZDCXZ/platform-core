import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { Public } from 'src/auth';

import { AboutUsPage } from './entities/about-us-page.entity';
import { ApplicationPage } from './entities/application-page.entity';
import { FaqPage } from './entities/faq-page.entity';
import { HomePage } from './entities/home-page.entity';
import { ProductDetailPage } from './entities/product-detail-page.entity';
import { WebsiteContentService } from './website-content.service';

@ApiTags('website-content')
@ApiBearerAuth()
@Controller('website-content')
export class WebsiteContentController {
  constructor(private readonly websiteContentService: WebsiteContentService) {}

  /**
   * List about us contents
   */
  @ApiOperation({ operationId: 'listAboutUsContents' })
  @ApiOkResponse({
    description: 'A paged array of about us contents.',
    type: [AboutUsPage],
  })
  @Public()
  @Get('/about-us-page')
  listAboutUsContents(): Promise<AboutUsPage[]> {
    return this.websiteContentService.listAboutUsPage();
  }

  /**
   * get website content about us page
   */
  @ApiOperation({ operationId: 'getAboutUsContent' })
  @ApiOkResponse({
    description: 'The website content about us page.',
    type: AboutUsPage,
  })
  @Public()
  @Get('/about-us-page/:langCode')
  getAboutUsPage(@Param('langCode') langCode: string): Promise<AboutUsPage> {
    return this.websiteContentService.getAboutUsPage(langCode);
  }

  /**
   * List application contents
   */
  @ApiOperation({ operationId: 'listApplicationContents' })
  @ApiOkResponse({
    description: 'A paged array of application contents.',
    type: [ApplicationPage],
  })
  @Public()
  @Get('/application-page')
  listApplicationContents(): Promise<ApplicationPage[]> {
    return this.websiteContentService.listApplicationPage();
  }

  /**
   * get website content application page
   */
  @ApiOperation({ operationId: 'getApplicationContent' })
  @ApiOkResponse({
    description: 'The website content application page.',
    type: ApplicationPage,
  })
  @Public()
  @Get('/application-page/:langCode')
  getApplicationPage(
    @Param('langCode') langCode: string,
  ): Promise<ApplicationPage> {
    return this.websiteContentService.getApplicationPage(langCode);
  }

  /**
   * List faq contents
   */
  @ApiOperation({ operationId: 'listFaqContents' })
  @ApiOkResponse({
    description: 'A paged array of faq contents.',
    type: [FaqPage],
  })
  @Public()
  @Get('/faq-page')
  listFaqContents(): Promise<FaqPage[]> {
    return this.websiteContentService.listFaqPage();
  }

  /**
   * get website content faq page
   */
  @ApiOperation({ operationId: 'getFaqContent' })
  @ApiOkResponse({
    description: 'The website content faq page.',
    type: FaqPage,
  })
  @Public()
  @Get('/faq-page/:langCode')
  getFaqPage(@Param('langCode') langCode: string): Promise<FaqPage> {
    return this.websiteContentService.getFaqPage(langCode);
  }

  /**
   * List home contents
   */
  @ApiOperation({ operationId: 'listHomeContents' })
  @ApiOkResponse({
    description: 'A paged array of home contents.',
    type: [HomePage],
  })
  @Public()
  @Get('/home-page')
  listHomeContents(): Promise<HomePage[]> {
    return this.websiteContentService.listHomePage();
  }

  /**
   * get website content home page
   */
  @ApiOperation({ operationId: 'getHomeContent' })
  @ApiOkResponse({
    description: 'The website content home page.',
    type: HomePage,
  })
  @Public()
  @Get('/home-page/:langCode')
  getHomePage(@Param('langCode') langCode: string): Promise<HomePage> {
    return this.websiteContentService.getHomePage(langCode);
  }

  /**
   * List product detail contents
   */
  @ApiOperation({ operationId: 'listProductDetailContents' })
  @ApiOkResponse({
    description: 'A paged array of product detail contents.',
    type: [ProductDetailPage],
  })
  @Public()
  @Get('/product-detail-page')
  async listProductDetailContents(): Promise<ProductDetailPage[]> {
    return this.websiteContentService.listProductDetailPage();
  }

  /**
   * get website content product detail page
   */
  @ApiOperation({ operationId: 'getProductDetailContent' })
  @ApiOkResponse({
    description: 'The website content product detail page.',
    type: ProductDetailPage,
  })
  @Public()
  @Get('/product-detail-page/:langCode')
  getProductDetailPage(
    @Param('langCode') langCode: string,
  ): Promise<ProductDetailPage> {
    return this.websiteContentService.getProductDetailPage(langCode);
  }
}
