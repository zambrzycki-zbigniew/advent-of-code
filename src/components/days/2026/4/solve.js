import { v8_0_0 } from "pixi.js";

export function solvePart1(input) {
    let instructionCount = 0
    // let debug = input.length < 10
    const colors = ['r', 'o', 'y', 'g', 'b', 'v']
    // if (debug) {
        for (let barcode of input) {
            instructionCount += findFittingPatternLength(colors, barcode)
        }
    // }
    return instructionCount;
}

function findFittingPatternLength(colors, barcode) {
    let testableInstructions = [""]
    for (let instruction of barcode.split('')) {
        if (instruction === '?') {
            testableInstructions = testableInstructions.map(ins => colors.map(color => ins + color)).flat()
        } else testableInstructions = testableInstructions.map(ins => ins + instruction)
        let repeatCount = Math.ceil(barcode.length / testableInstructions[0].length)
        for (let testableInstruction of testableInstructions) {
            let pattern = testableInstruction.repeat(repeatCount)
            if (barcode.split('').every((ins, index) => [pattern[index], '?'].includes(ins))) {
                // console.log(`BARCODE: ${barcode}\nINSTRUCTION: ${testableInstruction}`)
                return testableInstruction.length
            }
        }

    }
}

export function solvePart2(input) {
    let instructionCount = 0
    let debug = input.length < 20
    let barcode = input.join('')
    const colors = ['r', 'o', 'y', 'g', 'b', 'v']
    // let longestChainOfUnknowns = 1
    // let repeat = true
    // while (repeat) {
    //     repeat = barcode.includes('?'.repeat(longestChainOfUnknowns))
    //     longestChainOfUnknowns++
    // }
    // longestChainOfUnknowns++
    // console.log(longestChainOfUnknowns)
    // if (debug) {
        // console.log(barcode)
        instructionCount += findFittingPatternLengthEfficient2(barcode)
    // }
    return instructionCount;
}
//rrovbrgogryybvro
function findFittingPatternLengthEfficient(colors, barcode) {
    // let testableInstructionSets = [""]
    const queue = []
    if (barcode[0] === '?') queue.push(...colors.map(color => [color, 0, barcode.match(createRegex(color)).length]))
    else queue.push([barcode[0], 0, barcode.match(createRegex(barcode[0])).length])
    queue.sort((a, b) => barcode.match(createRegex(a[0])).length - barcode.match(createRegex(b[0])).length)
    while (queue.length > 0) {
        // console.log(...queue)
        let [currentInstructionSet, barcodeIndex] = queue.pop()
        barcodeIndex++
        // if(barcodeIndex > 10) break;
        const remaining = barcode.replaceAll(createRegex(currentInstructionSet), '')
        // if (currentInstructionSet === 'rrovbrgogryybvro') {
        //     console.log("it exists")
        //     console.log(remaining.length)
        //     console.log(barcodeIndex)
        //     console.log(remaining)
        //     console.log(currentInstructionSet.startsWith(remaining))
        //     console.log(currentInstructionSet)
        //     console.log(currentInstructionSet.slice(0, remaining.length))
        //     console.log(remaining.replaceAll(createRegex(currentInstructionSet.slice(0, remaining.length)), ''))
        //     break;
        // }
        if (remaining.length === 0 || remaining.replaceAll(createRegex(currentInstructionSet.slice(0, remaining.length)), '').length === 0) return currentInstructionSet.length
        if (barcode[barcodeIndex] === '?') queue.push(...colors.map(color => [currentInstructionSet + color, barcodeIndex, barcode.match(createRegex(currentInstructionSet + color)).length]))
        else if (barcode[barcodeIndex]) queue.push([currentInstructionSet + barcode[barcodeIndex], barcodeIndex, barcode.match(createRegex(currentInstructionSet + barcode[barcodeIndex])).length])
        // console.log([barcode[barcodeIndex], barcodeIndex])
        queue.sort((a, b) => a[2] - b[2])
    }
}

function findFittingPatternLengthEfficient2(barcode) {
    for (let length = 1; length <= barcode.length; length++) {
        const pattern = new Array(length)
        let valid = true
        for (let i = 0; i < barcode.length; i++) {
            const color = barcode[i]
            if (color === '?') continue
            const index = i % length
            if (pattern[index] === undefined) {
                pattern[index] = color
            } else if (pattern[index] !== color) {
                valid = false
                break
            }
        }
        if (valid) return length
    }
}


function createRegex(instructionSet) {
    return RegExp(Array.from(instructionSet, instruction => `[${instruction}?]`).join(''), 'g')
}

function getAllCombinations(instructionSet, longestChainOfUnknowns) {
    const combinations = []
    for (let instruction of instructionSet.split('')) {
        if (combinations.length === 0) combinations.push(instruction, '?')
        else {
            for (let index in combinations) {
                combinations[index] = combinations[index] + instruction
                if (combinations[index].length >= longestChainOfUnknowns && combinations[index].slice(-longestChainOfUnknowns).replaceAll('?', '').length > 0)
                    combinations.push(combinations[index] + '?')
            }
        }
    }

    return Array.from(new Set(combinations))
}