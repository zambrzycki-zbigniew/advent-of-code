export function parseInput(input) {
    const buttons = input.slice(1, -1).split('] [')
    return [buttons];
}
