import { removeNullValue } from './object';

describe('Lang object', () => {
  it('removeNullValue', () => {
    const test1 = {
      abc: null,
      def: 123,
      ghi: '456',
      c: {
        d: null,
        e: {
          a: null,
          b: '123',
        },
      },
      m: {
        n: null,
      },
    };

    removeNullValue(test1);

    expect(test1.def).toBe(123);
    expect(test1.ghi).toBe('456');
    expect(test1.c.e.b).toBe('123');

    expect(Object.keys(test1)).not.toContain('abc');
    expect(Object.keys(test1.c)).not.toContain('d');
    expect(Object.keys(test1.c.e)).not.toContain('a');
    expect(Object.keys(test1.m)).not.toContain('n');

    // 支持 array of object
    const test2 = [test1, test1];
    removeNullValue(test2);

    expect(test2[0]?.def).toBe(123);
    expect(test2[0]?.ghi).toBe('456');
    expect(test2[0]?.c.e.b).toBe('123');

    expect(Object.keys(test2[0]!)).not.toContain('abc');
    expect(Object.keys(test2[0]!.c)).not.toContain('d');
    expect(Object.keys(test2[0]!.c.e)).not.toContain('a');
    expect(Object.keys(test2[0]!.m)).not.toContain('n');
  });
});
