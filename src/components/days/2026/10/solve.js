export function solvePart1(graphs) {
    let result = 1
    for (let subgraphs of graphs) {
        let sum = 0
        for (let { start, end } of subgraphs) {
            const found = bfs(start, end)
            sum += found.history.length
        }
        result *= sum
    }
    return result
}

export function solvePart2(graphs) {
    console.log(graphs)
    const debug = graphs.length === 3
    let result = 1
    // if (debug)
    for (let subgraphs of graphs) {
        const history = bfsTogether(subgraphs)
        // console.log(history)
        result *= history.length
    }
    return result
}


function bfsTogether(subgraphs) {
    const end = subgraphs.map(graph => graph.end)
    const start = subgraphs.map(graph => graph.start)
    console.log(start, end)
    const queue = new PriorityQueue(astarHeuristic)
    const bestCost = new Map()
    bestCost.set(start.map(n => n.id).join(','), 0)
    queue.add({ state: start, history: [] })
    while (queue.size > 0) {
        const { state, history } = queue.remove()
        if (history.length !== bestCost.get(state.map(n => n.id).join(','))) continue
        if (state.every((node) => end.includes(node))) return history
        for (let direction of directions) {
            const next = state.map(node => node[direction])
            const nextKey = next.map(n => n.id).join(',')
            const nextCost = history.length + 1
            if (nextCost < (bestCost.get(nextKey) ?? Infinity)) {
                bestCost.set(nextKey, nextCost)
                queue.add({ state: next, history: [...history, direction] })
            }
        }
    }
}

function astarHeuristic(entry) {
    return entry.history.length + Math.max(...entry.state.map(node => {
        if (node.distance === undefined) node.distance = bfs(node, node.graph.end).history.length
        return node.distance
    }))
}

function bfs(start, end) {
    const queue = new Queue()
    const explored = new Set()
    explored.add(start)
    queue.add(start)
    start.history = []
    while (queue.size > 0) {
        const node = queue.remove()
        if (node === end) {
            const length = node.history.length
            for (const [i, step] of node.history.entries()) {
                step.distance = length - i
            }
            end.distance = 0
            return node
        }
        for (let neighbour of node.neighbours) {
            if (!explored.has(neighbour)) {
                explored.add(neighbour)
                neighbour.history = [...node.history, node]
                queue.add(neighbour)
            }
        }
    }
}

const directions = ['L', 'R', 'U', 'D']



class Queue {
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

class PriorityQueue {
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