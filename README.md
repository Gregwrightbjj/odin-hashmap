# Project 16 · HashMap

A customer asks what color the hat is. You saved the answer on a card, but there are a dozen cards on your desk. Where’s the one for `hat`?

You give the cards numbered cubbies. Now, when someone asks for `hat`, you use the same rule to find cubby `11`. Open it, find the card labeled `hat`, and read `navy`. That’s what a **hash map** does. `hat` is the **key**, the name you ask for. `navy` is the **value**, the answer on the card. A **bucket** is the numbered cubby. [Odin’s HashMap project](https://www.theodinproject.com/lessons/javascript-hashmap)

Then you add one more item, `moon`. The map makes a bigger set of cubbies and moves the cards. The customer asks about the hat again. Can you still find it?

**Project walkthrough** [Open the step-by-step guide](https://github.com/Gregwrightbjj/Full_Stack/blob/main/PROJECT_CHEAT_SHEETS/odin-hashmap.md)

[Start with one card](#start-with-one-card) · [When the cards move](#when-the-cards-move) · [Run locally](#run-locally) · [Troubleshooting](#what-to-look-at-if-a-check-fails)

## Start with one card

**Save it.** `set("hat", "navy")` works out that `hat` goes in cubby 11 when there are 16 slots. **Find it.** `get("hat")` uses the same rule to open cubby 11, finds the card with the matching name, and reads `navy`. If `grape` is in the same cubby, both keep their own cards.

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

## When the cards move

Changing `hat` to `navy` edits a card you already have. Adding `moon` gives you card 13, one over the limit of 12. The map makes 32 cubbies and works out where each saved card goes again.

<a href="docs/diagrams/hashmap-hat-moves.svg"><img src="docs/diagrams/hashmap-hat-moves.svg" alt="The hat card moves from bucket 11 to bucket 27 when the map grows. The card says navy in both places." width="100%"></a>

**How to read it.** Find the `hat` card on the left, then follow it to the right. The cubby number changes from **11** to **27**. The color on the card is still **navy**.

The test checks both answers. Is `hat` in bucket `27`? Does `get("hat")` still return `"navy"`?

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

## What you just did

You gave the map a way to turn a key into a bucket number and keep two cards that share a bucket. Adding `moon` grows the map from 16 to 32 buckets. Looking up `hat` afterward still gives `navy`, even though the resize moved it to bucket `27`.
