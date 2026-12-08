export function solvePart1(seed, start, length) {
    const debug = seed === "abcde"
    let string = seed
    let n = 1
    while (string.length < start + length) {
        if (debug) console.log(string)
        string = extendingAlgorithm(string, n, debug)
        n++
    }
    return string.slice(start - 1, start + length - 1);
}

export function solvePart2(seed, start, length) {
    start += 100000000000000
    const debug = seed === "abcde"
    let string = seed
    let n = 1
    // let sum = start + length - string.length
    // const steps = Math.ceil(Math.sqrt(2 * sum + 0.25) - 0.5)
    // const previousStep = steps - 1
    // const sumUpToPreviousStep = string.length + previousStep * (previousStep + 1) / 2
    // const positionOfFirstCharacterInLastSequence = start - sumUpToPreviousStep
    let result = ""
    for (let target = start - 1; target < start + length - 1; target++) {
        let i = target
        while (i >= string.length) {
            const sum = (i + 1) - string.length
            const steps = Math.ceil(Math.sqrt(2 * sum + 0.25) - 0.5)
            const previousStep = steps - 1
            const sumUpToPreviousStep = string.length + previousStep * (previousStep + 1) / 2
            const positionInStep = i - sumUpToPreviousStep
            //where was this character copied from?
            //from the existing string from indices between steps-1 and 2*steps-1 and reversed
            //each step took n characters starting with n-1 position, reversed them and put them at the end
            //our i was added in the last step like this
            //we already calculated its position in the last reversed slice, its positionInStep
            //so we have to start by reversing the position in step - instead of counting it from the start of the step, we instead have to count it from the end of the step
            //steps is the length of the slice
            const reversedIndexInSlice = (steps - 1) - positionInStep
            //so in the last slice, after we reverse reversing, this is where the character was at
            //now we need to figure out where this slice was taken from exactly, and we do know that, because it started at the (steps - 1)
            //so the index of the character this was copied from in the whole string is (steps - 1) + reversedIndexInSlice
            i = (steps - 1) + reversedIndexInSlice
            //now, this was probably copied from even earlier part to this one, so we check if the index is small enough so it's in the original string
            //and if not, then we check what position this new i has been copied from
        }
        //once we have the position in the seed string, we can just say it's the character we're looking for
        result += string[i]
    }
    // while (string.length < start + length) {
    //     // if (debug) console.log(string)
    //     string = extendingAlgorithm(string, n, debug)
    //     n++
    // }
    // return string.slice(start - 1, start + length - 1);
    return result
}

function extendingAlgorithm(string, n, debug) {
    const subs = string.slice(n - 1, n + n - 1)
    return string + subs.split("").reverse().join("")
}

//arithmetic sequence sum = n(2a + (n -1)r)/2
//r = 1
//n = ?
//sum/n = (2a + (n - 1)r)/2 = a + nr/2 -r/2 = a + n/2 -1/2
//sum/n - n/2 = a - 1/2
//(sum - (n^2)/2)/n = a - 1/2|
// - n^2/2n = a - 1/2 - sum/n
// -n^2/2 = an - n/2 - sum
// -n^2/2 - an + n/2 = -sum
//n^2 +2an -n = 2sum
//n^2 + 2n(a - 1/2) = 2sum
//n^2 + 2n(a - 1/2) + (a - 1/2)^2 = 2sum + (a - 1/2)^2
//(n + a - 1/2)^2 = 2sum + (a - 1/2)^2
//n + a - 1/2 = sqrt(2sum + (a - 1/2)^2)
//n = sqrt(2sum + (a - 1/2)^2) - a + 1/2
//a = 1
//n = sqrt(2sum + 1/4) - 1/2
//arithmetic sequence sum = n(2 + n -1)/2
//sum = n(n + 1)/2