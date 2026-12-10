export function parseInput(input) {    
    const rows = input.split('\n')
    const mainboard = rows.map(row => row.split(''))
    return mainboard;
}
