import { makeReducer } from "./reducer";

describe("build reducer", () => {
  it("should return reducer correct", () => {
    const initState = {
      count: 0,
    };

    const reducer = makeReducer(initState, {
      increment: (state, payload: number) => {
        state.count += payload;
      },
    });
    const nextState1 = reducer(initState, { type: "increment", payload: 2 });
    expect(nextState1.count).toBe(2);
  });
});
