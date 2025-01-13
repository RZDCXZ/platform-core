export class HeapEntry<T> {
  public data: T;
  public value: number;

  constructor(data: T, value: number) {
    this.data = data;
    this.value = value;
  }
}

export class MinimumHeap<T> {
  public array: Array<HeapEntry<T>> = new Array<HeapEntry<T>>();
  constructor() {}

  public getMin = () => {
    return this.array[0];
  };

  public insert = (x: HeapEntry<T>) => {
    this.array.push(x);
    if (this.array.length > 1) {
      let currentIndex = this.array.length - 1;

      while (
        currentIndex > 0 &&
        this.array[Math.floor((currentIndex - 1) / 2)].value >
          this.array[currentIndex].value
      ) {
        this.swapIndex(Math.floor((currentIndex - 1) / 2), currentIndex);
        currentIndex = Math.floor((currentIndex - 1) / 2);
      }
    }
  };

  public remove = () => {
    if (this.array.length === 0) {
      return null;
    }
    this.array[0] = this.array[this.array.length - 1];
    this.array.splice(this.array.length - 1, 1);

    let parent = 0;
    let leftChildIndex = 2 * parent + 1;
    let rightChildIndex = 2 * parent + 2;
    let left =
      leftChildIndex >= this.array.length ? null : this.array[leftChildIndex];
    let right =
      rightChildIndex >= this.array.length ? null : this.array[rightChildIndex];

    while (left || right) {
      if (right === null || (left !== null && left.value < right.value)) {
        if (this.array[parent].value > left.value) {
          this.swapIndex(parent, leftChildIndex);
          parent = leftChildIndex;
        } else {
          break;
        }
      } else if (right !== null) {
        if (this.array[parent].value > right.value) {
          this.swapIndex(parent, rightChildIndex);
          parent = rightChildIndex;
        } else {
          break;
        }
      }

      leftChildIndex = 2 * parent + 1;
      rightChildIndex = 2 * parent + 2;

      left =
        leftChildIndex >= this.array.length ? null : this.array[leftChildIndex];
      right =
        rightChildIndex >= this.array.length
          ? null
          : this.array[rightChildIndex];
    }
  };

  private swapIndex = (a, b) => {
    if (a < this.array.length && b < this.array.length) {
      [this.array[a], this.array[b]] = [this.array[b], this.array[a]];
    }
  };
}

export class MaximumHeap<T> {
  public array: Array<HeapEntry<T>> = new Array<HeapEntry<T>>();
  constructor() {}

  public getMax = () => {
    return this.array[0];
  };

  public insert = (x: HeapEntry<T>) => {
    this.array.push(x);
    if (this.array.length > 1) {
      let currentIndex = this.array.length - 1;

      // 比较时将条件改为 "当前值 > 父节点值"，以维持最大堆性质
      while (
        currentIndex > 0 &&
        this.array[Math.floor((currentIndex - 1) / 2)].value <
          this.array[currentIndex].value
      ) {
        this.swapIndex(Math.floor((currentIndex - 1) / 2), currentIndex);
        currentIndex = Math.floor((currentIndex - 1) / 2);
      }
    }
  };

  public remove = () => {
    if (this.array.length === 0) {
      return null;
    }
    this.array[0] = this.array[this.array.length - 1];
    this.array.splice(this.array.length - 1, 1);

    let parent = 0;
    let leftChildIndex = 2 * parent + 1;
    let rightChildIndex = 2 * parent + 2;
    let left =
      leftChildIndex >= this.array.length ? null : this.array[leftChildIndex];
    let right =
      rightChildIndex >= this.array.length ? null : this.array[rightChildIndex];

    // 调整逻辑，确保父节点值始终大于或等于左右子节点值
    while (left || right) {
      if (right === null || (left !== null && left.value > right.value)) {
        if (this.array[parent].value < left.value) {
          this.swapIndex(parent, leftChildIndex);
          parent = leftChildIndex;
        } else {
          break;
        }
      } else if (right !== null) {
        if (this.array[parent].value < right.value) {
          this.swapIndex(parent, rightChildIndex);
          parent = rightChildIndex;
        } else {
          break;
        }
      }

      leftChildIndex = 2 * parent + 1;
      rightChildIndex = 2 * parent + 2;

      left =
        leftChildIndex >= this.array.length ? null : this.array[leftChildIndex];
      right =
        rightChildIndex >= this.array.length
          ? null
          : this.array[rightChildIndex];
    }
  };

  private swapIndex = (a, b) => {
    if (a < this.array.length && b < this.array.length) {
      [this.array[a], this.array[b]] = [this.array[b], this.array[a]];
    }
  };
}
