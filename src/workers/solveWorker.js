// In a worker there is no DOM; guard against Vite HMR CSS updates that expect `document`.
if (typeof document === "undefined") {
    globalThis.document = {
        head: {
            appendChild() {},
            querySelector() { return null; },
            querySelectorAll() { return []; },
        },
        createElement() {
            return {
                setAttribute() {},
                innerHTML: "",
                remove() {},
                style: {},
                insertAdjacentElement() {},
            };
        },
        querySelector() { return null; },
        querySelectorAll() { return []; },
    };
}

self.onmessage = async function (event) {
    const message = event.data;
    if (message === null || typeof message !== "object" || typeof message.type !== "string") {
        self.postMessage({
            type: "error",
            error: message === null
                ? "Invalid solver task message: received null."
                : "Invalid solver task message: expected an object with a string type.",
        });
        return;
    }

    const { type, year, day, peek, rawInput } = message;

    try {
        const isExample = type === "examplePart1" || type === "examplePart2";
        const isPart1 = type === "solvePart1" || type === "examplePart1";
        if (!isExample && type !== "solvePart1" && type !== "solvePart2") {
            throw new Error("Invalid task type.");
        }
        if (typeof rawInput !== "string") {
            throw new Error("Expected raw input text.");
        }

        const targetYear = year ?? 2024;
        const solverModule = await import(`../components/days/${targetYear}/${day}/solve.js`);
        const parseModule = await import(`../components/days/${targetYear}/${day}/parseInput.js`);
        const { solvePart1, solvePart2 } = solverModule;
        const solve = isPart1 ? solvePart1 : solvePart2;

        const parseStart = performance.now();
        const parsed = await parseModule.parseInput(rawInput);
        const parseDurationMs = Number((performance.now() - parseStart).toFixed(4));

        // Parser output stays local to the worker, including circular references.
        const args = Array.isArray(parsed) ? parsed : [parsed];
        const solveStart = performance.now();
        const partialResult = await solve(...args);
        const solveDurationMs = Number((performance.now() - solveStart).toFixed(4));
        const durationMs = isExample || peek ? solveDurationMs : solveDurationMs + parseDurationMs;
        self.postMessage({ type, partialResult, peek, durationMs, parseDurationMs });
    } catch (error) {
        console.error("Error in worker:", error);
        console.error(error.message);
        self.postMessage({
            type: "error",
            peek,
            error: `Failed to process task: ${error.message}`,
        });
    }
};
