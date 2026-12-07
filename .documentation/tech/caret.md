# Caret

How the editable fields place the caret on focus entry, and what they are working against. The rules themselves, as a consumer reads them, are in [`user/fields.md`](../user/fields.md).

The library does two things and leaves the rest to the browser. Everything else a field could do here is either already native or actively worse.

---

## What Is Left To The Browser

A click already places the caret where it landed, in every engine, and a `textarea` already takes a caret rather than a selection. Neither is worth touching.

The keyboard half is not safe to inherit. Whether focus arriving by `Tab` selects an `input`'s content is engine behaviour a form library should not be passing on to its consumers. So the library selects, and the result is the same whether or not the browser would have.

That choice is deliberately independent of event ordering. A browser may place a click's caret before it dispatches `focus` or after; because the selection is never made for a press in the first place, neither order changes the outcome.

| Behaviour                  | Verified                               |
| :------------------------- | :------------------------------------- |
| Click, masked and unmasked | Chrome and Firefox, with trusted input |
| Keyboard selection         | Chrome, with trusted input             |

Headless Firefox dispatches no focus events at all, and Safari's driver needs Remote Automation enabled by hand, so the keyboard half is unverified there. It is written not to depend on them.

---

## The One Thing The DOM Does Not Say

A field cannot ask whether focus came from the keyboard or a pointer. `:focus-visible` is not the answer: it matches a text input on a pointer focus too, because the input takes keyboard input either way. So `BaseField` records a `mousedown` on the editor and clears it from a timer, which is the first point after the whole press.

That flag is what `selectOnKeyboardFocus` checks. It is deliberately ordering-independent: it does not matter whether a browser places the click caret before or after it dispatches `focus`, because the selection is never made for a press in the first place.

`textarea-field` binds none of it and keeps the browser's own behaviour, because selecting a paragraph on the way in puts it one keystroke from being wiped.

---

## Undoing The Mask

`NgxMaskDirective` pulls `selectionStart` back to the end of the typed text on a `click` listener of its own, so a click on one of the empty slots it renders lands short of where it was aimed.

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Field
    participant M as NgxMask
    B->>F: mousedown: the press is recorded
    B->>F: focus: the keyboard selection is skipped
    B->>B: the caret is placed from the click
    B->>F: mouseup: the chosen position is read
    B->>M: click: the caret is pulled to the end of the typed text
    B->>F: click: the chosen position is written back
```

Angular registers a directive's host listeners before a template's on the same element, so the field's `(click)` runs after ngx-mask's and has the last word. Reading on `mouseup` and writing on `click` therefore needs no timer, and nothing is ever left queued to reach back over what the user does next.

`dropSpecialCharacters` decides how much the clamping bites. `date-field` and `time-field` keep their separators, so the mask counts the whole display and clamps less; `input-field` defaults to dropping them, which is where it is worst.

---

## Writing Through The Mask

ngx-mask's select all, its click clamp and its `Backspace` over the whole text read its own state, not the editor's text. A value the user did not type therefore goes into a masked editor through `NgxMaskDirective.writeValue`, never straight into the element, or ngx-mask goes on taking the field for empty. `BaseField.writeMaskedValue` makes that write, synchronously, and sets the directive's `value` model to match, because ngx-mask reports a change only against that model.

- **Edits**: a masked editor reports the user's edits through ngx-mask's `valueChange`, which also carries the `Backspace` clear that fires no `input` event. `input-field` and `textarea-field` take it as the model; `date-field` and `time-field` take it as text and parse it on commit.
- **Echo**: a write of the value ngx-mask just reported is skipped by ngx-mask itself, and a write of the text already shown moves no caret.
- **No Template Binding**: binding the model as `[value]` would do the same, but under `showMaskTyped` the binding's own `ngOnChanges` re-renders the old value first and reports it back, so the write is lost. The upstream defect is in [`impl/backlog.md`](../impl/backlog.md).
- **Empty Date Or Time**: ngx-mask renders an empty value as its slots, again from a microtask of its own, so the `emptyHint` a resting field shows is written in a microtask after it.

---

## Where The Value Ends

`endOfMaskedValue` in `helpers/input.helpers.ts` is the only rule with any arithmetic in it, and both jobs use it: the keyboard selection stops there, and a click is clamped to it.

A display with no placeholder left is all content, trailing literals included. One with placeholders left ends after the last filled position, and the separator drawn between that position and the first empty slot belongs to the unused area, so `079 123 __ __` ends at 7, not 8 or 13.

Which character marks an empty slot is ngx-mask's `placeHolderCharacter`, and it is settable. Every masked field therefore **binds** it rather than inheriting it, so a global `provideNgxMask` cannot change what the caret rules read while they carry on looking for `_`. `BaseField.maskPlaceholderCharacter` is what the caret rules ask; `BaseTextField` overrides it for `input-field` and `textarea-field` from their merged config, and the date and time fields pin it.

One combination cannot be made to work: a placeholder the mask can also produce as content, through a token pattern that accepts it or a literal in the mask. The rendered text is then genuinely ambiguous, and no reading of it can be right. `isPlaceholderAmbiguous` detects exactly that and the two mask fields warn, naming the field and the character.

---

## Invariants

- The rules run on focus entry and never again. Nothing re-applies them on a repaint, a value change or a second click.
- A caret never lands behind the value. A click aimed into the unused slots collapses at the end of what is filled.
- Focusing a field does not change its value. `date-field` hands its display to ngx-mask only while nothing has been typed, because a half-typed date survives focus moving onto the field's own calendar and back.
- An `email` input has no caret API: `selectionStart` is `null` and `setSelectionRange` throws. Keyboard entry selects it with `select()`, and a written value moves no caret, which the browser already puts at the end. ngx-mask has no such guard, so an `email` field takes no mask.
- `dropdown-field` and `select-field` are out of scope: their editors are `readonly`, so there is no caret to place. `dropdown-field` collapses the selection on focus instead, because Chrome's `Tab` select-all would paint its display-only label.
