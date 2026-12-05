export function solvePart1(input) {
    const buttons = makeButtons(input)
    let debug = input.length === 6
    const reachableNumbers = {}
    const iterable = [['do nothing', (val) => val], ...Object.entries(buttons)]
    for (let i in iterable) {
        for (let j in iterable) {
            for (let k in iterable) {
                let val1 = iterable[i][1](0)
                let val2 = iterable[j][1](val1)
                let val3 = iterable[k][1](val2)
                // if (debug) {
                //     console.log(`${val3}: [${iterable[i][0]}] [${iterable[j][0]}] [${iterable[k][0]}]`)
                // }
                let buttonSet = `[${iterable[i][0]}] [${iterable[j][0]}] [${iterable[k][0]}]`.replaceAll(' [do nothing]', '')
                while (buttonSet.startsWith('[bksp]')) {
                    buttonSet = buttonSet.replace('[bksp]', '')
                    buttonSet = buttonSet.trim()
                }
                if (buttonSet === '') buttonSet = `(no buttons pushed)`
                reachableNumbers[val3] = buttonSet
            }
        }
    }
    // if (debug) {
    //     let displayCombinationsLikeInTask = Object.entries(reachableNumbers)
    //     displayCombinationsLikeInTask.sort((a, b) => Number(a[0]) - Number(b[0]))
    //     displayCombinationsLikeInTask = displayCombinationsLikeInTask.map(c => c.join(': '))
    //     displayCombinationsLikeInTask = displayCombinationsLikeInTask.join(`\n`)
    //     console.log(displayCombinationsLikeInTask)
    // }
    return Object.keys(reachableNumbers).reduce((a, b) => a + Number(b), 0);
}

export function solvePart2(input) {
    const buttons = makeButtons(input)
    const queue = []
    const reachableNumbers = {}
    const iterable = Object.entries(buttons)
    for (let i in iterable) queue.push([0, iterable[i][0], ''])
    while (queue.length > 0) {
        const [val, op, prev] = queue.pop()
        const val2 = buttons[op](val)
        if (reachableNumbers[val2] || val2 > 9999) continue
        const next = `${prev} [${op}]`
        reachableNumbers[buttons[op](val)] = `${prev} [${op}]`
        for (let i in iterable) queue.push([val2, iterable[i][0], next])
    }
    return Object.keys(reachableNumbers).reduce((a, b) => a + Number(b), 0)
}

function makeButtons(buttons) {
    return buttons.reduce((a, b) => {
        if (b.length === 1) {
            a[b] = (val) => val === 0 ? Number(b) : Number(String(val) + b)
        } else if (b.length === 2) {
            if (b[0] === '*') a[b] = (val) => val * Number(b.split('*')[1])
            else a[b] = (val) => Math.floor(val / Number(b.split('/')[1]))
        }
        else if (b.length === 3) {
            a[b] = (val) => Number((val).toString(8))
        }
        else if (b.length === 4) {
            if (b.includes('->')) a[b] = (val) => Number((val).toString().replaceAll(...b.split('->')))
            else a[b] = (val) => val === 0 ? 0 : Number((val).toString().slice(0, -1))
        }
        return a
    }, {})
}