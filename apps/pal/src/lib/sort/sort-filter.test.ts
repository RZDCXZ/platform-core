import { sortFilterByIndex } from './sort-filter';

describe('sortFilterByIndex', () => {
  it('should correctly sort filter fields based on indexOrder', () => {
    const filter = {
      field2: 'value2',
      field1: 'value1',
      otherField: 'valueOther',
      field3: 'value3',
    };

    const indexOrder = ['field1', 'field2', 'field3'];

    const expected = {
      field1: 'value1',
      field2: 'value2',
      field3: 'value3',
      otherField: 'valueOther',
    };

    const result = sortFilterByIndex(filter, indexOrder);

    expect(Object.entries(result)).toEqual(Object.entries(expected));
  });

  it('should handle empty indexOrder correctly', () => {
    const filter = {
      field2: 'value2',
      field1: 'value1',
      otherField: 'valueOther',
      field3: 'value3',
    };

    const indexOrder: string[] = [];

    const expected = {
      field2: 'value2',
      field1: 'value1',
      otherField: 'valueOther',
      field3: 'value3',
    };

    const result = sortFilterByIndex(filter, indexOrder);

    expect(Object.entries(result)).toEqual(Object.entries(expected));
  });

  it('should handle empty filter correctly', () => {
    const filter: { [key: string]: any } = {};

    const indexOrder = ['field1', 'field2', 'field3'];

    const expected: { [key: string]: any } = {};

    const result = sortFilterByIndex(filter, indexOrder);

    expect(Object.entries(result)).toEqual(Object.entries(expected));
  });

  it('should handle indexOrder with fields not present in filter', () => {
    const filter = {
      field2: 'value2',
      otherField: 'valueOther',
    };

    const indexOrder = ['field1', 'field2', 'field3'];

    const expected = {
      field2: 'value2',
      otherField: 'valueOther',
    };

    const result = sortFilterByIndex(filter, indexOrder);

    expect(Object.entries(result)).toEqual(Object.entries(expected));
  });
});
