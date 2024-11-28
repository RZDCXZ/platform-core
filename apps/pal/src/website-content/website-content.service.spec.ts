import { Test, TestingModule } from '@nestjs/testing';

import { WebsiteContentService } from './website-content.service';

describe('WebsiteContentService', () => {
  let websiteContentService: WebsiteContentService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WebsiteContentService,
        {
          provide: 'PMS_CLIENT',
          useValue: {
            listAboutUsContents: jest.fn(),
            getAboutUsContent: jest.fn().mockImplementation(({ langCode }) => {
              return {
                data: {
                  langCode,
                },
              };
            }),
            listApplicationContents: jest.fn(),
            getApplicationContent: jest
              .fn()
              .mockImplementation(({ langCode }) => {
                return {
                  data: {
                    langCode,
                  },
                };
              }),
            listFaqContents: jest.fn(),
            getFaqContent: jest.fn().mockImplementation(({ langCode }) => {
              return {
                data: {
                  langCode,
                  content: [],
                },
              };
            }),
            listHomeContents: jest.fn(),
            getHomeContent: jest.fn().mockImplementation(({ langCode }) => {
              return {
                data: {
                  langCode,
                },
              };
            }),
            listProductDetailContents: jest.fn(),
            getProductDetailContent: jest
              .fn()
              .mockImplementation(({ langCode }) => {
                return {
                  data: {
                    langCode,
                  },
                };
              }),
          },
        },
      ],
    }).compile();

    websiteContentService = module.get<WebsiteContentService>(
      WebsiteContentService,
    );
  });

  it('should be defined', () => {
    expect(websiteContentService).toBeDefined();
  });

  describe('getAboutUsPage', () => {
    it('should get an about us page', async () => {
      const chnPage = await websiteContentService.getAboutUsPage('chn');
      expect(chnPage.langCode).toEqual('chn');
      expect(chnPage.image).toBeUndefined();
    });
  });

  describe('getApplicationPage', () => {
    it('should get an application page', async () => {
      const chnPage = await websiteContentService.getApplicationPage('chn');
      expect(chnPage.langCode).toEqual('chn');
      expect(chnPage.qr).toBeUndefined();
    });
  });

  describe('getFaqPage', () => {
    it('should get a faq page', async () => {
      const chnPage = await websiteContentService.getFaqPage('chn');
      expect(chnPage.langCode).toEqual('chn');
      expect(chnPage.content).toEqual([]);
    });
  });

  describe('getHomePage', () => {
    it('should get a home page', async () => {
      const chnPage = await websiteContentService.getHomePage('chn');
      expect(chnPage.langCode).toEqual('chn');
      expect(chnPage.hero).toBeUndefined();
    });
  });

  describe('getProductDetailPage', () => {
    it('should get a product detail page', async () => {
      const chnPage = await websiteContentService.getProductDetailPage('chn');
      expect(chnPage.langCode).toEqual('chn');
      expect(chnPage.hero).toBeUndefined();
    });
  });
});
