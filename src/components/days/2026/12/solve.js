import { PriorityQueue } from "@/utils/graph";

export function solvePart1(schematics, rooms) {
    return solveExpandedWorkshop(schematics, rooms, 8)
}

export function solvePart2(schematics, r) {
    // console.log(schematics, r);
    return null;
}

function expandRecursive(rooms, room, depth = 0, maxDepth = 2) {
    const expanded = [...Array(room.length)].map(row => Array(room[0].length).fill(null))
    if (depth < maxDepth) {
        depth++
        for (let y in room) {
            for (let x in room[y]) {
                expanded[y][x] = expandRecursive(rooms, [...rooms[room[y][x]].recursive.map(r => [...r])], depth)
            }
        }
    } else return room
    return expanded
}

function solveExpandedWorkshop(schematics, rooms, expansions) {
    const offsets = new Map(schematics.map(([key]) => [key, getMundaneDoorwayOffsets(rooms[key].mundane)]))
    if (expansions === 0) {
        const graph = buildDijkstraGraphForRoom(rooms.T, rooms, offsets)
        return dijkstra(graph.left.values(), graph.right.values())
    }
    let blocks = new Map(schematics.map(([key]) => [
        key,
        describeBlock(buildDijkstraGraphForRoom(rooms[key], rooms, offsets)),
    ]))
    let blockSize = rooms.T.mundane.length * rooms.T.recursive.length
    for (let level = 1; level < expansions; level++) {
        const nextBlocks = new Map()
        for (const [key] of schematics) {
            const graph = buildDijkstraGraphForBlocks(rooms[key].recursive, blocks, blockSize)
            nextBlocks.set(key, describeBlock(graph))
        }
        blocks = nextBlocks
        blockSize *= rooms.T.recursive.length
    }
    const graph = buildDijkstraGraphForBlocks(rooms.T.recursive, blocks, blockSize)
    return dijkstra(graph.left.values(), graph.right.values())
}

function getMundaneDoorwayOffsets(mundane) {
    return {
        top: mundane[0].indexOf('.'),
        bottom: mundane.at(-1).indexOf('.'),
        left: mundane.findIndex(row => row[0] === '.'),
        right: mundane.findIndex(row => row.at(-1) === '.'),
    }
}

function dijkstraFrom(start) {
    const visited = new Map([[start, 0]])
    const q = new PriorityQueue(
        ([from, , , distance]) => visited.get(from) + distance
    )
    for (const edge of start.edges) {
        q.add([start, ...edge])
    }
    while (q.size > 0) {
        const [from, doorway, , distance] = q.remove()
        if (visited.has(doorway)) continue
        visited.set(doorway, visited.get(from) + distance)
        for (const edge of doorway.edges) {
            q.add([doorway, ...edge])
        }
    }
    return visited
}

function describeBlock(graph) {
    const outerDoorways = Object.values(graph).flatMap(side => [...side.values()])
    const boundaryEdges = new Map()
    for (const start of outerDoorways) {
        const distances = dijkstraFrom(start)
        const edges = []
        for (const end of outerDoorways) {
            if (end !== start && distances.has(end)) {
                edges.push([end, end.id, distances.get(end)])
            }
        }
        boundaryEdges.set(start, edges)
    }
    for (const side of Object.values(graph)) {
        for (const [offset, doorway] of side) {
            doorway.edges = boundaryEdges.get(doorway)
            if (doorway.edges.length === 0) side.delete(offset)
        }
    }
    return graph
}

function buildDijkstraGraphForBlocks(recursive, blocks, blockSize) {
    const map = recursive.map((row, y) => row.map((key, x) => {
        const block = blocks.get(key)
        const copies = new Map()
        const sides = {}
        for (const [side, doorways] of Object.entries(block)) {
            const blockOffset = side === 'top' || side === 'bottom' ? x : y
            const placedDoorways = new Map()
            for (const [offset, doorway] of doorways) {
                const copy = { id: `${x}:${y}:${doorway.id}`, edges: [] }
                copies.set(doorway, copy)
                placedDoorways.set(blockOffset * blockSize + offset, copy)
            }
            sides[side] = placedDoorways
        }
        for (const [doorway, copy] of copies) {
            copy.edges = doorway.edges.map(([end, , distance]) => {
                const neighbor = copies.get(end)
                return [neighbor, neighbor.id, distance]
            })
        }
        return sides
    }))
    for (const [y, row] of map.entries()) {
        for (const [x, block] of row.entries()) {
            const right = row[x + 1]
            const below = map[y + 1]?.[x]
            if (right) connectFacingDoorways(block.right, right.left)
            if (below) connectFacingDoorways(block.bottom, below.top)
        }
    }
    return {
        top: new Map(map[0].flatMap(block => [...block.top])),
        bottom: new Map(map.at(-1).flatMap(block => [...block.bottom])),
        left: new Map(map.flatMap(row => [...row[0].left])),
        right: new Map(map.flatMap(row => [...row.at(-1).right])),
    }
}

function connectFacingDoorways(first, second) {
    for (const [offset, doorway] of first) {
        const neighbor = second.get(offset)
        if (!neighbor) continue
        doorway.edges.push([neighbor, neighbor.id, 1])
        neighbor.edges.push([doorway, doorway.id, 1])
    }
}

function dijkstra(starts, ends) {
    const q = new PriorityQueue(([from, , , distance]) => visited.get(from) + distance)
    const visited = new Map()
    const exits = new Set(ends)
    for (const start of starts) {
        visited.set(start, 0)
        for (const edge of start.edges) q.add([start, ...edge])
    }
    while (q.size > 0) {
        const [from, doorway, , distance] = q.remove()
        if (visited.has(doorway)) continue
        const distanceFromStart = visited.get(from) + distance
        visited.set(doorway, distanceFromStart)
        if (exits.has(doorway)) return distanceFromStart
        for (const edge of doorway.edges) q.add([doorway, ...edge])
    }
    return Infinity
}

function buildDijkstraGraphForRoom(room, rooms, offsets) {
    const directions = ['top', 'bottom', 'left', 'right']
    const opposite = {
        top: 'bottom',
        bottom: 'top',
        left: 'right',
        right: 'left',
    }
    const position = {
        top: [0, -1],
        bottom: [0, 1],
        left: [-1, 0],
        right: [1, 0],
    }
    const { recursive } = room
    const graph = { top: new Map(), bottom: new Map(), left: new Map(), right: new Map() }
    const map = recursive.map(row => row.map(() => null))
    for (const [y, row] of recursive.entries()) {
        for (const [x, key] of row.entries()) {
            const r = rooms[key]
            const doorways = directions.map(direction => {
                const doorway = { id: `${x}:${y}:${direction}`, edgeIds: [], edges: [] }
                doorway.edgeIds = Object.entries(r.description[direction])
                    .filter(([, distance]) => Number.isFinite(distance))
                    .map(([end, distance]) => [`${x}:${y}:${end}`, distance])

                const [dx, dy] = position[direction]
                const neighbor = recursive[y + dy]?.[x + dx]
                const offset = offsets.get(key)[direction]
                if (neighbor === undefined) {
                    const index = dx === 0 ? x : y
                    graph[direction].set(index * r.mundane.length + offset, doorway)
                } else if (offset === offsets.get(neighbor)[opposite[direction]]) {
                    doorway.edgeIds.push([`${x + dx}:${y + dy}:${opposite[direction]}`, 1])
                }
                return [direction, doorway]
            })
            map[y][x] = Object.fromEntries(doorways)
        }
    }
    for (const row of map) {
        for (const doorways of row) {
            for (const doorway of Object.values(doorways)) {
                doorway.edges = doorway.edgeIds.map(([id, distance]) => {
                    const [x, y, direction] = id.split(':')
                    return [map[y][x][direction], id, distance]
                })
            }
        }
    }
    return graph
}
