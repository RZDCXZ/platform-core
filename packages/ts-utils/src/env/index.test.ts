import { env } from ".";
describe("env", () => {
  it("should return default settings if no env is set", () => {
    const settings = { foo: 1, bar: false };
    expect(env(settings)).toEqual(settings);
  });
  it("should override with process.env if set", () => {
    process.env.FOO = "123";
    process.env.BAR = "true";
    const settings = { foo: 1, bar: false };
    expect(env(settings)).toEqual({ foo: 123, bar: true });
    delete process.env.FOO;
    delete process.env.BAR;
  });
});
