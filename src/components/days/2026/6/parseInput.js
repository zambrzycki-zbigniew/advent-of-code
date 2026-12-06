export function parseInput(input) {
    const rows = input.split(`\n`)
    // const debug = rows.length === 7
    const connections = {}
    for (let row of rows) {
        let [from, to] = row.split('-')
        to = to.split(',')
        if (!connections[from]) connections[from] = new Set()
        for (let t of to) connections[from].add(t)
        // if (debug) console.log(connections, from, to)
        for (let t of to) {
            if (!connections[t]) connections[t] = new Set()
            connections[t].add(from)
        }
        // if (debug) console.log(connections, from, to)
    }
    for (let [from, to] of Object.entries(connections)) connections[from] = Array.from(to)
    return [connections];
}
