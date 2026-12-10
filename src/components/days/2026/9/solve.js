export function solvePart1(...mainboard) {
    const debug = mainboard.length === 10
    const potentials = mainboard.map(row => row.map(cell => cell === '.' ? new Set(possibleTraces) : new Set([cell])))
    resolveUncertainty(mainboard, potentials)
    let cost = 0
    for (let y in mainboard) {
        for (let x in mainboard[y]) {
            x = Number(x)
            y = Number(y)
            const tile = mainboard[y][x]
            if (possibleTraces.includes(tile)) {
                const base = timeToPrint[tile]
                const positionFactor = 1 + y + x * 1000
                cost += base * positionFactor
            }
        }
    }
    // console.log(mainboard.map(row => row.join('')).join('\n'))
    return cost;
}

export function solvePart2(...mainboard) {
    const debug = mainboard.length === 10
    const potentials = mainboard.map(row => row.map(cell => cell === '.' ? new Set(possibleTraces) : new Set([cell])))
    const visitable = mainboard.reduce((total, row) => total + row.filter(cell => cell !== '#').length, 0)
    resolveUncertainty(mainboard, potentials)
    let remainingUnresolved = mainboard.map((row, y) => row.map((cell, x) => cell === '.' ? [x, y] : null)).flat().filter(v => !!v)
    let result = null
    // if (debug)
        for (let [x, y] of remainingUnresolved) {
            for (let tile of Array.from(potentials[y][x])) {
                result = tryCollapse(x, y, tile, mainboard, potentials, visitable)
                if (result) break;
            }
            if (result) break;
        }
    if (!result) throw "found nothing :("
    let cost = 0
    for (let y in result) {
        for (let x in result[y]) {
            x = Number(x)
            y = Number(y)
            const tile = result[y][x]
            if (possibleTraces.includes(tile)) {
                const base = timeToPrint[tile]
                const positionFactor = 1 + y + x * 1000
                cost += base * positionFactor
            }
        }
    }
    // if (debug) console.log(result)
    console.log(result.map(row => row.join('')).join('\n'))
    return cost;
}

function tryCollapse(x, y, tile, mainboard, potentials, visitable, checked = null, path = '') {
    if (!checked) checked = new Set()
    let result = null
    potentials = potentials.map(row => row.map(cell => new Set(cell)))
    mainboard = mainboard.map(row => row.map(cell => cell))
    potentials[y][x] = new Set([tile])
    path += `[${y}:${x}:${tile}]`
    checked.add(path)
    const resolved = resolveUncertainty(mainboard, potentials)
    if (resolved) {
        for(let [x, y] of resolved) {
            const condition = isSingleLoop(mainboard, visitable, x, y)
            if(condition === 'unresolved') continue
            else if(!condition) return null
            return mainboard
        }
        let remainingUnresolved = mainboard.map((row, y1) => row.map((cell, x1) => cell === '.' ? [x1, y1] : null)).flat().filter(v => !!v)
        // console.log(remainingUnresolved.length)
        if (remainingUnresolved.length === 0) {
            if (isSingleLoop(mainboard, visitable)) return mainboard
            return null
        }
        let [x1, y1] = remainingUnresolved[0]
        // for (let [x1, y1] of remainingUnresolved) {
        for (let tile1 of Array.from(potentials[y1][x1])) {
            if (!checked.has(`${path}[${y1}:${x1}:${tile1}]`)) {
                result = tryCollapse(x1, y1, tile1, mainboard, potentials, visitable, checked, path)
                if (result) {
                    return result
                }
            }
        }
        // }
    }
    return result
}

function isSingleLoop(mainboard, visitable, sx = 0, sy = 0) {
    let start = mainboard[sy][sx]
    let visited = 1
    let current = start
    let [dx, dy] = Object.values(traverseMatrix[start])[0]
    let [x, y] = [sx+dx, sy+dy]
    let next = mainboard[y][x]
    while (x !== sx || y !== sy) {
        visited++
        current = next;
        if(current === '.') return 'unresolved';
        [dx, dy] = traverseMatrix[current][`${-dx}, ${-dy}`];
        x += dx
        y += dy
        next = mainboard[y][x]
    }
    // console.log(visited, visitable)
    return visited === visitable
}

// const traverseMatrix = {
//     "|": [[0, 1], [0, -1]],
//     "-": [[1, 0], [-1, 0]],
//     "F": [[1, 0], [0, 1]],
//     "7": [[-1, 0], [0, 1]],
//     "L": [[1, 0], [0, -1]],
//     "J": [[-1, 0], [0, -1]]
// }

const traverseMatrix = {
    "|": { "0, -1": [0, 1], "0, 1": [0, -1] },
    "-": { "-1, 0": [1, 0], "1, 0": [-1, 0] },
    "F": { "0, 1": [1, 0], "1, 0": [0, 1] },
    "7": { "0, 1": [-1, 0], "-1, 0": [0, 1] },
    "L": { "0, -1": [1, 0], "1, 0": [0, -1] },
    "J": { "0, -1": [-1, 0], "-1, 0": [0, -1] }
}

function resolveUncertainty(mainboard, potentials) {
    const resolved = []
    let changes = 1
    while (changes > 0) {
        changes = 0
        for (let y in mainboard) {
            for (let x in mainboard[y]) {
                x = Number(x)
                y = Number(y)
                const tile = mainboard[y][x]
                if (tile === '.') {
                    const pots = Array.from(potentials[y][x])
                    for (let potential of pots) {
                        if (!methods[potential](potentials, x, y)) {
                            potentials[y][x].delete(potential)
                            changes++
                        }
                        if (potentials[y][x].size === 1) {
                            mainboard[y][x] = potentials[y][x].values().next().value
                            resolved.push([x, y])
                        }
                        else if (potentials[y][x].size === 0) {
                            return false
                            // console.log(`empty potential on ${x}:${y}`)
                            // if (y > 0) console.log("above", potentials[y - 1][x])
                            // if (y < potentials.length - 1) console.log("below", potentials[y + 1][x])
                            // if (x > 0) console.log("left", potentials[y][x - 1])
                            // if (x < potentials[y].length - 1) console.log("right", potentials[y][x + 1])
                        }
                    }
                }
            }
        }
    }
    return resolved
}

const possibleTraces = ["|", "-", "F", "7", "L", "J"]
const timeToPrint = {
    "|": 2,
    "-": 3,
    "F": 5,
    "7": 7,
    "L": 11,
    "J": 13,
}

const possiblyConnectedAbove = ["|", "F", "7"]
const possiblyNotConnectedAbove = ["-", "L", "J", "#"]
const possiblyConnectedBelow = ["|", "L", "J"]
const possiblyNotConnectedBelow = ["-", "F", "7", "#"]
const possiblyConnectedLeft = ["-", "F", "L"]
const possiblyNotConnectedLeft = ["|", "7", "J", "#"]
const possiblyConnectedRight = ["-", "7", "J"]
const possiblyNotConnectedRight = ["|", "F", "L", "#"]

const methods = {
    "|": (potentials, x, y) => {
        return y > 0 && y < potentials.length - 1
            && possiblyConnectedAbove.some(allowed => potentials[y - 1][x].has(allowed))
            && possiblyConnectedBelow.some(allowed => potentials[y + 1][x].has(allowed))
            && (x === 0 || possiblyNotConnectedLeft.some(allowed => potentials[y][x - 1].has(allowed)))
            && (x === potentials[y].length - 1 || possiblyNotConnectedRight.some(allowed => potentials[y][x + 1].has(allowed)))
    },
    "-": (potentials, x, y) => {
        return x > 0 && x < potentials[y].length - 1
            && (y === 0 || possiblyNotConnectedAbove.some(allowed => potentials[y - 1][x].has(allowed)))
            && (y === potentials.length - 1 || possiblyNotConnectedBelow.some(allowed => potentials[y + 1][x].has(allowed)))
            && possiblyConnectedLeft.some(allowed => potentials[y][x - 1].has(allowed))
            && possiblyConnectedRight.some(allowed => potentials[y][x + 1].has(allowed))
    },
    "F": (potentials, x, y) => {
        return y < potentials.length - 1 && x < potentials[y].length - 1
            && (y === 0 || possiblyNotConnectedAbove.some(allowed => potentials[y - 1][x].has(allowed)))
            && possiblyConnectedBelow.some(allowed => potentials[y + 1][x].has(allowed))
            && (x === 0 || possiblyNotConnectedLeft.some(allowed => potentials[y][x - 1].has(allowed)))
            && possiblyConnectedRight.some(allowed => potentials[y][x + 1].has(allowed))
    },
    "7": (potentials, x, y) => {
        return x > 0 && y < potentials.length - 1
            && (y === 0 || possiblyNotConnectedAbove.some(allowed => potentials[y - 1][x].has(allowed)))
            && possiblyConnectedBelow.some(allowed => potentials[y + 1][x].has(allowed))
            && possiblyConnectedLeft.some(allowed => potentials[y][x - 1].has(allowed))
            && (x === potentials[y].length - 1 || possiblyNotConnectedRight.some(allowed => potentials[y][x + 1].has(allowed)))
    },
    "L": (potentials, x, y) => {
        return x < potentials[y].length - 1 && y > 0
            && possiblyConnectedAbove.some(allowed => potentials[y - 1][x].has(allowed))
            && (y === potentials.length - 1 || possiblyNotConnectedBelow.some(allowed => potentials[y + 1][x].has(allowed)))
            && (x === 0 || possiblyNotConnectedLeft.some(allowed => potentials[y][x - 1].has(allowed)))
            && possiblyConnectedRight.some(allowed => potentials[y][x + 1].has(allowed))
    },
    "J": (potentials, x, y) => {
        return x > 0 && y > 0
            && possiblyConnectedAbove.some(allowed => potentials[y - 1][x].has(allowed))
            && (y === potentials.length - 1 || possiblyNotConnectedBelow.some(allowed => potentials[y + 1][x].has(allowed)))
            && possiblyConnectedLeft.some(allowed => potentials[y][x - 1].has(allowed))
            && (x === potentials[y].length - 1 || possiblyNotConnectedRight.some(allowed => potentials[y][x + 1].has(allowed)))
    },
}