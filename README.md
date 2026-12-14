# Project 16 · HashMap

A **hash map** finds a value by a key, such as looking up the color for `"hat"`. It turns the key into a numbered storage slot called a **bucket**. When two keys share a slot, it compares the full keys inside that slot to find the right one. [Odin’s project](https://www.theodinproject.com/lessons/javascript-hashmap)

**Project walkthrough** [Open the step-by-step guide](https://github.com/Gregwrightbjj/Full_Stack/blob/main/PROJECT_CHEAT_SHEETS/odin-hashmap.md)

[Start with one card](#start-with-one-card) · [Run locally](#run-locally) · [See the buckets](#see-the-buckets-before-and-after) · [Follow the resize test](#follow-the-resize-test) · [What the checks cover](#what-the-checks-cover)

## Start with one card

Imagine you write `hat` and `navy` on a card. `hat` is the **key**, the name you ask for. `navy` is the **value**, the answer you save. A **bucket** is the numbered slot that holds the card.

1. **Save it.** `set("hat", "navy")` uses the name `hat` to calculate bucket `11` when there are 16 buckets. It puts the card there.
2. **Find it.** `get("hat")` uses the same calculation. It opens bucket `11`, checks the names on the cards inside, and returns `"navy"` when it finds `hat`.
3. **Handle a shared slot.** `grape` also goes in bucket `11` at that size. This is called a **collision**. The bucket holds both cards, with a link from one card to the next. The map checks the name on each card so it hands back the right color.

To see this with one card, run the entire block below from the project folder. The shell gives the lines between the `JS` markers to Node. The module option lets those lines use `import`.

~~~bash
# Run a one-card example. Expect Bucket 11 followed by Saved color navy.
node --input-type=module <<'JS'
import { HashMap } from "./hash-map.js";

const map = new HashMap();
map.set("hat", "navy");
console.log("Bucket", map.hash("hat"));
console.log("Saved color", map.get("hat"));
JS
~~~

**This is what this does:** The first line of output shows where the map put the card. The second shows the color you get when you ask for `hat`.

## Run locally

Open the `odin-hashmap` folder in Ubuntu WSL. If you’re already in its parent folder, enter it with the first command below. Node.js opens `main.js`, loads the map from `hash-map.js`, and stops at the first check that gets a different answer than expected. Node 22.7.0 and newer can detect the `import` and `export` syntax when package settings leave the format open, as in this plain repo. [Node’s release notes](https://nodejs.org/en/blog/release/v22.7.0)

```bash
# Enter the cloned project from its parent folder. Skip this if you are already inside it.
cd odin-hashmap

# Check Node in this terminal. Expect v22.7.0 or newer for automatic module detection.
node --version

# Run the demo. Expect the resize from 16 to 32 buckets and the final pass message.
node main.js
```

**This is what this does:** Node runs the checks in order. Each progress line appears after the checks for that step pass.

```text
12 entries in 16 buckets · load 0.75
Updated existing keys · still 12 entries and 16 buckets
Added moon · 13 entries in 32 buckets, using 12 buckets
Updated after growth · still 13 entries and 32 buckets
All HashMap checks passed.
```

**What the output means.** Read the lines in order.

1. **12 entries in 16 buckets.** The map has 12 saved names. The load is the number of keys divided by the number of slots, or `12 ÷ 16 = 0.75`. A bucket can hold two cards, so the load measures key count against capacity.
2. **Updated existing keys.** Changing `apple` and `hat` updates two cards that are already there. The count stays at 12.
3. **Added moon.** This is a new card, so the count reaches 13. That is above the limit of 12. The map makes 32 slots and finds a new address for each saved card. The 13 cards end up in 12 occupied slots because `dog` and `lion` share bucket `28`.
4. **Updated after growth.** The code changes the value for `moon` from `silver` to `white`. The number of cards and slots stays at 13 and 32.
5. **All HashMap checks passed.** Node reached the end after checking lookups, removals, lists, clearing, and the extra collision example.

## How a key gets a bucket number

The map uses a **hash function**, a repeatable recipe for turning a name into a number. It reads the name one letter at a time. For each letter, it multiplies the running number by 31, adds the letter’s number, and uses `%` to keep the remainder after dividing by the slot count. With 16 slots, the remainder is always from 0 through 15. That makes it a number the map can use.

<a href="docs/diagrams/hashmap-key-to-bucket.svg"><img src="docs/diagrams/hashmap-key-to-bucket.svg" alt="The character q has code 113. One hash step gives 113. With 16 buckets the remainder is 1, and with 32 buckets it is 17." width="100%"></a>

**How to read it.** Start with the key `"q"`. JavaScript reads its character code, `113`. For this one-letter key, the running calculation is `0 × 31 + 113`. With 16 buckets, `113 = 16 × 7 + 1`, so the leftover is `1`. With 32 buckets, `113 = 32 × 3 + 17`, so it’s `17`. That’s why the map recalculates every key’s address when it grows.

## See the buckets before and after

<a href="docs/diagrams/hashmap-buckets.svg"><img src="docs/diagrams/hashmap-buckets.svg" alt="Before resizing, hat and grape share bucket 11. After resizing from 16 to 32 buckets, grape stays in 11 and hat moves to bucket 27 with its value navy." width="100%"></a>

**How to read the drawing.** Start at bucket `11` on the top shelf. With 16 slots, it shares bucket `11` with `grape`. The arrow between the cards is the linked list’s next link. On the bottom shelf, after the map grows to 32 slots, `grape` is still in bucket `11` and `hat` is in bucket `27`. The numbers tell you where to look. Hat’s value is still `navy` because the resize moved the whole entry.

## Follow the resize test

<a href="docs/diagrams/hashmap-resize-test.svg"><img src="docs/diagrams/hashmap-resize-test.svg" alt="Two labeled horizontal rows. Read left to right. Row 1 updates hat from black to navy, keeps 12 keys, and keeps 16 buckets. Row 2 adds moon with the value silver, reaches 13 keys, and grows to 32 buckets." width="100%"></a>

**How to read the drawing.** A **row** is one strip that goes sideways. Put your finger on **ROW 1** and move it to the right. You’ll pass three things in order: the action, the key count, and the number of buckets. A **bucket** is a numbered storage slot. **Row 1** changes the color on the existing `hat` card from `black` to `navy`. There are still 12 keys, so the map keeps its 16 slots. **Row 2** adds a new card for `moon` with the value `silver`. That’s key 13, which is above the limit of `16 × 0.75 = 12` keys. The map doubles to 32 slots and recalculates where every key goes. The test finds `hat` in bucket `27`, still holding `navy`. The test also updates `apple` alongside `hat`. Both updates leave the key count at 12.

## What the checks cover

| You do this | The program checks this |
| --- | --- |
| Store Odin’s twelve keys. | The map has 12 entries, 16 buckets, and a current load of 0.75. |
| Update a key. | The value changes and the count stays the same. |
| Add `moon` as the 13th key. | The map grows to 32 buckets. Its 13 entries occupy 12 buckets, and the existing values remain readable. |
| Read, remove, list, and clear after growing. | Comparisons check contents, including collision cases. Listing uses bucket order. Clearing removes entries and keeps capacity. |

| File | Job |
| --- | --- |
| [hash-map.js](hash-map.js) | Computes an index from a string key, guards bucket access, and stores entries in linked chains. |
| [main.js](main.js) | Runs Odin’s example and compares the program’s answers to the expected answers. |
| [hash-set.js](hash-set.js) | Optional extra credit. Keeps one copy of each key and supports adding, checking, removing, and listing keys. |

## What to look at if a check fails

- **Node can’t find `main.js`.** Check that the terminal is open in the `odin-hashmap` folder and the filename is `main.js`.
- **Node flags the `import` line.** Check the Node version in that same Ubuntu WSL terminal. This plain repo uses automatic module detection for its JavaScript files.
- **Node shows an assertion error.** Open the line it names in `main.js`. **Actual** is the answer from your code. **Expected** is the answer the check was looking for.
- **The map reaches 13 keys and still has 16 slots.** Look at the growth check in `set()`. The rule is to grow once the key count goes above `capacity × loadFactor`.
- **`hat` hashes to 27 after growth and its color is missing.** Look at the loop that puts the saved pairs back into the new buckets. The right address is only half the job. The card has to be there too.

## Optional HashSet

A **HashSet** keeps unique keys. Think of a sign-in list. Adding `a`, then `q`, then `a` again leaves two names. The set uses the same math to find a bucket and stores each key directly in that bucket’s list. The walkthrough includes the optional run block and the expected pass message.
