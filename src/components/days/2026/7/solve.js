export function solvePart1(...inputs) {
    const input = inputs[0]
    const thingMapped = mapEntireThing(input)
    return thingMapped["SHOVEL"].args.map(String).join(',')
}

export function solvePart2(...inputs) {
    const input = inputs[1]
    if (!input["X"]) {
        console.log('before', input["SHOVEL"])
        searchFor(input["SHOVEL"].map(l => ['SHOVEL', l, ['SHOVEL']]), input, "SHOVEL")
        console.log('after', input["SHOVEL"])
        return "no second example given"
    }
    let result = inferAt(input, 'X')
    input["X"].push(result)
    return result.args.map(String).join(',')
    // const debug = Object.entries(input).length < 20
    // if(debug) return "no second example given"
    // const thingMapped = mapEntireThing(input)
    // console.log(thingMapped)
    // return thingMapped["X"].args.map(String).join(',')
}

function inferAt(locations, name) {
    const equations = {}
    const order = {}
    let nextOrder = 0
    for (let [location, descriptions] of Object.entries(locations)) {
        for (let { type, args } of descriptions) {
            const row = {}
            let coords = [0, 0]
            addToEquation(row, location, type === 'between' ? 2 : 1)
            if (type === 'at') {
                coords = args
            } else if (type === 'from') {
                const [delta, ref] = args
                addToEquation(row, ref, -1)
                coords = delta
            } else if (type === 'between') {
                const [ref1, ref2] = args
                addToEquation(row, ref1, -1)
                addToEquation(row, ref2, -1)
            }
            for (let ref of Object.keys(row)) {
                if (ref !== name && order[ref] === undefined) order[ref] = nextOrder++
            }
            while (true) {
                const refs = Object.keys(row)
                if (refs.length === 0) break
                let first = name
                for (let ref of refs) {
                    if ((order[ref] ?? Infinity) < (order[first] ?? Infinity)) first = ref
                }
                const previous = equations[first]
                if (!previous) {
                    equations[first] = { row, coords }
                    break
                }
                const factor = row[first] / previous.row[first]
                for (let [ref, value] of Object.entries(previous.row)) {
                    addToEquation(row, ref, -factor * value)
                }
                coords = coords.map((v, i) => v - factor * previous.coords[i])
            }
        }
    }
    const solved = equations[name]
    const args = solved.coords.map(v => Number((v / solved.row[name]).toFixed(8)))
    return { type: 'at', args }
}

function addToEquation(row, ref, amount) {
    const value = (row[ref] ?? 0) + amount
    if (Math.abs(value) < 1e-9) delete row[ref]
    else row[ref] = value
}

function searchFor(initialQueue, locations, name) {
    console.log(initialQueue)
    const queue = initialQueue
    let iterations = 0
    while (queue.length > 0 && iterations < 1000) {
        iterations++
        const [location, item, activePath] = queue.pop()
        console.log(location, item)
        if (locations[location].find(l => l.type === 'at')) continue
        if (item.type === 'between') {
            const [ref1, ref2] = item.args
            if (!locations[ref1]) infer(locations, ref1, item)
            if (!locations[ref2]) infer(locations, ref2, item)
            const ref1at = locations[ref1].find(d => d.type === 'at')
            const ref2at = locations[ref2].find(d => d.type === 'at')
            if (!(ref1at && ref2at)) {
                queue.push([location, item, activePath])
                if (!ref1at) queue.push(...locations[ref1].map(l => [ref1, l, [...activePath, ref1]]))
                if (!ref2at) queue.push(...locations[ref2].map(l => [ref2, l, [...activePath, ref2]]))
            } else {
                locations[location].push({ type: 'at', args: [(ref1at.args[0] + ref2at.args[0]) / 2, (ref1at.args[1] + ref2at.args[1]) / 2] })
            }
        } else if (item.type === 'from') {
            const [delta, ref] = item.args
            if (activePath.includes(ref)) continue
            console.log(delta, ref, locations[ref])
            if (!locations[ref]) infer(locations, ref, item)
            const refat = locations[ref].find(d => d.type === 'at')
            if (!refat) {
                queue.push([location, item, activePath])
                queue.push(...locations[ref].map(l => [ref, l, [...activePath, ref]]))
            } else {
                locations[location].push({ type: 'at', args: [refat.args[0] + delta[0], refat.args[1] + delta[1]] })
            }

        }
    }
    return locations[name].find(l => l.type === 'at')
}

function infer(locations, ref, item, activePath = []) {
    if (activePath.includes(ref)) return
    if (!locations[ref]) locations[ref] = []
    const nextPath = [...activePath, ref]
    for (let [location, descriptions] of Object.entries(locations)) {
        for (let description of descriptions) {
            const { type, args } = description
            if (description === item) continue
            if (type === 'from' && args[1] === ref) {
                if (!locations[ref].find(l => l.type === 'from' && l.args[1] === location))
                    locations[ref].push({ type: "from", args: [[-args[0][0], -args[0][1]], location] })
                if (locations[location].filter(l => !l.args.includes(ref)).length === 0) infer(locations, location, locations[ref][locations[ref].length - 1], nextPath)
            }
            if (type === 'between' && args.includes(ref)) {
                const theOther = args[0] === ref ? args[1] : args[0]
                const midpoint = locations[location].find(clue => clue.type === 'at')
                const otherEnd = locations[theOther]?.find(clue => clue.type === 'at')
                if (!midpoint || !otherEnd) continue
                locations[ref].push({
                    type: 'at',
                    args: midpoint.args.map((value, i) => 2 * value - otherEnd.args[i]),
                })
                return
            }
        }
    }
}

function mapEntireThing(locations) {
    const queue = []
    const locationList = Object.entries(locations)
    const debug = locationList.length < 20
    const betweens = locationList.filter(([_, description]) => description.type === 'between')
    let iterations = 0
    while ((betweens.length > 0 || queue.length > 0) && iterations < 1000) {
        iterations++
        let item
        if (queue.length > 0) item = queue.pop()
        else item = betweens.pop()
        const [location, { type, args }] = item
        if (type === 'at') continue;
        if (!locations[location]) {
            purge(location, locationList, locations)
            continue
        }
        if (type === 'between') {
            const [ref1, ref2] = args
            if (!(locations[ref1] && locations[ref2])) {
                if (!locations[ref1]) purge(ref1, locationList, locations)
                if (!locations[ref2]) purge(ref2, locationList, locations)
                continue
            }
            if (locations[ref1].type !== 'at' || locations[ref2].type !== 'at') {
                queue.push(item)
                if (locations[ref1].type !== 'at') queue.push([ref1, locations[ref1]])
                if (locations[ref2].type !== 'at') queue.push([ref2, locations[ref2]])
            } else {
                locations[location].type = 'at'
                locations[location].args = [(locations[ref1].args[0] + locations[ref2].args[0]) / 2, (locations[ref1].args[1] + locations[ref2].args[1]) / 2]
            }
        } else if (type === 'from') {
            const [delta, ref] = args
            if (!locations[ref]) {
                purge(ref, locationList, locations)
                continue;
            }
            if (locations[ref].type !== 'at') {
                queue.push(item)
                queue.push([ref, locations[ref]])
            } else {
                locations[location].type = 'at'
                locations[location].args = [locations[ref].args[0] + delta[0], locations[ref].args[1] + delta[1]]
            }
        }
    }
    const froms = locationList.filter(([_, description]) => description.type === 'from')
    iterations = 0
    while ((froms.length > 0 || queue.length > 0) && iterations < 1000) {
        iterations++
        let item
        if (queue.length > 0) item = queue.pop()
        else item = froms.pop()
        const [location, { type, args }] = item
        const [delta, ref] = args
        if (!locations[ref]) {
            purge(ref, locationList, locations)
            continue;
        }
        if (locations[ref].type !== 'at') {
            queue.push(item)
            queue.push([ref, locations[ref]])
        } else {
            locations[location].type = 'at'
            locations[location].args = [locations[ref].args[0] + delta[0], locations[ref].args[1] + delta[1]]
        }
    }
    return locations
}

function purge(location, locationList, locations) {
    const list = []
    for (let loco of locationList) {
        if (loco[1].type === 'between' && loco[1].args.some(arg => arg === location)) list.push(loco[0])
        if (loco[1].type === 'from' && loco[1].args[1] === location) list.push(loco[0])
    }
    delete locations[location]
    for (let item of list) purge(item, locationList, locations)
}
