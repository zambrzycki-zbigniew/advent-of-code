export function parseInput(input) {    
    const rows = input.split(`\n`)
    const [seed, start, length] = rows.map(row => row.split(': ')[1])
    return [seed, Number(start), Number(length)];
}
