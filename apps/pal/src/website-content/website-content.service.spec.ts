import {
  getAboutUsContent,
  getApplicationContent,
  getFaqContent,
  getHomeContent,
  getProductDetailContent,
} from '@haivivi-platform/pms-sdk-ts';
import { Test, TestingModule } from '@nestjs/testing';

import { WebsiteContentService } from './website-content.service';

const langCode = 'chn';

jest.mock('@haivivi-platform/pms-sdk-ts', () => ({
  getAboutUsContent: jest.fn(),
  getApplicationContent: jest.fn(),
  getFaqContent: jest.fn(),
  getHomeContent: jest.fn(),
  getProductDetailContent: jest.fn(),
}));

describe('WebsiteContentService', () => {
  let websiteContentService: WebsiteContentService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebsiteContentService,
        {
          provide: 'PMS_CLIENT',
          useValue: {},
        },
      ],
    }).compile();

    websiteContentService = module.get<WebsiteContentService>(
      WebsiteContentService,
    );

    (getAboutUsContent as jest.Mock).mockResolvedValue({
      data: {
        langCode,
      },
    });

    (getApplicationContent as jest.Mock).mockResolvedValue({
      data: {
        langCode,
      },
    });

    (getFaqContent as jest.Mock).mockResolvedValue({
      data: {
        langCode,
        content: [],
      },
    });

    (getHomeContent as jest.Mock).mockResolvedValue({
      data: {
        langCode,
      },
    });

    (getProductDetailContent as jest.Mock).mockResolvedValue({
      data: {
        langCode,
      },
    });
  });

  it('should be defined', () => {
    expect(websiteContentService).toBeDefined();
  });

  describe('getAboutUsPage', () => {
    it('should get an about us page', async () => {
      const chnPage = await websiteContentService.getAboutUsPage(langCode);
      expect(chnPage.langCode).toEqual(langCode);
      expect(chnPage.image).toBeUndefined();
    });
  });

  describe('getApplicationPage', () => {
    it('should get an application page', async () => {
      const chnPage = await websiteContentService.getApplicationPage(langCode);
      expect(chnPage.langCode).toEqual(langCode);
      expect(chnPage.qr).toBeUndefined();
    });
  });

  describe('getFaqPage', () => {
    it('should get a faq page', async () => {
      const chnPage = await websiteContentService.getFaqPage(langCode);
      expect(chnPage.langCode).toEqual(langCode);
      expect(chnPage.content).toEqual([]);
    });
  });

  describe('getHomePage', () => {
    it('should get a home page', async () => {
      const chnPage = await websiteContentService.getHomePage(langCode);
      expect(chnPage.langCode).toEqual(langCode);
      expect(chnPage.hero).toBeUndefined();
    });
  });

  describe('getProductDetailPage', () => {
    it('should get a product detail page', async () => {
      const chnPage =
        await websiteContentService.getProductDetailPage(langCode);
      expect(chnPage.langCode).toEqual(langCode);
      expect(chnPage.hero).toBeUndefined();
    });
  });
});
