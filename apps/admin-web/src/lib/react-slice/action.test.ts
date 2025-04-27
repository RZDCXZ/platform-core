import { makeAction } from './action';

describe('make action', () => {
  it('should return action creator', () => {
    const actionCreator = makeAction('type1');
    const action = actionCreator();
    expect(action).toEqual({ type: 'type1' });
    const actionCreator2 = makeAction<number>('type2');
    const actionWithPayload = actionCreator2(1);
    expect(actionWithPayload).toEqual({ type: 'type2', payload: 1 });
  });
});
