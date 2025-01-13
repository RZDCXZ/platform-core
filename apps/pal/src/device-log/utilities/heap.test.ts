import { HeapEntry, MaximumHeap, MinimumHeap } from './heap';

describe('test min heap', () => {
  it('empty', () => {
    const minHeap = new MinimumHeap<number>();
    expect(minHeap.getMin()).toBeUndefined();
    minHeap.remove();
    expect(minHeap.array).toEqual([]);
  });

  it('one node', () => {
    const minHeap = new MinimumHeap<number>();
    minHeap.insert(new HeapEntry(5, 5));
    expect(minHeap.getMin().value).toBe(5);
    minHeap.remove();
    expect(minHeap.array).toEqual([]);
  });

  it('two nodes', () => {
    const minHeap = new MinimumHeap<number>();
    minHeap.insert(new HeapEntry(10, 10));
    minHeap.insert(new HeapEntry(5, 5));
    expect(minHeap.getMin().value).toBe(5);
    minHeap.remove();
    expect(minHeap.array).toEqual([new HeapEntry(10, 10)]);
  });

  it('more', () => {
    const minHeap = new MinimumHeap<number>();
    minHeap.insert(new HeapEntry(15, 15));
    minHeap.insert(new HeapEntry(10, 10));
    minHeap.insert(new HeapEntry(20, 20));
    minHeap.insert(new HeapEntry(5, 5));
    minHeap.insert(new HeapEntry(25, 25));
    minHeap.insert(new HeapEntry(30, 30));
    expect(minHeap.getMin().value).toBe(5);
    minHeap.insert(new HeapEntry(1, 1));
    expect(minHeap.getMin().value).toBe(1);
    minHeap.remove();
    expect(minHeap.getMin().value).toBe(5);
  });
});

describe('test max heap', () => {
  it('empty', () => {
    const maxHeap = new MaximumHeap<number>();
    expect(maxHeap.getMax()).toBeUndefined();
    maxHeap.remove();
    expect(maxHeap.array).toEqual([]);
  });

  it('one node', () => {
    const maxHeap = new MaximumHeap<number>();
    maxHeap.insert(new HeapEntry(5, 5));
    expect(maxHeap.getMax().value).toBe(5);
    maxHeap.remove();
    expect(maxHeap.array).toEqual([]);
  });

  it('two nodes', () => {
    const maxHeap = new MaximumHeap<number>();
    maxHeap.insert(new HeapEntry(10, 10));
    maxHeap.insert(new HeapEntry(5, 5));
    expect(maxHeap.getMax().value).toBe(10);
    maxHeap.remove();
    expect(maxHeap.array).toEqual([new HeapEntry(5, 5)]);
  });

  it('more', () => {
    const maxHeap = new MaximumHeap<number>();
    maxHeap.insert(new HeapEntry(15, 15));
    maxHeap.insert(new HeapEntry(10, 10));
    maxHeap.insert(new HeapEntry(20, 20));
    maxHeap.insert(new HeapEntry(5, 5));
    maxHeap.insert(new HeapEntry(25, 25));
    maxHeap.insert(new HeapEntry(30, 30));
    expect(maxHeap.getMax().value).toBe(30);
    maxHeap.insert(new HeapEntry(35, 35));
    expect(maxHeap.getMax().value).toBe(35);
    maxHeap.remove();
    expect(maxHeap.getMax().value).toBe(30);
  });
});
