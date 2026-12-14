// Odin starts at 16 buckets and grows after more than 75% as many entries.
export const INITIAL_CAPACITY = 16;
export const LOAD_FACTOR = 0.75;

// A key is the original string, like "hat". This function gives its bucket number.
// It reduces the running number after every letter so long keys stay precise.
export function bucketIndex(key, capacity) {
    if (typeof key !== "string") throw new TypeError("The key must be a string");
    let code = 0;
    for (let i = 0; i < key.length; i++) {
        code = (31 * code + key.charCodeAt(i)) % capacity;
    }
    return code;
}

// JavaScript arrays can silently grow if we write past the end.
// Check the address before every numbered bucket read or write.
export function checkBucketIndex(index, buckets) {
    if (!Number.isInteger(index) || index < 0 || index >= buckets.length) {
        throw new Error("Trying to access index out of bounds");
    }
}

export class HashMap {
    // Each slot stores the first node in a chain. null means the slot is empty.
    #buckets = Array(INITIAL_CAPACITY).fill(null);
    #count = 0;

    get capacity() {
        return this.#buckets.length;
    }

    get loadFactor() {
        return LOAD_FACTOR;
    }

    hash(key) {
        // After a resize, the same key may belong at a new index.
        return bucketIndex(key, this.capacity);
    }

    #readBucket(index) {
        checkBucketIndex(index, this.#buckets);
        return this.#buckets[index];
    }

    #writeBucket(index, firstNode) {
        checkBucketIndex(index, this.#buckets);
        this.#buckets[index] = firstNode;
    }

    #findNode(key, firstNode) {
        // Compare whole keys. Two keys can share a bucket and have different values.
        for (let node = firstNode; node !== null; node = node.next) {
            if (node.key === key) return node;
        }
        return null;
    }

    set(key, value) {
        const index = this.hash(key);
        const first = this.#readBucket(index);
        const existing = this.#findNode(key, first);

        if (existing !== null) {
            // Same key: replace its value. The number of entries stays the same.
            existing.value = value;
            return;
        }

        // New key: put its node at the front. Its next link keeps the old chain.
        this.#writeBucket(index, { key, value, next: first });
        this.#count++;

        // Twelve entries fit in 16 buckets at 0.75. Entry 13 causes growth.
        if (this.#count > this.capacity * this.loadFactor) {
            const oldEntries = this.entries();
            this.#buckets = Array(this.capacity * 2).fill(null);
            this.#count = 0;

            // set recalculates each bucket number using the new capacity.
            for (const [oldKey, oldValue] of oldEntries) {
                this.set(oldKey, oldValue);
            }
        }
    }

    get(key) {
        // ?. gives undefined when findNode returns null.
        const node = this.#findNode(key, this.#readBucket(this.hash(key)));
        return node?.value;
    }

    has(key) {
        // Check whether a node exists. A key can deliberately store undefined.
        return this.#findNode(key, this.#readBucket(this.hash(key))) !== null;
    }

    remove(key) {
        const index = this.hash(key);
        let node = this.#readBucket(index);
        let previous = null;

        // Keep the node before the current one so we can change its link.
        while (node !== null && node.key !== key) {
            previous = node;
            node = node.next;
        }
        if (node === null) return false;

        // At the head, move the bucket's starting link. Else skip one node.
        if (previous === null) this.#writeBucket(index, node.next);
        else previous.next = node.next;
        this.#count--;
        return true;
    }

    length() {
        return this.#count;
    }

    clear() {
        // Empty the slots and reset the entry count. Keep the current capacity.
        this.#buckets.fill(null);
        this.#count = 0;
    }

    keys() {
        return this.entries().map(([key]) => key);
    }

    values() {
        return this.entries().map(([, value]) => value);
    }

    entries() {
        const pairs = [];
        // Walk buckets by number, then walk each chain. This is bucket order.
        for (const first of this.#buckets) {
            for (let node = first; node !== null; node = node.next) {
                pairs.push([node.key, node.value]);
            }
        }
        return pairs;
    }
}