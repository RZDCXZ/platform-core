import { faker } from "@faker-js/faker";

import { pms } from "src/services";

export const cookWebsiteContent = async () => {
  await pms.upsertHomeContent({
    langCode: "en",
    body: {
      hero: { videoUrl: "https://static.haivivi.cn/public/assets/videos/bubblepal_tvc_2405_en.webm" },
      feature: {
        imageWebUrls: [
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-2.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-3.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-4.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-5.png",
        ],
        imageMobileUrls: [
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-2.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-3.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-4.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-5.png",
        ],
      },
      app: {
        imageWebUrls: [
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-2.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-3.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-4.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-5.png",
        ],
        imageMobileUrls: [
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-2.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-3.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-4.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-5.png",
        ],
      },
      comments: [
        {
          type: faker.helpers.arrayElement(["parents", "children"]),
          name: faker.person.fullName(),
          content: faker.lorem.sentences(2),
          imageUrl: "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
        },
      ],
    },
  });

  await pms.upsertHomeContent({
    langCode: "zh",
    body: {
      hero: { videoUrl: "https://static.haivivi.cn/public/assets/videos/bubblepal_tvc_2405_zh.webm" },
      feature: {
        imageWebUrls: [
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-2.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-3.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-4.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-5.png",
        ],
        imageMobileUrls: [
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-2.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-3.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-4.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-5.png",
        ],
      },
      app: {
        imageWebUrls: [
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-2.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-3.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-4.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-5.png",
        ],
        imageMobileUrls: [
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-2.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-3.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-4.png",
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-5.png",
        ],
      },
      comments: [
        {
          type: faker.helpers.arrayElement(["parents", "children"]),
          name: faker.person.fullName(),
          content: faker.lorem.sentences(2),
          imageUrl: "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
        },
      ],
    },
  });

  await pms.upsertAboutUsContent({
    langCode: "en",
    body: {
      image: {
        webUrl: "https://static.haivivi.cn/public/assets/videos/bubblepal_tvc_2405_en.webm",
        mobileUrl: "https://static.haivivi.cn/public/assets/videos/bubblepal_tvc_2405_en.webm",
      },
    },
  });

  await pms.upsertAboutUsContent({
    langCode: "zh",
    body: {
      image: {
        webUrl: "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
        mobileUrl: "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/www-ad-mock/ad-1.png",
      },
    },
  });

  await pms.upsertApplicationContent({
    langCode: "en",
    body: {
      qr: { download: "qr", downloadUrl: faker.internet.url() },
      download: { androidUrl: faker.internet.url(), iosUrl: faker.internet.url() },
      material: { appImageWebUrl: faker.internet.url(), appImageMobileUrl: faker.internet.url() },
      image: {
        progressImageWebUrl: faker.internet.url(),
        progressImageMobileUrl: faker.internet.url(),
        conversationImageMobileUrl: faker.internet.url(),
        conversationImageWebUrl: faker.internet.url(),
      },
    },
  });

  await pms.upsertApplicationContent({
    langCode: "zh",
    body: {
      qr: { download: "qr", downloadUrl: faker.internet.url() },
      download: { androidUrl: faker.internet.url(), iosUrl: faker.internet.url() },
      material: { appImageWebUrl: faker.internet.url(), appImageMobileUrl: faker.internet.url() },
      image: {
        progressImageWebUrl: faker.internet.url(),
        progressImageMobileUrl: faker.internet.url(),
        conversationImageMobileUrl: faker.internet.url(),
        conversationImageWebUrl: faker.internet.url(),
      },
    },
  });

  await pms.upsertFaqContent({
    langCode: "en",
    body: {
      content: [
        {
          title: faker.lorem.sentence(),
          items: [
            { question: faker.lorem.sentence(), answer: faker.lorem.sentence() },
            { question: faker.lorem.sentence(), answer: faker.lorem.sentence() },
          ],
        },
        {
          title: faker.lorem.sentence(),
          items: [{ question: faker.lorem.sentence(), answer: faker.lorem.sentence() }],
        },
        {
          title: faker.lorem.sentence(),
          items: [{ question: faker.lorem.sentence(), answer: faker.lorem.sentence() }],
        },
      ],
    },
  });

  await pms.upsertFaqContent({
    langCode: "zh",
    body: {
      content: [
        {
          title: faker.lorem.sentence(),
          items: [
            { question: faker.lorem.sentence(), answer: faker.lorem.sentence() },
            { question: faker.lorem.sentence(), answer: faker.lorem.sentence() },
          ],
        },
        {
          title: faker.lorem.sentence(),
          items: [{ question: faker.lorem.sentence(), answer: faker.lorem.sentence() }],
        },
        {
          title: faker.lorem.sentence(),
          items: [{ question: faker.lorem.sentence(), answer: faker.lorem.sentence() }],
        },
      ],
    },
  });

  await pms.upsertProductDetailContent({
    langCode: "en",
    body: {
      hero: { videoUrl: "https://static.haivivi.cn/public/assets/videos/bubblepal_tvc_2405_en.webm" },
    },
  });

  await pms.upsertProductDetailContent({
    langCode: "zh",
    body: {
      hero: { videoUrl: "https://static.haivivi.cn/public/assets/videos/bubblepal_tvc_2405_zh.webm" },
    },
  });
};
