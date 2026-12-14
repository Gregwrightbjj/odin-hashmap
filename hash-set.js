// Reuse the map's bucket calculation, bounds check, and starting settings.
import {
    bucketIndex,
    checkBucketIndex,
    INITIAL_CAPACITY,
    LOAD_FACTOR,
} from "./hash-map.js";

export class HashSet {
    // Give every bucket its own empty array for storing strings.
    #buckets = Array.from({ length: INITIAL_CAPACITY }, () => []);
    #count = 0;

    get capacity() {
        return this.#buckets.length;
    }

    get loadFactor() {
        return LOAD_FACTOR;
    }

    hash(key) {
        return bucketIndex(key, this.capacity);
    }

    #bucket(key) {
        // Find the slot and check that it exists before reading it.
        const index = this.hash(key);
        checkBucketIndex(index, this.#buckets);
        return this.#buckets[index];
    }

    add(key) {
        const bucket = this.#bucket(key);

        // Ignore the same string. Two different strings can still share this slot.
        if (bucket.includes(key)) return;

        bucket.push(key);
        this.#count++;

        if (this.#count > this.capacity * this.loadFactor) {
            // Keep the old keys, double the slots, and add each key back.
            // add() calculates the bucket again using the new slot count.
            const oldKeys = this.keys();
            this.#buckets = Array.from({ length: this.capacity * 2 }, () => []);
            this.#count = 0;

            for (const oldKey of oldKeys) this.add(oldKey);
        }
    }

    has(key) {
        return this.#bucket(key).includes(key);
    }

    remove(key) {
        const bucket = this.#bucket(key);
        const position = bucket.indexOf(key);

        // indexOf returns -1 when the exact key is missing.
        if (position === -1) return false;

        bucket.splice(position, 1);
        this.#count--;
        return true;
    }

    length() {
        return this.#count;
    }

    clear() {
        // Empty each bucket and reset the count of stored keys.
        for (const bucket of this.#buckets) bucket.length = 0;
        this.#count = 0;
    }

    keys() {
        // Combine the separate bucket arrays into one list of keys.
        return this.#buckets.flat();
    }
}