import { friendlyMonths, toMediaDuration } from "./time";

describe("test friendlyMonths function", () => {
  it("should return empty string for 0 days", () => {
    expect(friendlyMonths(0)).toBe("");
  });

  it('should return "1年" for 365 days', () => {
    expect(friendlyMonths(365)).toBe("1年");
  });

  it('should return "1年1个月" for 395 days', () => {
    expect(friendlyMonths(395)).toBe("1年1个月");
  });

  it('should return "2年" for 730 days', () => {
    expect(friendlyMonths(730)).toBe("2年");
  });

  it('should return "2年2个月" for 795 days', () => {
    expect(friendlyMonths(795)).toBe("2年2个月");
  });

  it('should return "02:34" for 154 seconds', () => {
    expect(toMediaDuration(154)).toBe("02:34");
  });
});
