import { Queue } from "@/utils/graph"

export function parseInput(input) {
    const ids = new Set()
    const schematics = input.split(`\n\n\n`).map(room => {
        let [key, s] = room.split(':\n\n')
        key = key.slice(-2, -1)
        let [recursive, mundane] = s.split('\n\n').map(type => type.split('\n').map(row => row.split('')))
        // console.log(key)
        const description = describeMundane(mundane, ids)
        return [key, recursive, mundane, description]
    })
    const rooms = schematics.reduce((acc, room) => {
        const [key, recursive, mundane, description] = room
        acc[key] = { recursive, mundane, description }
        return acc
    }, {})
    return [schematics, rooms];
}


function describeMundane(mundane, ids) {
    const description = {
        top: { bottom: null, left: null, right: null },
        bottom: { top: null, left: null, right: null },
        left: { top: null, bottom: null, right: null },
        right: { top: null, bottom: null, left: null }
    }
    const graph = buildGraph(mundane, ids)
    for(let [start, ends] of Object.entries(description)) {
        for(let end of Object.keys(ends)) {
            description[start][end] = bfs(graph[start], graph[end])
            if(description[start][end]) description[start][end] = description[start][end].history.length
        }
    }
    // console.log(description)
    return description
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
    return null
}

function buildGraph(room, ids) {
    const graph = { top: null, bottom: null, left: null, right: null }
    const map = [...Array(room.length)].map(row => Array(room[0].length).fill(null))
    for (let y in room) {
        for (let x in room[y]) {
            if (room[y][x] === '.') {
                x = Number(x)
                y = Number(y)
                const neighbours = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]
                const node = { neighbours: new Set(), id: getUniqueId(ids), graph }
                map[y][x] = node
                for (let [nx, ny] of neighbours) {
                    if (map[ny] && map[ny][nx]) {
                        map[ny][nx].neighbours.add(node)
                        node.neighbours.add(map[ny][nx])
                    }
                }
                if (y === 0) graph.top = node
                else if (y === room.length - 1) graph.bottom = node
                else if (x === 0) graph.left = node
                else if (x === room[0].length - 1) graph.right = node
            }
        }
    }
    return graph
}


function getUniqueId(ids) {
    let id = Math.floor(Math.random() * 1000000000)
    while (ids.has(id)) id = Math.floor(Math.random() * 1000000000)
    ids.add(id)
    return id
}