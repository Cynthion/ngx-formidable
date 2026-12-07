# Fields

How the library's fields behave: what every field shares, how options are supplied, where a panel opens, what the keyboard does, which types the input field takes, and how dates, times and masks are configured.

Which field to pick, and the full input list for each, is in [Components](components.md). What goes _around_ a field (label, prefix, suffix, hint, required marker) is in [Decoration](decoration.md). How a field binds to each forms API is in [Forms](forms.md).

## What Every Field Shares

Every field is Angular's `FormValueControl`: `[formField]`, `[formControl]`, `formControlName` and `ngModel` all bind it through its `value`, and each forms API writes the state it holds into the field's inputs.

| Input         | Does                                                                                              |
| :------------ | :------------------------------------------------------------------------------------------------ |
| `name`        | The native `name` of the field's control. `[formField]` writes it                                 |
| `placeholder` | Placeholder text. A field with one leaves an `inside` label nothing to rest in                    |
| `readonly`    | Blocks edits and leaves the tab order. A click or `focus()` still focuses it, focus ring included |
| `disabled`    | Blocks edits and leaves the tab order                                                             |
| `required`    | Marks the label and sets `aria-required`, and validates nothing. See [Decoration](decoration.md)  |
| `autoFocus`   | Focuses the field once its view is ready                                                          |
| `revealOn`    | When the field's messages appear, see [Validation](validation.md)                                 |

`readonly`, `disabled` and `required` come from the forms API wherever it holds them. A binding by hand is needed only where the API does not hold one, as **Compatibility By Feature** in [Forms](forms.md) lists, and never beside `[formField]`, which owns all three.

| Output        | Emits                                                  |
| :------------ | :----------------------------------------------------- |
| `valueChange` | The new value, for a user's edit and never otherwise   |
| `touch`       | As the last act of a blur, when focus leaves the field |

---

## Focus

Every field has a `focus()` method. `autoFocus` calls it once the view is ready, which is how a field is focused on page load:

```html
<!-- focused on load -->
<formidable-input-field
  [autoFocus]="true"
  [formField]="form.firstName" />

<!-- or from anywhere that can reach the field -->
<formidable-dropdown-field
  #nationality
  [formField]="form.nationality" />
<button
  type="button"
  (click)="nationality.focus()">
  Jump to Nationality
</button>
```

> **Note:** Focusing never opens a panel, so a focused field is ready for input without a list covering the page. What opens one is in **Panels**. A `disabled` field ignores `focus()` entirely.

### The Caret On Focus

| Field Holds          |     Focused By     | Caret Lands                                                    |
| :------------------- | :----------------: | :------------------------------------------------------------- |
| Nothing              | Keyboard / Pointer | At the front, wherever the pointer aimed                       |
| Text or a value      |      Keyboard      | Selecting the content, so the next character typed replaces it |
| Text or a value      |      Pointer       | Where the click landed, and never behind the value             |
| A display-only label | Keyboard / Pointer | Nowhere: nothing is selected                                   |

`focus()` and `autoFocus` count as the keyboard. A display-only label is the value `dropdown-field` shows: typing there searches the options and never replaces the label, so there is nothing to select it for. `textarea-field` is the exception and keeps the browser's own behaviour: a caret and no selection.

The rules run on the way in and then stop. Clicking again, moving the caret, typing or a repaint never re-runs them, so a field is never locked to one caret position; leaving the field and coming back reads the rules again against whatever it holds by then. Focusing a field never changes its value, and the rules are the same in every browser.

---

## Options

Five fields take options: `select-field`, `dropdown-field`, `combobox-field`, `radio-group-field` and `checkbox-group-field`. Options come from an input, from projected components, or from both at once.

```html
<formidable-dropdown-field
  [options]="hobbyOptions"
  [defaultOption]="{ value: '', label: 'None' }"
  [formField]="form.hobby">
  <!-- projected options may sit anywhere inside the field, including in a @for or a wrapper element -->
  <formidable-field-option [value]="'gardening'">Gardening</formidable-field-option>
</formidable-dropdown-field>
```

| Input               | Does                                                                                           |
| :------------------ | :--------------------------------------------------------------------------------------------- |
| `options`           | The option list, as `FormidableOption[]`                                                       |
| `defaultOption`     | One option pinned to the top, exempt from `sortFn` and from filtering                          |
| `defaultOptionMode` | `'always'` (pinned whatever else is there) or `'fallback'` (only when the list would be empty) |
| `sortFn`            | Comparator applied to the combined list                                                        |
| `noOptionsText`     | What an empty list says                                                                        |

> **Warning:** A projected option must be written inside the field's element. An option in a shared template declared outside the field cannot join it, wherever it renders.

- **An Option Owns Its Own Content**: anything projected into `formidable-field-option` becomes that option's template, which is how an option carries a subtitle, an icon or highlighted match text. Its `match` input overrides how the combobox filter matches it.
- **The Combobox Filters, And Reports The Filter**: typing narrows the list to the options whose `match` accepts the text, by default a case-insensitive substring of the label. It also emits the text as `filterChange`, so the options can be fetched or ranked for it instead (fuzzy, a server call). An option's own `match` keeps what a substring would exclude.
- **`filterChange` Reports More Than Typing**: a value written from outside, focused or not, takes the text and the filter with it: to its option's label, or to nothing while no option carries the value. Those moves are reported too, so the supplied list can follow the value the field was given. Without them, a value written from outside names an option the filter has excluded, and the field has nothing to display it with. The one thing never reported is the field's own narrowing while it is **focused**: there the typed text is the filter, and reporting would pull the list out from under the user.
- **The Filter Is Writable**: `filter` is a model, so `[(filter)]` keeps a component signal in step with it, and a write reaches the field, to seed it or to empty it. A write is not typing: it opens no panel and picks nothing. Nor is the filter the input's text: after a pick the input shows the label, and the filter keeps what was typed to find it; a write never replaces a pick's label, only text typed without one. So emptying the field takes both, the value to empty a pick and the filter to empty text typed without one: while nothing is picked the value is `null` already, and writing it alone changes nothing. `clear()` empties both as the user's edit, and is what the **Clear Button** in [Decoration](decoration.md) calls.
- **The Combobox Opens On The Whole List Behind A Pick**: opened while its input shows the pick, or nothing, the field empties its filter, which `filterChange` reports, so the whole list shows with the pick in it, scrolled to it. Opened on text typed without a pick, the list stays narrowed to it. What opens it is in **Panels**.
- **A Panel Checks The Selected Option**: the dropdown and the combobox draw a check at the end of the option holding the value. Every option keeps room for it, so a pick never rewraps a label. The groups mark theirs in the option's radio or checkbox instead.
- **An Action Row Is Not A Value**: `dropdown-field` and `combobox-field` take an `actionOption`: an entry at the end of the list that runs an action instead of committing a value. `actionOptionMode` decides whether it is always there or only when the list would otherwise be empty. The field closes its panel, runs the action and touches nothing else.

An action entry that opens a dialog for a new address:

```ts
readonly filter = signal('');
readonly addresses = signal<FormidableOption[]>([...ADDRESSES]);

readonly addAddress: FormidableActionOption = {
  value: 'add-address',
  label: 'Add A New Address…',
  action: () => this.createAddress()
};

private async createAddress(): Promise<void> {
  const created = await this.dialog.open(NewAddressDialog, { street: this.filter() });
  if (!created) return;

  this.addresses.update((list) => [...list, created]);
  this.form.address().value.set(created.value);
}
```

```html
<formidable-combobox-field
  [options]="addresses()"
  [actionOption]="addAddress"
  [formField]="form.address"
  (filterChange)="filter.set($event)" />
```

The recipe relies on three facts:

- **The Typed Text Is Available**: `filterChange` carries it, which is what lets the dialog open on "Wiesenstrasse 5" rather than on nothing.
- **The Order Of The Two Writes Does Not Matter**: a value no option carries yet stays in the model, and the field selects it once its option arrives.
- **The List Still Reports Itself Empty**: `noOptionsText` renders beside the action entry rather than being replaced by it: nothing matched _and_ here is what to do about it.

---

## Panels

`dropdown-field`, `combobox-field` and `date-field` render their content in a panel, placed by `panelPosition`. `select-field` opens the browser's own list instead, which none of this section applies to.

| Field            | A Click Opens The Panel                                     | `openOnClick` |
| :--------------- | :---------------------------------------------------------- | :-----------: |
| `dropdown-field` | Anywhere on the field, which is one toggle                  |      No       |
| `combobox-field` | On the toggle, and into the input                           |      Yes      |
| `date-field`     | On the toggle only; a click into the input places the caret |      No       |

`openOnClick` set to `false` on the combobox leaves a click into its input to the caret; its toggle and the keys still open the panel. Typing opens the dropdown's and the combobox's as well, and the keys are in **Keyboard**.

| Value   | Places The Panel                                                               |
| :------ | :----------------------------------------------------------------------------- |
| `left`  | Anchored to the field's left edge                                              |
| `right` | Anchored to the field's right edge                                             |
| `full`  | Anchored across the field's full width                                         |
| `sheet` | Fixed across the bottom of the viewport, full width, square at the screen edge |

The three anchored values flip above the field when the panel fits there and not below, measured within the viewport and every ancestor that clips its overflow, and adopt the two field corners they sit against so the pair reads as one box. An open panel keeps its side while it still fits there, however its list changes under it, and moves only once that side has no room left and the other has. A sheet never flips.

Opening a panel scrolls the field, or the panel, into view, but only the one that the viewport actually cuts off.

The dropdown's and the combobox's panels are resizable. A handle along the panel's far edge, the bottom below the field and the top above it, drags the height the panel may take: away from the field for more options, towards it for fewer. A list narrowed under that height still shrinks the panel to its rows, and no drag goes below `--formidable-panel-min-height`. The height holds for as long as the field lives, through closing and reopening, and nothing persists it beyond that; a double-click on the handle returns the panel to the height its theme gives it. The handle takes a pointer only, since the panel keeps focus in the field's input. A sheet and the calendar have no handle.

```html
<formidable-date-field
  [panelPosition]="'sheet'"
  [formField]="form.birthdate" />
```

> **Warning:** A sheet is `position: fixed`. Any ancestor with a `transform`, `filter` or `contain` turns it back into an ordinary absolute box, so those stay off the elements the field sits in.

A sheet keeps focus in the field's input, as every panel does, because that is what makes the combobox type-ahead. A soft keyboard can therefore cover it.

Whatever the placement, the calendar scales to the width its panel has: `--formidable-date-field-panel-width` is the width it _prefers_, not one it is fixed at.

---

## Icons

`select-field`, `dropdown-field`, `combobox-field` and `date-field` draw a toggle at their right edge, the date field's calendar draws its month arrows, the dropdown's and the combobox's panels check the selected option, a `clearable` field draws its clear button, and a `password` field its password toggle. The library's own are chevrons, a check, a cross and an eye. A provider replaces them app-wide; a projected icon replaces a toggle's per field.

**App-Wide**: `provideNgxFormidable` takes an `icons` object. Each icon is a component and the inputs to render it with, so an icon library's component goes in as it is:

```ts
provideNgxFormidable({
  icons: {
    fieldToggle: { component: AppIcon, inputs: { name: 'expand' } },
    fieldToggleOpen: { component: AppIcon, inputs: { name: 'collapse' } },
    dateFieldToggle: { component: AppIcon, inputs: { name: 'calendar' } },
    dateFieldPanelPrevious: { component: AppIcon, inputs: { name: 'chevron-left' } },
    dateFieldPanelNext: { component: AppIcon, inputs: { name: 'chevron-right' } },
    fieldClear: { component: AppIcon, inputs: { name: 'close' } }
  }
});
```

- **Unset Stays The Library's**: an icon left out keeps the library's own.
- **Open And Closed**: `fieldToggleOpen` shows while the panel is open; unset, `fieldToggle` stays. The select never shows it, because a page cannot ask whether a native list is open.
- **Selected Option**: `fieldOptionSelected` replaces the check on the selected option of the dropdown's and the combobox's panels.
- **Password Toggle**: `inputFieldPasswordToggle` shows while the password is hidden, `inputFieldPasswordToggleShown` while it shows; unset, `inputFieldPasswordToggle` stays. The library's own eye is struck through while the password shows.
- **The Date Field's Own**: `dateFieldToggle` and `dateFieldToggleOpen` replace the toggle on the date field only, so a calendar can open from a calendar icon while a list opens from a chevron. Unset, `dateFieldToggleOpen` keeps `dateFieldToggle`; without either, the date field takes `fieldToggle` and `fieldToggleOpen`.
- **One Size**: every icon sits centred in a box of `--formidable-icon-size`, which is also its `1em`, so an icon sized in `em`, as most icon components are, fills it. The library's own fill it too, drawn on the 24-unit grid most icon sets use, so an icon from such a set matches their scale.
- **Text Color**: the library's own are stroked in the text color, so they follow the field's state colors. A provided icon drawn in `currentColor` does the same.
- **Month Arrows Are Copies**: the calendar rebuilds its buttons on every draw, opening included, so each draw copies the icon in. An icon that renders its content later, such as one that fetches its SVG, shows from the next draw, and nothing inside the copy reacts to input.
- **Scoped By Providing**: `FORMIDABLE_ICONS` in a component's `providers` gives the fields it renders icons of their own, the way `FORMIDABLE_DEFAULTS` is scoped in [Getting Started](getting-started.md).
- **No Policy Rule**: the library's own are inline SVG, so a Content Security Policy needs no `img-src` rule for them.

**Per Field**: content projected with `[formidableFieldToggleIcon]`, such as an icon component, replaces the toggle's icon, the provided one included, for as long as it renders, so an `@if` around it can switch between the two. Its size, color and hover feedback are the projected content's own.

```html
<formidable-date-field [formField]="form.birthdate">
  <span formidableFieldToggleIcon>📅</span>
</formidable-date-field>
```

The select's toggle overlays the native control, so a click on a projected icon still opens its list.

---

## Keyboard

Every control is operable from the keyboard. Disabled and readonly fields ignore navigation.

- **Panel**: the dropdown, combobox or date overlay. A panel closes on `Esc`, on `Tab`, on a pick, and on a click outside the field.
- **Segment**: the part of the `unicodeTokenFormat` under the caret: the year, month or day of a date field, the hour, minute, second or AM/PM of a time field.

| Key                  | Inputs / Textareas | Dropdown / Combobox                                 | Radio / Checkbox Groups | Date Field                                         | Time Field                |
| :------------------- | :----------------- | :-------------------------------------------------- | :---------------------- | :------------------------------------------------- | :------------------------ |
| `Tab`                | Move to next       | Close panel (if open), then move                    | Move to next            | Close panel (if open), then move                   | Move to next              |
| `Shift` + `Tab`      | Move to previous   | Close panel (if open), then move                    | Move to previous        | Close panel (if open), then move                   | Move to previous          |
| `Enter`              |                    | If panel open: pick highlighted option              | Pick highlighted option | Parse and accept the date, and close the panel     | Parse and accept the time |
| `Esc`                |                    | If panel open: close panel                          |                         | Parse and accept the date; if panel open: close it |                           |
| `Space`              |                    | Typed like any character, see **Type-Ahead**        | Pick highlighted option |                                                    |                           |
| `Arrow Up`           |                    | If open: previous option (wraps)                    | Previous option (wraps) | If panel open: previous week; else segment up      | Segment up                |
| `Arrow Down`         |                    | If closed: open panel; if open: next option (wraps) | Next option (wraps)     | If panel open: next week; else segment down        | Segment down              |
| `Alt` + `Arrow Up`   |                    | If panel open: close panel                          |                         | Close panel                                        |                           |
| `Alt` + `Arrow Down` |                    | Open panel                                          |                         | Open panel                                         |                           |
| `Arrow Left`         |                    |                                                     |                         | If panel open: previous day; else move caret       | Move caret                |
| `Arrow Right`        |                    |                                                     |                         | If panel open: next day; else move caret           | Move caret                |

An empty cell is a key the field does not act on, and it keeps its native effect: `Enter` on a dropdown or combobox with its panel closed submits the form, and `Esc` with no panel open reaches the dialog around the field. Picking a highlighted option in a checkbox group toggles it. A click on a group's option moves the highlight there, so the arrows walk on from it. Arrows skip disabled and readonly options, and the highlight never rests on one: when the list changes, a highlight whose option can no longer be picked, the selected one included, moves to the next option that can.

The rest keep the platform's keys: `select-field` is a native `<select>` and `slider-field` a native range input. `toggle-field` flips on `Space` and `Enter`.

### Type-Ahead

Typing into a dropdown builds a short buffer and highlights the first option whose label starts with it. Backspace edits the buffer, the first character opens a closed panel, and the buffer clears itself after a pause.

The combobox has no buffer: what is typed is its filter, and typing an option's exact label picks it. Typing anything else lets the pick go at once.

### Stepping A Date Or Time Segment

`ArrowUp` and `ArrowDown` step the segment under the caret and leave it selected, so repeated arrows stay on it and the next digit typed replaces it.

- **The First Arrow Fills An Empty Field**: `ArrowUp` and `ArrowDown` alike, a date with `defaultDate`, else today, kept within `minDate` and `maxDate`; a time with the current time, to the format's precision. The arrows step from there.
- **A Date Step Past A Limit Is Refused**: a step that would leave `minDate` or `maxDate` is refused rather than clamped.
- **A Plain `ArrowDown` Does Not Open The Date Panel**: `Alt` plus the arrows works the panel, per the ARIA combobox pattern.

---

## Dates And Times

Both fields parse and format through one `unicodeTokenFormat`, a [date-fns token string](https://date-fns.org/docs/format), and both hold a `Date | null`.

| Input                | Does                                                                |
| :------------------- | :------------------------------------------------------------------ |
| `unicodeTokenFormat` | The token string the field masks, parses and formats with           |
| `emptyHint`          | What an empty, unfocused field shows: `'underscores'` or `'format'` |

> **Note:** A focused empty field always shows underscore slots, whatever `emptyHint` says.

- **Typed Text Commits On Blur**: a half-typed date is not a date, so what is typed reaches the model on blur or on `Enter`. The arrow keys and the calendar commit at once.
- **Text That Does Not Parse Stays As Typed**: the model keeps its value, and the field reports a `parse` error to whichever forms API binds it, which the decorator renders once revealed. Text that parses again drops it.
- **Emptying The Text Commits `null`**: at once, with no error.
- **Clearing Takes `clear()`**: text typed but not committed is not the value, so while the model is `null` already, writing `null` changes nothing, and the text commits on the next blur. `clear()` commits `null` as the user's edit and drops that text with its `parse` error. The **Clear Button** in [Decoration](decoration.md) calls it.
- **A Commit Writes One Part**: a date field writes its day at local midnight, a time field its time on 1 January 1970. A value written by application code keeps its other part until the user commits.
- **Names Are Read In Any Case**: `15 dec 2024` parses against `dd MMM yyyy`, and `02:30 pm` against `hh:mm a`. The commit shows the format's own case, `15 Dec 2024` and `02:30 PM`.
- **A Date Format Without A Year Takes 2000**: a leap year, so `29.02` parses against `dd.MM`. One without a month takes January.
- **A Two-Digit Year**: `yy` reads `00` to `49` as 20xx, and `50` to `99` as 19xx. Any other year takes `yyyy`.

The date field passes a set of options straight through to [Pikaday](https://github.com/Pikaday/Pikaday): `minDate`, `maxDate`, `firstDay`, `i18n`, `yearRange`, `disableWeekends`, `disableDayFn` and the rest, listed in [Components](components.md). Each is applied to the calendar when it changes at runtime.

---

## Input Types

`input-field` takes the native `type` of its `<input>`, `text` by default. The model is the text in every type.

| Type       | Use For          | Notes                                                                                |
| :--------- | :--------------- | :----------------------------------------------------------------------------------- |
| `text`     | Any other text   |                                                                                      |
| `password` | A password       | Hides the text, and adds **The Password Toggle**. Edge's own reveal button is hidden |
| `email`    | An email address | Takes no `mask`: it has no caret, which ngx-mask needs. A mask on it logs a warning  |
| `tel`      | A phone number   |                                                                                      |
| `url`      | A web address    |                                                                                      |
| `search`   | A search term    | The browser's own clear button is hidden; `clearable` adds the field's own           |

```html
<formidable-input-field
  type="password"
  autocomplete="current-password"
  [formField]="form.password" />
```

- **Autofill**: `autocomplete` is `off` until set. A sign-in form sets `current-password` and a sign-up form `new-password`, so a password manager fills and saves the field.
- **Native Submit**: the `<input>` carries `name` and `type`, so a form a server receives without Angular posts it as it would a plain input.
- **The Caret**: keyboard focus selects the text in every type, `email` included, as **The Caret On Focus** describes.
- **No Number**: a `number` input reports an empty value while text such as `-` or `1e` is half typed. A number is a `mask`, such as `separator.2`, on a `text` field, or a `slider-field`.

### The Password Toggle

A `password` field draws an eye at its right edge. Pressing it shows the text, and pressing it again hides it. The model is left alone, and a click keeps focus and the caret in the field, so typing goes on.

- **Keyboard**: `Tab` from the field reaches the toggle, `Enter` or `Space` presses it.
- **Accessible Name**: `Show password`, with `aria-pressed` reporting whether the text shows. `FORMIDABLE_PASSWORD_TOGGLE_LABEL` replaces the wording:

```ts
providers: [{ provide: FORMIDABLE_PASSWORD_TOGGLE_LABEL, useValue: 'Passwort anzeigen' }];
```

- **Only While Editable**: a `readonly` or `disabled` field has no toggle, and its text is hidden again.
- **Beside A Suffix**: a projected suffix and the clear button sit between the value and the toggle, as they do beside a panel toggle.
- **Opt Out**: `passwordToggle` set to `false` leaves the toggle out.
- **Icons**: `inputFieldPasswordToggle` and `inputFieldPasswordToggleShown`, see **Icons**.

---

## Masking

`input-field` and `textarea-field` mask through [ngx-mask](https://github.com/JsDaddy/ngx-mask), and take almost all of its options. An `email` input field takes no mask, see **Input Types**. Config resolves in three layers: a per-field `maskConfig` overrides the app-wide defaults, which override the library's own. A masked field writes the model on every keystroke, as an unmasked one does.

- **The Model Is What ngx-mask Reports**: the mask's literals stay out of the model unless `dropSpecialCharacters` is `false`. Typing `0791234567` into `000 000 00 00` writes `0791234567`, and `079 123 45 67` under `{ dropSpecialCharacters: false }`. A value written into the field renders through the mask either way.
- **Two Lengths**: a rule such as `pattern()` or `minLength()` reads the model. The native `minlength` and `maxlength` count the text the editor shows, literals included, and `[formField]` writes a `minLength()` or `maxLength()` rule into them. On a masked field the two count different texts, so a length is stated with `pattern()`.

### Per Field

```html
<formidable-input-field
  [mask]="'000.00'"
  [maskConfig]="{ prefix: 'CHF ', decimalMarker: ',' }"
  [formField]="form.price" />
```

`mask` turns masking on; `maskConfig` is optional on top of it.

### App-Wide

```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [...provideNgxFormidable({ globalMaskConfig: { validation: true, dropSpecialCharacters: true } })]
};
```

It lands on the `FORMIDABLE_MASK_DEFAULTS` token.

> **Warning:** `placeHolderCharacter` set through ngx-mask's own `provideNgxMask` does not reach a field: every masked field binds it itself. It is set per field through `maskConfig`, or app-wide through `globalMaskConfig`, and the display and the caret move together.

The slot character has to be one the mask cannot produce on its own. Where a token pattern accepts it, or the mask draws it as a literal, a filled position and an empty one look identical and the field cannot tell them apart. The field logs a warning naming itself when it spots the collision. The default `_` is safe for every built-in pattern; a mask like `000_000`, or a custom pattern such as `/\w/` that accepts `_`, needs a different character.

```html
<formidable-input-field
  [mask]="'XXXXXX'"
  [maskConfig]="{ patterns: wordPatterns, placeHolderCharacter: '•' }"
  [formField]="form.serial" />
```

### The Caret In A Masked Field

A mask renders a `_` slot for every character not yet typed. Those slots are not a value, so they are not somewhere the caret goes: [The Caret On Focus](#the-caret-on-focus) is the whole rule, and a mask only changes where the content is taken to end.

| Mask State        | Counts As | Content Ends                                                           |
| :---------------- | :-------: | :--------------------------------------------------------------------- |
| Nothing but slots |   Empty   | At the front: literals and unfilled slots are not a value              |
| Some filled       |  Content  | After the last filled slot, short of the separator leading to the rest |
| Every slot filled |  Content  | After the whole display, trailing literals included                    |

So keyboard focus on `12/3_/____` selects `12/3` and stops, and a click anywhere in the empty tail of `079 ___ __ __` puts the caret behind the `9`, not out among the slots.

`Arrow Left` and `Arrow Right` always move the caret. Select all covers the text that has been typed and never the slots, so it selects nothing in a field holding only slots.

---

## Related

- [Components](components.md): every public component, directive, token and type
- [Forms](forms.md): how the fields meet Signal Forms, reactive forms and template-driven forms
- [Decoration](decoration.md): labels, adornments, prefixes, suffixes, hints, required marker
- [Custom Fields](custom-fields.md): building a custom field or option
