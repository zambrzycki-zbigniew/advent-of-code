export function parseInput(input) {
    const rows = input.split(`\n`).map(row => row.replaceAll('acc = ', ''))
    const instructions = rows.map(row => {
        const instruction = { condition: null, operation: null }
        if (row.includes('if acc >')) {
            const conditionValue = Number(row.split('if acc >')[1])
            instruction.condition = ['>', conditionValue]
            row = row.split(' if acc >')[0]
        } else if (row.includes('if acc <')) {
            const conditionValue = Number(row.split('if acc <')[1])
            instruction.condition = ['<', conditionValue]
            row = row.split(' if acc <')[0]
        }
        if (row.startsWith('acc + ')) {
            const operationValue = Number(row.split(' + ')[1])
            instruction.operation = ['+', operationValue]
        } else if (row.includes(' - acc')) {
            const operationValue = Number(row.split(' - ')[0])
            instruction.operation = ['-', operationValue]
        }
        let finalFunction
        if (instruction.condition && instruction.condition[0] === '>') {
            const c = instruction.condition[1]
            const [oo, ov] = instruction.operation
            if (oo === '+') finalFunction = (acc) => acc > c ? acc + ov : acc
            else finalFunction = (acc) => acc > c ? ov - acc : acc
        } else if (instruction.condition && instruction.condition[0] === '<') {
            const c = instruction.condition[1]
            const [oo, ov] = instruction.operation
            if (oo === '+') finalFunction = (acc) => acc < c ? acc + ov : acc
            else finalFunction = (acc) => acc < c ? ov - acc : acc
        } else {
            const [oo, ov] = instruction.operation
            if (oo === '+') finalFunction = (acc) => acc + ov
            else finalFunction = (acc) => ov - acc
        }
        return finalFunction
    })
    const reverseInstructions = rows.map(row => {


        const instruction = { condition: null, operation: null }
        if (row.includes('if acc >')) {
            const conditionValue = Number(row.split('if acc >')[1])
            instruction.condition = ['>', conditionValue]
            row = row.split(' if acc >')[0]
        } else if (row.includes('if acc <')) {
            const conditionValue = Number(row.split('if acc <')[1])
            instruction.condition = ['<', conditionValue]
            row = row.split(' if acc <')[0]
        }
        if (row.startsWith('acc + ')) {
            const operationValue = Number(row.split(' + ')[1])
            instruction.operation = ['+', operationValue]
        } else if (row.includes(' - acc')) {
            const operationValue = Number(row.split(' - ')[0])
            instruction.operation = ['-', operationValue]
        }
        let finalFunction
        if (instruction.condition && instruction.condition[0] === '>') {
            const c = instruction.condition[1]
            const [oo, ov] = instruction.operation
            if (oo === '+') finalFunction = (acc) => acc > c + ov ? (acc <= c ? new Set([acc - ov, acc]) : new Set([acc - ov])) : (acc <= c ? new Set([acc]) : new Set())
            else finalFunction = (acc) => acc < ov - c ? (acc <= c ? new Set([ov - acc, acc]) : new Set([ov - acc])) : (acc <= c ? new Set([acc]) : new Set([]))
        } else if (instruction.condition && instruction.condition[0] === '<') {
            const c = instruction.condition[1]
            const [oo, ov] = instruction.operation
            // acc = acc + 48 if acc < 460
            // =>
            // acc < 460 + 48 ? (acc >= 460 ? [acc - 48, acc] : [acc - 48]) : [acc]
            // acc < c + ov ? (acc >= c ? [acc - ov, acc] : [acc - ov]) : [acc]
            if (oo === '+') finalFunction = (acc) => acc < c + ov ? (acc >= c ? new Set([acc - ov, acc]) : new Set([acc - ov])) : (acc >= c ? new Set([acc]) : new Set([]))
            // nacc = 4765 - acc if acc < 2382
            // nacc = ov - acc if acc < c
            //if acc was smaller than c, then new acc (nacc) nacc = ov - acc
            //if acc was greater-equal than c, then nacc = acc
            //if nacc = ov - acc, then acc = ov - nacc
            //it would then follow that the condition is ov - nacc < c
            // acc = ov - nacc if ov - nacc < c else nacc
            // acc = ov - nacc if -nacc < c - ov
            // acc = ov - nacc if nacc > ov - c
            // [ov - nacc] if nacc > ov - c
            // [nacc] if nacc <= ov - c
            else finalFunction = (acc) => acc > ov - c ? (acc >= c ? new Set([ov - acc, acc]) : new Set([ov - acc])) : (acc >= c ? new Set([acc]) : new Set([]))
        } else {
            const [oo, ov] = instruction.operation
            if (oo === '+') finalFunction = (acc) => new Set([acc - ov])
            else finalFunction = (acc) => new Set([ov - acc])
        }
        finalFunction.instruction = instruction
        return finalFunction

        // acc = acc + 48 if acc < 460
        // acc < 460 + 48 ? (acc >= 460 ? [acc - 48, acc] : [acc - 48]) : [acc]
    })
    return [instructions, reverseInstructions];
}
