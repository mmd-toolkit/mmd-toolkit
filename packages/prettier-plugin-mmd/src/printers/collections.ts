import type { Node } from "@mmd-toolkit/ast"
import { traverseNodes } from "@mmd-toolkit/parser"

// Arrays that grow with the input can exceed V8's argument limit when spread
// into a function call. Keep these collection operations in loops.

/**
 * Append the items in order to the existing array, as `target.push(...items)`
 * does.
 */
export function appendItems<T>(target: T[], items: readonly T[]): void {
  // The length is read once, so an array appended to itself is appended once.
  const count = items.length
  for (let index = 0; index < count; index++) target.push(items[index])
}

/** The smallest value, or Infinity when the collection is empty. */
export function minOf(values: readonly number[]): number {
  let minimum = Infinity
  for (const value of values) minimum = Math.min(minimum, value)
  return minimum
}

/** The largest value, or -Infinity when the collection is empty. */
export function maxOf(values: readonly number[]): number {
  let maximum = -Infinity
  for (const value of values) maximum = Math.max(maximum, value)
  return maximum
}

/** The nodes of the tree below `root`, `root` included, that `matches` selects, in source order. */
export function findNodes<Found extends Node>(
  root: Node,
  matches: (node: Node) => node is Found,
): Found[]
export function findNodes(root: Node, matches: (node: Node) => boolean): Node[]
export function findNodes(
  root: Node,
  matches: (node: Node) => boolean,
): Node[] {
  const found: Node[] = []
  traverseNodes(root, {
    enterNode(node) {
      if (matches(node)) found.push(node)
    },
    leaveNode() {
      // The nodes are collected on the way down.
    },
  })
  return found
}

/**
 * A value of an object, such as a diagram or a source, that is read off it
 * once, however often it is asked for.
 */
export function readOnce<T, Owner extends object = Node>(
  read: (owner: Owner) => T,
): (owner: Owner) => T {
  const values = new WeakMap<Owner, T>()
  return (owner) => {
    let value = values.get(owner)
    if (value === undefined) {
      value = read(owner)
      values.set(owner, value)
    }
    return value
  }
}

/**
 * A value of an object for a key, such as a statement or an offset of a
 * source, read once, however often it is asked for.
 */
export function readOnceEach<Owner extends object, Key, Value>(
  read: (owner: Owner, key: Key) => Value,
): (owner: Owner, key: Key) => Value {
  const values = new WeakMap<Owner, Map<Key, Value>>()
  return (owner, key) => {
    let ofOwner = values.get(owner)
    if (ofOwner === undefined) {
      ofOwner = new Map()
      values.set(owner, ofOwner)
    }
    let value = ofOwner.get(key)
    if (value === undefined) {
      value = read(owner, key)
      ofOwner.set(key, value)
    }
    return value
  }
}
