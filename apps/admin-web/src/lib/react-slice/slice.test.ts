import { makeSlice } from "./slice";

describe("slice", () => {
  it("should build slice with right action and reducer", () => {
    const slice = makeSlice(
      {
        sub: (state) => {
          state.c.b--;
        },
        push: (state, payload: number) => {
          state.a.push(payload);
        },
        setWord: (state, payload: string) => {
          state.b = payload;
        },
      },
      {
        a: [1, 2],
        b: "something",
        c: { a: 1, b: 2 },
      }
    );
    const state1 = slice.reducer(undefined, slice.actions.sub());
    const state2 = slice.reducer(undefined, slice.actions.push(8));
    const state3 = slice.reducer(undefined, slice.actions.setWord("hello world!"));

    expect(state1.c.b).toBe(1);
    expect(state2.a).toContain(8);
    expect(state3.b).toBe("hello world!");
  });
});
