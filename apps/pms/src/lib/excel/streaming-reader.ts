import fs from 'fs';
import { Stream } from 'stream';

import axios from 'axios';
import * as exceljs from 'exceljs';
import { CellValue } from 'exceljs';

export async function downloadFile(url: string, filePath: string) {
  const writer = fs.createWriteStream(filePath);
  const response = await axios({
    method: 'get',
    url: url,
    responseType: 'stream',
  });

  response.data.pipe(writer);
}

export async function excelStreamingReader(
  file: string | Stream,
  columnsToParse: string[],
  batchHandler?: (data: any[]) => Promise<void>,
) {
  let stream: Stream;
  if (typeof file === 'string') {
    stream = fs.createReadStream(file);
  } else {
    stream = file;
  }

  const workbookReader = new exceljs.stream.xlsx.WorkbookReader(stream, {});

  let sheetIndex = 0;
  const batchSize = 1000;
  for await (const sheet of workbookReader) {
    // 只处理第一个sheet
    if (sheetIndex > 0) {
      break;
    }
    const columnIndexMap = new Map<string, number>();
    const data = [];
    for await (const row of sheet) {
      if (row.number === 1) {
        // 获取header的index
        columnsToParse.forEach((column) => {
          const index = (row.values as CellValue[]).indexOf(column);
          index !== -1 && columnIndexMap.set(column, index);
        });
      } else {
        const rowData = {};
        columnsToParse.forEach((column) => {
          const index = columnIndexMap.get(column);
          rowData[column] = (row.values as CellValue[])[index];
        });
        rowData['rowNumber'] = row.number;
        data.push(rowData);
        if (data.length >= batchSize) {
          batchHandler && (await batchHandler(data));
          data.length = 0;
        }
      }
    }
    data.length && batchHandler && (await batchHandler(data));
    sheetIndex++;
  }
}
