import { CoreAPIClient as AuthCoreAPIClient } from '@haivivi/auth-sdk-ts';
import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { MongoClient } from 'mongodb';

import { settings } from 'src/config';

async function clearCollections(dbUrl: string) {
  const client = new MongoClient(dbUrl);
  await client.connect();
  const db = client.db();

  return db
    .listCollections()
    .toArray()
    .then((cols) => {
      return Promise.all(
        cols.map((col) => {
          return db.collection(col.name).deleteMany();
        }),
      );
    });
}

@Injectable()
export class MocksService {
  async clear() {
    await clearCollections(settings.auth.mongo.url);
    await clearCollections(settings.pms.mongo.url);
    await clearCollections(settings.pal.mongo.url);
    await clearCollections(settings.aiot.mongo.url);

    await this.mock();

    // await delay(5 * 1000);
  }

  async mock() {
    const authInstance = axios.create({
      baseURL: settings.auth.endpoint,
    });
    const authClient = new AuthCoreAPIClient(authInstance);
    await authClient.init({});
  }
}
