import { isPattern } from "./hook";

describe("topic is pattern", () => {
  it("should return work with pure pattern", () => {
    const topic = "a/b/c";
    const pattern = "a/b/c";
    expect(isPattern(topic, pattern)).toBe(true);
  });

  it("should return work with # pattern", () => {
    const topic1 = "a/b/c";
    const topic2 = "a/b/c/d/34";
    const pattern = "a/#";
    expect(isPattern(topic1, pattern)).toBe(true);
    expect(isPattern(topic2, pattern)).toBe(true);
  });

  it("should return work with + pattern", () => {
    const topic1 = "a/b/c";
    const topic2 = "a/b/c/d/34";
    const pattern = "a/+/c";
    expect(isPattern(topic1, pattern)).toBe(true);
    expect(isPattern(topic2, pattern)).toBe(false);
  });

  it("should return work with +/# pattern", () => {
    const topic1 = "a/b/c";
    const topic2 = "a/b/c/d/34";
    const pattern = "a/+/c/#";
    expect(isPattern(topic1, pattern)).toBe(true);
    expect(isPattern(topic2, pattern)).toBe(true);
  });
});
