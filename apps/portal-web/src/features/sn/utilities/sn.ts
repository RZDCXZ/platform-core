/* eslint-disable no-bitwise -- allow this file to use bitwise operations*/
// eslint-disable-next-line unicorn/prefer-node-protocol -- prefix of node is not supported by nextjs
import * as crypto from "crypto";

import { base32Decode } from "./base32decode";
import { base32Encode } from "./base32encode";

// BatchOptions is the options for generating a batch of serial numbers.
export interface BatchOptions {
  manufacturer: number;
  week: number;
  year: number;
  model: number;
  salesChannel: number;
}

// SerialNumber is a 10-byte array that represents a serial number.
export class SerialNumber {
  public data: Uint8Array;
  constructor(data: Uint8Array) {
    this.data = data;
    this.data[0] = (this.data[0] & 0b0001_1111) | 0b0010_0000;
  }
  // version is the version of the serial number format. It is always 1.
  public get version(): number {
    const p0 = this.data[0] & 0b1110_0000;
    return p0 >> 5;
  }

  public get manufacturer(): number {
    const p0 = this.data[0] & 0b1;
    const p1 = this.data[1];
    const p2 = this.data[2] & 0b1000_0000;
    return (p0 << 9) | (p1 << 1) | (p2 >> 7);
  }
  public set manufacturer(v: number) {
    if (v > 0b1_11111111_1 || v < 0) {
      throw new Error("manufacturer must be between 0 and 1023 inclusive");
    }
    const p0 = v & 0b1_00000000_0;
    const p1 = v & 0b0_11111111_0;
    const p2 = v & 0b0_00000000_1;

    this.data[0] = (this.data[0] & 0b1111_1110) | (p0 >> 9);
    this.data[1] = p1 >> 1;
    this.data[2] = (this.data[2] & 0b0111_1111) | (p2 << 7);
  }
  public get year(): number {
    const p2 = this.data[2] & 0b0111_1000;
    return 2024 + (p2 >> 3);
  }
  public set year(v: number) {
    if (v > 2039 || v < 2024) {
      throw new Error("year must be between 2024 and 2039 inclusive");
    }
    const diff = v - 2024;
    const p2 = diff & 0xf;
    this.data[2] = (this.data[2] & 0b1000_0111) | (p2 << 3);
  }
  public get week(): number {
    const p6 = this.data[6] & 0b0111_1110;
    return p6 >> 1;
  }
  public set week(v: number) {
    if (v > 52 || v < 0) {
      throw new Error("week must be between 1 and 52 inclusive");
    }
    const p6 = v & 0b11_1111;
    this.data[6] = (this.data[6] & 0b1000_0001) | (p6 << 1);
  }
  public get model(): number {
    // 18bits
    const p3 = this.data[3] & 0b1;
    const p4 = this.data[4];
    const p5 = this.data[5];
    const p6 = this.data[6] & 0b1000_0000;
    return (p3 << 17) | (p4 << 9) | (p5 << 1) | (p6 >> 7);
  }
  public set model(v: number) {
    if (v > 0b1_11111111_11111111_1 || v < 0) {
      throw new Error("model must be between 0 and 262143 inclusive");
    }
    const p3 = v & 0b10_0000_0000_0000_0000;
    const p4 = v & 0b01_1111_1110_0000_0000;
    const p5 = v & 0b00_0000_0001_1111_1110;
    const p6 = v & 0b00_0000_0000_0000_0001;

    this.data[3] = (this.data[3] & 0b1111_1110) | (p3 >> 17);
    this.data[4] = p4 >> 9;
    this.data[5] = p5 >> 1;
    this.data[6] = (this.data[6] & 0b0111_1111) | (p6 << 7);
  }
  public get salesChannel(): number {
    const p7 = this.data[7] & 0b0001_1111;
    const p8 = this.data[8] & 0b1111_1000;
    return (p7 << 5) | (p8 >> 3);
  }
  public set salesChannel(v: number) {
    if (v > 0b11111_11111 || v < 0) {
      throw new Error("salesChannel must be between 0 and 1023 inclusive");
    }
    const p7 = v & 0b11_1110_0000;
    const p8 = v & 0b00_0001_1111;
    this.data[7] = (this.data[7] & 0b1110_0000) | (p7 >> 5);
    this.data[8] = (this.data[8] & 0b0000_0111) | (p8 << 3);
  }
  public get obfs(): number {
    const p0 = this.data[0] & 0b0001_1110;
    const p2 = this.data[2] & 0b0000_0111;
    const p3 = this.data[3] & 0b1111_1110;
    const p6 = this.data[6] & 0b0000_0001;
    const p7 = this.data[7] & 0b1110_0000;
    const p8 = this.data[8] & 0b0000_0111;
    const p9 = this.data[9];

    return (
      (p0 << 24) |
      (p2 << 22) |
      (p3 << 14) |
      (p6 << 14) |
      (p7 << 6) |
      (p8 << 8) |
      p9
    );
  }
  public get crockfordString(): string {
    return base32Encode(this.data, "Crockford", { padding: false });
  }

  public get readableString(): string {
    return [
      `YS${this.version}`,
      this.model.toString(16).padStart(5, "0").toUpperCase(),
      this.manufacturer.toString(16).padStart(3, "0").toUpperCase(),
      this.salesChannel.toString(16).padStart(3, "0").toUpperCase(),
      `${(this.year % 100).toString().padStart(2, "0")}${this.week.toString().padStart(2, "0")}`,
      this.obfs.toString(16).padStart(8, "0").toUpperCase(),
    ].join("-");
  }

  static generate(opts: BatchOptions, count: number): SerialNumber[] {
    const res: SerialNumber[] = [];
    const uniq = new Set<string>();
    const block = 1000;
    while (res.length < count) {
      const pool = new Uint8Array(10 * block);
      crypto.getRandomValues(pool);
      for (let i = 0; i < block; i++) {
        const sn = new SerialNumber(pool.subarray(i * 10, (i + 1) * 10));
        sn.manufacturer = opts.manufacturer;
        sn.salesChannel = opts.salesChannel;
        sn.year = opts.year;
        sn.week = opts.week;
        sn.model = opts.model;
        if (!uniq.has(sn.crockfordString)) {
          uniq.add(sn.crockfordString);
          res.push(sn);
        }
      }
    }
    return res.slice(0, count);
  }

  /**
   * 解码sn
   * @param sn - 序列号
   */
  static decodeSn(sn: string): SerialNumber {
    const data = base32Decode(sn, "Crockford");
    return new SerialNumber(data);
  }
}
