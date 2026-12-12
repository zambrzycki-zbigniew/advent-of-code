export function solvePart1(instructions, _) {
    let acc = 2026
    for(let instruction of instructions) acc = instruction(acc)
    return acc;
}

export function solvePart2(_, instructions) {
    let ranges = [[2026, 2026]]
    for (let i = instructions.length - 1; i >= 0; i--) {
        const { operation: [operator, ov], condition } = instructions[i].instruction
        const [comparison, c] = condition ?? []
        const isAddition = operator === '+'
        const candidates = []
        for (const [lo, hi] of ranges) {
            let from = isAddition ? lo - ov : ov - hi
            let to = isAddition ? hi - ov : ov - lo
            if (comparison === '<') {
                to = Math.min(to, c - 1)
                if (hi >= c) candidates.push([Math.max(lo, c), hi])
            } else if (comparison === '>') {
                from = Math.max(from, c + 1)
                if (lo <= c) candidates.push([lo, Math.min(hi, c)])
            }
            if (from <= to) candidates.push([from, to])
        }
        candidates.sort((a, b) => a[0] - b[0])
        ranges = []
        for (const [lo, hi] of candidates) {
            const last = ranges.at(-1)
            if (last && lo <= last[1] + 1) last[1] = Math.max(last[1], hi)
            else ranges.push([lo, hi])
        }
    }
    return ranges.reduce((count, [lo, hi]) => count + (hi - lo + 1), 0)
}
