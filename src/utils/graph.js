export class _old_PriorityQueue {
    constructor() {
        this.items = [];
    }
    enqueue(element, priority) {
        this.items.push({ element, priority });
        this.items.sort((a, b) => a.priority - b.priority);
    }
    dequeue() {
        return this.items.shift();
    }
    isEmpty() {
        return this.items.length === 0;
    }
}


export class Queue {
    constructor() {
        this.head = null
        this.tail = null
        this.size = 0
    }

    add(val) {
        const node = new Node(val)
        if (!this.head)
            this.head = node
        else this.tail.next = node
        this.tail = node
        this.size++
    }

    remove() {
        const node = this.head
        this.head = node?.next ?? null
        if (this.head === null) this.tail = null
        this.size--
        return node?.val
    }
}

class Node {
    constructor(val) {
        this.val = val
        this.next = null
    }
}

export class PriorityQueue {
    constructor(heuristic = (entry) => entry.g, comparator = (a, b) => a > b) {
        this.heap = []
        this._heuristic = heuristic
        this._comparator = comparator
    }

    get size() {
        return this.heap.length
    }

    add(entry) {
        const node = new PriorityNode(entry, this._heuristic)
        this.heap.push(node)
        this._bubbleUp()
    }

    _bubbleUp() {
        let i = this.heap.length - 1
        let pi = Math.floor((i - 1) / 2)
        let current = this.heap[i]
        let parent = this.heap[pi]
        while (i > 0 && this._comparator(parent, current)) {
            [this.heap[pi], this.heap[i]] = [this.heap[i], this.heap[pi]];
            i = pi
            pi = Math.floor((i - 1) / 2)
            current = this.heap[i]
            parent = this.heap[pi]
        }
    }

    _bubbleDown() {
        let i = 0
        let ci = 2 * i + 1
        let ci2 = 2 * i + 2
        if (this.heap[ci] && this.heap[ci2] && this._comparator(this.heap[ci], this.heap[ci2])) ci = ci2
        let current = this.heap[i]
        let child = this.heap[ci]
        while (child !== undefined && this._comparator(current, child)) {
            [this.heap[ci], this.heap[i]] = [this.heap[i], this.heap[ci]];
            i = ci
            ci = 2 * i + 1
            ci2 = 2 * i + 2
            if (this.heap[ci] && this.heap[ci2] && this._comparator(this.heap[ci], this.heap[ci2])) ci = ci2
            current = this.heap[i]
            child = this.heap[ci]
        }
    }

    remove() {
        const root = this.heap[0]
        const last = this.heap.pop()
        if (this.heap.length > 0) {
            this.heap[0] = last
            this._bubbleDown()
        }
        return root?.value
    }
}

class PriorityNode {
    constructor(value, heuristic) {
        this.value = value
        this.priority = heuristic(value)
    }

    valueOf() {
        return this.priority
    }
}