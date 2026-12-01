export function solvePart1(input) {
    const dict = input.reduce((a, b) => {
        a[b] !== undefined ? a[b] += 1 : a[b] = 0;
        return a;
    }, {})
    const sorted = Object.entries(dict).sort(([k1, v1], [k2, v2]) => 
        v2 - v1
    )
    return sorted[0][0]*sorted[1][0]*sorted[2][0];
}

export function solvePart2(input) {
    const dict = input.reduce((a, b) => {
        a[b] !== undefined ? a[b] += 1 : a[b] = 0;
        return a;
    }, {})
    const sorted = Object.entries(dict).sort(([k1, v1], [k2, v2]) => 
        v2 - v1
    )
    return sorted[sorted.length-1][0]*sorted[sorted.length-2][0]*sorted[sorted.length-3][0];
}
