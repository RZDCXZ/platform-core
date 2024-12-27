import stream from 'stream';
import { StringDecoder } from 'string_decoder';

import { stringify } from '@jsonlines/core';
const decoder = new StringDecoder('utf-8');

export const toJsonlines = (data: any) => {
  return new Promise<string>((resolve, reject) => {
    let result = '';
    stream.Readable.from(data)
      .pipe(stringify())
      .on('data', (chunk) => {
        result += decoder.write(chunk);
      })
      .on('finish', () => {
        resolve(result);
      })
      .on('error', (err) => {
        reject(err);
      });
  });
};
