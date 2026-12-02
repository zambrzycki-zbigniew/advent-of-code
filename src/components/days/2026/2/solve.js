export function solvePart1(program) {
    const initial = "r"
    const order = "roygbv"
    const distances = {}
    order.split("").forEach((color1, index1) => {
        distances[`${color1}:${color1}`] = order.length
        order.split("").forEach((color2, index2) => {
            if (index1 < index2) {
                distances[`${color1}:${color2}`] = index2 - index1
                distances[`${color2}:${color1}`] = 6 - (index2 - index1)
            }
        })
    })
    let finalDistance = 0
    let currentColor = initial
    program.split("").forEach(color => {
        finalDistance += distances[`${currentColor}:${color}`]
        currentColor = color
    })
    return finalDistance;
}

export function solvePart2(program) {
    const examples = [{ "rybryb": 32 }, { "vrvbvg": 33 }, { "groovyyoyo": 55 }, { "roygbvroygbvroygbv": 103 }]
    const initial = "r"
    const order = "roygbv"
    const distances = {}
    order.split("").forEach((color1, index1) => {
        distances[`${color1}:${color1}`] = order.length
        order.split("").forEach((color2, index2) => {
            if (index1 < index2) {
                distances[`${color1}:${color2}`] = index2 - index1
                distances[`${color2}:${color1}`] = 6 - (index2 - index1)
            }
        })
    })
    let finalDistance = 0
    let currentColor = initial
    const rearrangedProgram = rearrangeProgram(program, order, initial);
    rearrangedProgram.split("").forEach(color => {
        finalDistance += distances[`${currentColor}:${color}`]
        currentColor = color
    })
    for (let ex of examples) {
        const [example, target] = Object.entries(ex)[0]
        let cc = initial
        let fd = 0
        const rp = rearrangeProgram(example, order, initial)
        rp.split("").forEach(color => {
            fd += distances[`${cc}:${color}`]
            cc = color
        })
        console.log(`EXAMPLE: ${example}, TARGET: ${target}, REARRANGED: ${rp}, DISTANCE: ${fd}`)
    }
    return finalDistance;
}

function rearrangeProgram(program, order, current) {
    let output = ""
    let remaining = {}
    let count = program.length
    const distances = order.split("").reduce((a, b, index1, array) => {
        a[b] = [...array.slice(index1+1), ...array.slice(0, index1+1)].reverse()
        return a
    }, {})
    console.log(distances)
    for (let color of program) {
        if (remaining[color]) remaining[color]++
        else remaining[color] = 1
    }
    while (count) {
        for (let next of distances[current]) {
            if (remaining[next] > 0) {
                remaining[next]--
                count--
                output += next
                current = next
                break;
            }
        }
    }
    // console.log(remaining)
    // console.log(output)
    return output
}