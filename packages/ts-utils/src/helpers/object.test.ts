import { mergeObject, removeNullValue } from "./object";

describe("mergeObject", () => {
  it("should not replace value with null or undefined", () => {
    expect(mergeObject({ key: "test" }, { key: null })).toEqual({
      key: "test",
    });
    expect(mergeObject({ key: "test" }, { key: undefined })).toEqual({
      key: "test",
    });
  });

  it("should replace value with non-empty string", () => {
    expect(mergeObject({ key: "" }, { key: "test1" })).toEqual({
      key: "test1",
    });
    expect(mergeObject({ key: "test" }, { key: "test1" })).toEqual({
      key: "test1",
    });
  });

  it("should not replace value with empty string", () => {
    expect(mergeObject({ key: "test" }, { key: "" })).toEqual({ key: "test" });
  });

  it("should replace value with non-empty arrar", () => {
    expect(mergeObject({ key: [] }, { key: [1, 2] })).toEqual({ key: [1, 2] });
    expect(mergeObject({ key: [1, 2] }, { key: [4, 3] })).toEqual({
      key: [4, 3],
    });
    expect(mergeObject({ key: [1, 2, 3] }, { key: [4, 3] })).toEqual({
      key: [4, 3, 3],
    });
    expect(mergeObject({ key: [1, 2] }, { key: [4, 3, 4] })).toEqual({
      key: [4, 3, 4],
    });
    expect(mergeObject({ key: [1, 2, 0] }, { key: [0, 3, 4] })).toEqual({
      key: [0, 3, 4],
    });
  });

  it("should not replace value with empty arrar", () => {
    expect(mergeObject({ key: [1, 4, 5] }, { key: [] })).toEqual({
      key: [1, 4, 5],
    });
    expect(mergeObject({ key: [] }, { key: [] })).toEqual({ key: [] });
  });

  test("should merge nested objects", () => {
    const obj1 = {
      obj: {
        a: 1,
        b: "test",
        c: [],
        d: { c: "1" },
      },
    };
    const obj2 = {
      obj: {
        b: 2,
        c: null,
        d: 123,
        e: undefined,
      },
    };
    const result = mergeObject(obj1, obj2);
    expect(result).toEqual({
      obj: {
        a: 1,
        b: 2,
        c: [],
        d: 123,
        e: undefined,
      },
    });
  });

  test("should handle different keys correctly", () => {
    const obj1 = {
      a: 1,
      b: { c: 2 },
    };
    const obj2 = {
      b: { d: 3 },
      e: 4,
    };
    const result = mergeObject(obj1, obj2);
    expect(result).toEqual({
      a: 1,
      b: {
        c: 2,
        d: 3,
      },
      e: 4,
    });
  });

  test("should handle null values", () => {
    const obj1 = { key: null };
    const obj2 = { key: "value" };
    const result = mergeObject(obj1, obj2);
    expect(result).toEqual({ key: "value" });
  });

  test("should handle undefined values", () => {
    const obj1 = { key: undefined };
    const obj2 = { key: "value" };
    const result = mergeObject(obj1, obj2);
    expect(result).toEqual({ key: "value" });
  });

  test("should preserve extra keys in the original object", () => {
    const obj1 = {
      a: 1,
      b: 2,
    };
    const obj2 = {
      b: 3,
      c: 4,
    };
    expect(mergeObject(obj1, obj2)).toEqual({
      a: 1,
      b: 3,
      c: 4,
    });
  });

  test("handles multiple objects", () => {
    const obj1 = {
      a: 1,
      b: [2, 3],
    };
    const obj2 = {
      b: [4, ""],
      c: 5,
    };
    const obj3 = {
      a: 6,
      d: 7,
    };
    expect(mergeObject(obj1, obj2, obj3)).toEqual({
      a: 6,
      b: [4, 3],
      c: 5,
      d: 7,
    });
  });

  test("merges with an empty object", () => {
    const obj1 = { a: 1 };
    const obj2 = {};
    expect(mergeObject(obj1, obj2)).toEqual({ a: 1 });
  });

  test("merges objects with different types of values", () => {
    const obj1 = {
      a: "string",
      b: 123,
      c: true,
    };
    const obj2 = {
      a: 456,
      b: "string",
      c: false,
    };
    expect(mergeObject(obj1, obj2)).toEqual({
      a: 456,
      b: "string",
      c: false,
    });
  });

  describe("null object handling", () => {
    test("should handle null as argument", () => {
      const obj = {
        a: 1,
        b: 2,
      };
      expect(mergeObject(obj, null)).toEqual({
        a: 1,
        b: 2,
      });
      expect(mergeObject(null, obj)).toEqual({
        a: 1,
        b: 2,
      });
    });

    test("should handle multiple null arguments", () => {
      const obj = { a: 1 };
      expect(mergeObject(null, obj, null)).toEqual({ a: 1 });
      expect(mergeObject(null, null, obj)).toEqual({ a: 1 });
      expect(mergeObject(obj, null, null)).toEqual({ a: 1 });
    });

    test("should handle all null arguments", () => {
      expect(mergeObject(null, null)).toEqual({});
      expect(mergeObject(null, null, null)).toEqual({});
    });

    test("should handle mix of null and valid objects", () => {
      const obj1 = { a: 1 };
      const obj2 = { b: 2 };
      const obj3 = { c: 3 };
      expect(mergeObject(obj1, null, obj2, null, obj3)).toEqual({
        a: 1,
        b: 2,
        c: 3,
      });
    });
  });
});

describe("Lang object", () => {
  it("removeNullValue", () => {
    const test1 = {
      abc: null,
      def: 123,
      ghi: "456",
      c: {
        d: null,
        e: {
          a: null,
          b: "123",
        },
      },
      m: {
        n: null,
      },
    };

    removeNullValue(test1);

    expect(test1.def).toBe(123);
    expect(test1.ghi).toBe("456");
    expect(test1.c.e.b).toBe("123");

    expect(Object.keys(test1)).not.toContain("abc");
    expect(Object.keys(test1.c)).not.toContain("d");
    expect(Object.keys(test1.c.e)).not.toContain("a");
    expect(Object.keys(test1.m)).not.toContain("n");

    // 支持 array of object
    const test2 = [test1, test1];
    removeNullValue(test2);

    expect(test2[0]?.def).toBe(123);
    expect(test2[0]?.ghi).toBe("456");
    expect(test2[0]?.c.e.b).toBe("123");

    expect(Object.keys(test2[0]!)).not.toContain("abc");
    expect(Object.keys(test2[0]!.c)).not.toContain("d");
    expect(Object.keys(test2[0]!.c.e)).not.toContain("a");
    expect(Object.keys(test2[0]!.m)).not.toContain("n");
  });
});
