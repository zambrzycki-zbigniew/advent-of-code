export function solvePart1(map) {
    const xMax = map[0].length - 1
    const yMax = map.length - 1
    let count = 0;
    let debug = map.length < 10
    for (let y = 0; y <= yMax; y++) {
        for (let x = 0; x <= xMax; x++) {
            if (map[y][x] === '#') count += countSquares(x, y, map, xMax, yMax, debug)
        }
    }
    // console.log(count)
    return count;
}

export function solvePart2(map) {
    const xMax = map[0].length - 1
    const yMax = map.length - 1
    const shiftsFor = calculateShiftMap2(map)
    let count = 0;
    let debug = map.length < 10
    for (let y = 0; y < yMax; y++) {
        for (let x = 0; x < xMax; x++) {
            if (map[y][x] === '#') count += countRotatedSquares(x, y, map, xMax, yMax, shiftsFor, debug)
        }
    }
    console.log(count)
    return count;
}

function countSquares(xInit, yInit, map, xMax, yMax, debug) {
    let y = yInit + 1
    let count = 0
    for (let x = xInit + 1; x <= xMax; x++) {
        if (y > yMax) break;
        if (x <= xMax && y <= yMax && map[y][x] === '#' && map[yInit][x] === '#' && map[y][xInit] === '#') {
            count++
            if (debug) {
                // printSquare(xInit, x, yInit, y, xMax, yMax, map)
            }
        }
        y++;
    }
    return count
}

function countRotatedSquares(xInit, yInit, map, xMax, yMax, shiftsFor, debug) {
    let count = 0
    const foundSquares = []
    let a = 1
    let testableSquares = [[[xInit, yInit], [xInit + a, yInit], [xInit + a, yInit + a], [xInit, yInit + a]]]
    while (testableSquares.length > 0) {
        for (let [[x1, y1], [x2, y2], [x3, y3], [x4, y4]] of testableSquares) {
            if (map[y1][x1] === '#' && map[y2][x2] === '#' && map[y3][x3] === '#' && map[y4][x4] === '#') {
                foundSquares.push([[x1, y1], [x2, y2], [x3, y3], [x4, y4]])
                if (debug) {
                    printRotatedSquare(x1, x2, x3, x4, y1, y2, y3, y4, xMax, yMax, map)
                }
            }
        }
        a++
        testableSquares.length = 0
        testableSquares.push(...findTestableSquares(xInit, yInit, a, map, shiftsFor, debug))
    }
    return foundSquares.length
}

function findTestableSquares(xInit, yInit, a, map, shiftsFor, debug) {
    const shifts = shiftsFor[a] ? shiftsFor[a] : []
    const testableSquares = []
    // console.log(shifts)
    for (let [[dx1, dy1], [dx2, dy2], [dx3, dy3], [dx4, dy4]] of shifts) {
        const p1 = [xInit+dx1, yInit+dy1]
        const p2 = [p1[0]+dx2, p1[1]+dy2]
        const p3 = [p2[0]+dx3, p2[1]+dy3]
        const p4 = [p3[0]+dx4, p3[1]+dy4]
        const square = [p1, p2, p3, p4]
        if (square.every(point => checkIfPointIsInMap(point, map))) testableSquares.push(square)
    }
    return testableSquares
}

function checkIfPointIsInMap(point, map) {
    const [x, y] = point
    return map[y] !== undefined && map[y][x] !== undefined
}

function calculateShiftMap(map) {
    const shiftsFor = {}
    for (let a = 1; a <= map.length + map[0].length; a++) {
        const shifts = [[[0, 0], [a, 0], [a, a], [0, a]]]
        let distance = a
        while (distance > 1) {
            distance--
            shifts.push([[0, 0], [distance, a - distance], [distance, a], [-(a - distance), distance]])
        }
        shiftsFor[a] = shifts
    }
    return shiftsFor
}

function calculateShiftMap2(map) {
    const shiftsFor = {}
    for (let a = 1; a <= map.length + map[0].length; a++) {
        const shifts = [[[0, 0], [a, 0], [0, a], [-a, 0]]]
        let distance = a
        while (distance > 1) {
            distance--
            shifts.push([[0, 0], [distance, a - distance], [-(a - distance), distance], [-distance, -(a - distance)]])
        }
        shiftsFor[a] = shifts
    }
    return shiftsFor
}

function printSquare(x1, x2, y1, y2, xMax, yMax, map) {
    let text = ""
    for (let y = 0; y <= yMax; y++) {
        for (let x = 0; x <= xMax; x++) {
            if ((x === x1 || x === x2) && (y === y1 || y === y2)) text += `\x1b[31m${map[y][x]}\x1b[0m`
            else text += map[y][x]
        }
        text += `\n`
    }
    console.log(text)
}


function printRotatedSquare(x1, x2, x3, x4, y1, y2, y3, y4, xMax, yMax, map) {
    let text = ""
    for (let y = 0; y <= yMax; y++) {
        for (let x = 0; x <= xMax; x++) {
            if ((x === x1 && y === y1) || (x === x2 && y === y2) || (x === x3 && y === y3) || (x === x4 && y === y4)) text += `\x1b[31m${map[y][x]}\x1b[0m`
            else text += map[y][x]
        }
        text += `\n`
    }
    console.log(text)
}