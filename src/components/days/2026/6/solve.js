export function solvePart1(connections) {
    const corners = Object.entries(connections).filter(v => v[1].length === 2)
    const cornerIds = corners.map(c => c[0])
    const sideLength = Object.values(connections).filter(v => v.length === 3).length / 4 + 2
    const stepsToMiddleFromCorner = Math.ceil((sideLength - 2) / 2)
    // console.log(stepsToMiddleFromCorner)
    let current = cornerIds[0]
    let next = connections[current][0]
    const oneSide = [current, next]
    while (!cornerIds.includes(next)) {
        current = next
        next = connections[next].filter(connection => !oneSide.includes(connection) && connections[connection].length < 4)[0]
        oneSide.push(next)
    }
    current = oneSide[stepsToMiddleFromCorner]
    let left = oneSide[stepsToMiddleFromCorner - 1]
    let right = oneSide[stepsToMiddleFromCorner + 1]
    next = connections[current].filter(connection => ![left, right].includes(connection))[0]
    const middleLine = [current, next]
    let steps = 0
    try {

        while (connections[next].length > 3 && steps < oneSide.length) {
            let leftSet = new Set(connections[left])
            let rightSet = new Set(connections[right])
            let nextSet = new Set(connections[next])
            left = Array.from(leftSet.intersection(nextSet)).filter(c => c !== current)[0]
            right = Array.from(rightSet.intersection(nextSet)).filter(c => c !== current)[0]
            current = next
            next = connections[current].filter(connection => ![left, right, ...middleLine].includes(connection))[0]
            middleLine.push(next)
            steps++
            // console.log(middleLine)
        }
    } catch (err) {
        // console.log(current, next, connections[current], connections[next], left, right)
        throw err
    }
    // console.log(oneSide)
    // console.log(middleLine)
    return Number(middleLine[stepsToMiddleFromCorner]);
}

export function solvePart2(connections) {
    const debug = Object.keys(connections).length < 20
    const corners = Object.entries(connections).filter(v => v[1].length === 2)
    const cornerIds = corners.map(c => c[0])
    const coords = {}
    const map = []
    let current = cornerIds[0]
    let next = connections[current][0]
    const oneSide = [current, next]
    while (!cornerIds.includes(next)) {
        current = next
        next = connections[next].filter(connection => !oneSide.includes(connection) && connections[connection].length < 4)[0]
        if (["1", "2", "3", "2026"].includes(next)) coords[next] = [0, oneSide.length] //[y, x]
        oneSide.push(next)
    }
    map.push(oneSide)
    current = connections[cornerIds[0]][1]
    while (current !== undefined) {

        let rowAbove = map[map.length - 1]
        // console.log(map)
        let exclude = new Set(map[map.length - 1])
        let index = 1
        let above = rowAbove[index]
        let currentSet = new Set(connections[current])
        let aboveSet = new Set(connections[above])
        next = Array.from(currentSet.intersection(aboveSet).difference(exclude))[0]
        let row = [current, next]
        try {
            while (next !== undefined) {
                index++
                current = next
                above = rowAbove[index]
                currentSet = new Set(connections[current])
                aboveSet = new Set(connections[above])
                next = Array.from(currentSet.intersection(aboveSet).difference(exclude))[0]
                if (["1", "2", "3", "2026"].includes(next)) coords[next] = [map.length - 1, row.length] //[y, x]
                if (next !== undefined) row.push(next)
            }
        } catch (err) {
            // console.log(next, current, index, above)
            throw err
        }
        map.push(row)
        current = Array.from(new Set(connections[row[0]]).difference(new Set(row)).difference(new Set(map[map.length - 2])))[0]
    }
    // console.log(map)
    // console.log(coords)
    const correctCoords = {
        "1": [47, 30],
        "2": [29, 59],
        "3": [56, 35]
    }
    const orientations = [
        map,
        rotate(map), //90 deg
        rotate(rotate(map)), //180 deg
        rotate(rotate(rotate(map))), //270 deg
        flip(map), //mirror left to right
        flip(rotate(rotate(map))), //mirror top to bottom, 180 deg + flip left to right
        flip(rotate(map)), //transpose, flip over diagonal
        flip(rotate(rotate(rotate(map)))), //flip over anti-diagonal
    ]
    const orientatedCoords = orientations.map(orientation => {
        const oCoords = {}
        for (let y in orientation) for (let x in orientation[y]) {
            if (["1", "2", "3", "2026"].includes(orientation[y][x])) oCoords[orientation[y][x]] = [x, y]
        }
        return oCoords
    })
    if (!debug) {
        const foundCoords = orientatedCoords.map(coord => moveCoords(coord, correctCoords)).filter(orientatedCoord => checkIfTheCoordsAreCorrect(orientatedCoord, correctCoords))
        console.log(foundCoords)
        return foundCoords[0]["2026"].join(',');
    }
    return null;
}

function checkIfTheCoordsAreCorrect(coords, correctCoords) {
    // const newCoords = moveCoords(coords, correctCoords)
    return coords["2"].join(',') === correctCoords["2"].join(",") && coords["3"].join(',') === correctCoords["3"].join(",")
}

function moveCoords(coords, correctCoords) {
    return {
        "1": [correctCoords["1"][0], correctCoords["1"][1]],
        "2": [coords["2"][0] - coords["1"][0] + correctCoords["1"][0], coords["2"][1] - coords["1"][1] + correctCoords["1"][1]],
        "3": [coords["3"][0] - coords["1"][0] + correctCoords["1"][0], coords["3"][1] - coords["1"][1] + correctCoords["1"][1]],
        "2026": [coords["2026"][0] - coords["1"][0] + correctCoords["1"][0], coords["2026"][1] - coords["1"][1] + correctCoords["1"][1]]
    }
}

function rotate(map) {
    return map[0].map((_, index) => map.map(row => row[index]).reverse())
}

function flip(map) {
    return map.map(row => row.reverse())
}