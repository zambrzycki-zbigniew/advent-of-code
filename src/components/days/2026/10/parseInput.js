export function parseInput(input) {
    const mazes = input.split('\n\n')
    const submazes = []
    const graphs = []
    const ids = new Set()
    for (let maze of mazes) {
        submazes.push(getSubmazes(maze))
    }
    for (let submazeGroup of submazes) {
        const graphsGroup = []
        graphs.push(graphsGroup)
        for (let submaze of submazeGroup) {
            graphsGroup.push(buildGraph(submaze, ids))
        }
    }
    return [graphs];
}

function findSubmazeCorners(map, width, height) {
    const corners = [0, width - 1]
    for (let x = 1; x < width - 1; x++) {
        for (let y = 1; y < height - 1; y++) {
            if (map[y][x] !== '#') break;
            else if (y === height - 2) corners.push(x)
        }
    }
    corners.sort((a, b) => a - b)
    return corners
}

function getSubmazes(maze) {
    const rows = maze.split(`\n`)
    const map = rows.map(row => row.split(''))
    const width = rows[0].length
    const height = rows.length
    const corners = findSubmazeCorners(map, width, height)
    const submazes = []
    for (let c = 0; c < corners.length - 1; c++) {
        let c1 = corners[c]
        let c2 = corners[c + 1]
        const submaze = []
        if (!isNaN(c1) && !isNaN(c2))
            for (let row of rows)
                submaze.push(row.slice(c1, c2 + 1).split(''))
        submazes.push(submaze)
    }
    return submazes
}

function buildGraph(maze, ids) {
    const graph = { start: null, end: null }
    const map = [...Array(maze.length)].map(row => Array(maze[0].length).fill(null))
    // console.log(map)
    for (let y in maze) {
        for (let x in maze[y]) {
            if (maze[y][x] !== '#') {
                x = Number(x)
                y = Number(y)
                const neighbours = [[[x - 1, y], 'L'], [[x + 1, y], 'R'], [[x, y - 1], 'U'], [[x, y + 1], 'D']]
                const node = { neighbours: new Set(), id: getUniqueId(ids), graph }
                neighbours.forEach(([[dx, dy], d]) => node[d] = node)
                map[y][x] = node
                for (let [[nx, ny], d] of neighbours) {
                    // console.log(nx, ny, maze[y][x], x, y)
                    if (map[ny][nx]) {
                        map[ny][nx].neighbours.add(node)
                        map[ny][nx][opposite[d]] = node
                        node[d] = map[ny][nx]
                        node.neighbours.add(map[ny][nx])
                    }
                }
                if (maze[y][x] === '@') graph.start = node
                else if (maze[y][x] === 'S') graph.end = node

            }
        }
    }
    return graph
}

const opposite = {
    'L': 'R',
    'R': 'L',
    'U': 'D',
    'D': 'U'
}

function getUniqueId(ids) {
    let id = Math.floor(Math.random() * 1000000)
    while (ids.has(id)) id = Math.floor(Math.random() * 1000000)
    ids.add(id)
    return id
}