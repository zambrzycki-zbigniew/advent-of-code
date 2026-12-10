export function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;

  const existingClone = seen.get(value);
  if (existingClone) return existingClone;

  if (value instanceof Date) return new Date(value.getTime());
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);
  if (value instanceof ArrayBuffer) return value.slice(0);
  if (ArrayBuffer.isView(value)) {
    if (value instanceof DataView) {
      return new DataView(
        value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength)
      );
    }
    return new value.constructor(value);
  }

  if (value instanceof Set) {
    const clone = new Set();
    seen.set(value, clone);
    for (const item of value) clone.add(deepClone(item, seen));
    return clone;
  }

  if (value instanceof Map) {
    const clone = new Map();
    seen.set(value, clone);
    for (const [key, item] of value) {
      clone.set(deepClone(key, seen), deepClone(item, seen));
    }
    return clone;
  }

  const clone = Array.isArray(value) ? [] : {};
  seen.set(value, clone);
  for (const [key, item] of Object.entries(value)) {
    clone[key] = deepClone(item, seen);
  }
  return clone;
}

export function cloneForWorker(value) {
  if (typeof globalThis.structuredClone === "function") {
    try {
      return globalThis.structuredClone(value);
    } catch {
      // Vue's reactive proxies are not structured-cloneable. Rebuild them as
      // plain objects while retaining cycles and shared references.
    }
  }
  return deepClone(value);
}

export function deepEqual(left, right, leftSeen = new WeakMap(), rightSeen = new WeakMap()) {
  if (Object.is(left, right)) return true;
  if (
    left === null ||
    right === null ||
    typeof left !== "object" ||
    typeof right !== "object"
  ) {
    return false;
  }

  if (leftSeen.has(left) || rightSeen.has(right)) {
    return leftSeen.get(left) === right && rightSeen.get(right) === left;
  }
  leftSeen.set(left, right);
  rightSeen.set(right, left);

  if (left instanceof Date || right instanceof Date) {
    return left instanceof Date && right instanceof Date && left.getTime() === right.getTime();
  }
  if (left instanceof RegExp || right instanceof RegExp) {
    return left instanceof RegExp && right instanceof RegExp && String(left) === String(right);
  }
  if (left instanceof Set || right instanceof Set) {
    if (!(left instanceof Set && right instanceof Set) || left.size !== right.size) return false;
    const rightValues = right.values();
    for (const value of left) {
      if (!deepEqual(value, rightValues.next().value, leftSeen, rightSeen)) return false;
    }
    return true;
  }
  if (left instanceof Map || right instanceof Map) {
    if (!(left instanceof Map && right instanceof Map) || left.size !== right.size) return false;
    const rightEntries = right.entries();
    for (const [key, value] of left) {
      const [rightKey, rightValue] = rightEntries.next().value;
      if (
        !deepEqual(key, rightKey, leftSeen, rightSeen) ||
        !deepEqual(value, rightValue, leftSeen, rightSeen)
      ) {
        return false;
      }
    }
    return true;
  }

  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) return false;
  for (const key of leftKeys) {
    if (!Object.hasOwn(right, key) || !deepEqual(left[key], right[key], leftSeen, rightSeen)) {
      return false;
    }
  }
  return true;
}
