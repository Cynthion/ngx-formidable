import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { page, userEvent } from 'vitest/browser';
import { FORMIDABLE_PASSWORD_TOGGLE_LABEL, FormidableInputFieldType } from '../../../models/formidable.model';
import { provideNgxFormidable } from '../../../provide-ngx-formidable';
import { bindField, BindFieldOptions, BoundField, FORMS_APIS } from '../../../testing/bind-field';
import { configureFormidableTestBed, settle } from '../../../testing/test-bed';

/**
 * Per **Input Types** and **The Password Toggle** in `user/fields.md`: the input field renders its `type`, and
 * every type edits, renders a written value and selects itself on keyboard focus, `email` included, which has
 * no caret API. A `password` field adds a toggle that shows its text and never touches the model.
 *
 * A password input has no ARIA role, so the editor is found by its label.
 */

const TYPES: readonly FormidableInputFieldType[] = ['text', 'password', 'email', 'tel', 'url', 'search'];

const editor = () => page.getByLabelText('Answer').element() as HTMLInputElement;
const toggle = () => page.getByRole('button', { name: 'Show password' });
const toggleElement = () => document.querySelector<HTMLButtonElement>('.password-toggle');
const pressed = () => toggleElement()?.getAttribute('aria-pressed');

/** Binds a decorated input field labelled `Answer`, with a `Next` button after it. */
function bind({ inputs, ...options }: BindFieldOptions = {}): Promise<BoundField> {
  return bindField('input', 'signal', {
    decorated: true,
    decoration: '<div formidableFieldLabel>Answer</div>',
    after: '<button type="button">Next</button>',
    ...options,
    inputs: { type: 'password', ...inputs }
  });
}

/** A consumer's icon component. */
@Component({ template: '<i class="test-icon">{{ glyph() }}</i>' })
class TestIcon {
  readonly glyph = input('');
}

describe('input types', () => {
  beforeEach(() => configureFormidableTestBed());

  for (const type of TYPES) {
    it(`${type}: renders its type, edits the model and renders a written value, reporting no error`, async () => {
      // A render effect's error reaches the console, not the spec.
      const error = vi.spyOn(console, 'error');
      const bound = await bind({ inputs: { type } });

      expect(editor().type).toBe(type);

      await userEvent.type(editor(), 'a@b.ch');
      await expect.poll(bound.value).toBe('a@b.ch');

      await bound.write('c@d.ch');
      expect(editor().value).toBe('c@d.ch');
      expect(error).not.toHaveBeenCalled();
    });

    it(`${type}: keyboard focus selects the value, so typing replaces it`, async () => {
      const bound = await bind({ inputs: { type }, value: 'a@b.ch' });

      // Not `Tab`: Chromium selects on `Tab` by itself, so only focus without a pointer proves the field's own.
      editor().focus();
      await expect.element(page.getByLabelText('Answer')).toHaveFocus();
      await userEvent.keyboard('x');

      await expect.poll(bound.value).toBe('x');
    });
  }

  it('changes the type of a field already holding a value, and keeps the value', async () => {
    const bound = await bind({ inputs: { type: 'text' }, value: 'a@b.ch' });

    await bound.set('type', 'email');

    expect(editor().type).toBe('email');
    expect(editor().value).toBe('a@b.ch');
  });

  it('warns that an email field cannot take a mask', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined);

    await bind({ inputs: { type: 'email', mask: 'A*' } });

    expect(warn.mock.calls.filter(([text]) => String(text).includes('`email`'))).toHaveLength(1);
  });
});

describe('password toggle', () => {
  beforeEach(() => configureFormidableTestBed());

  for (const api of FORMS_APIS) {
    it(`shows and hides the text without touching the model, bound ${api}`, async () => {
      const bound = await bindField('input', api, {
        decorated: true,
        decoration: '<div formidableFieldLabel>Answer</div>',
        inputs: { type: 'password' },
        value: 'secret'
      });

      expect(editor().type).toBe('password');
      expect(pressed()).toBe('false');

      await userEvent.click(toggle());
      await expect.poll(() => editor().type).toBe('text');
      expect(pressed()).toBe('true');

      await userEvent.click(toggle());
      await expect.poll(() => editor().type).toBe('password');
      expect(pressed()).toBe('false');

      expect(bound.value()).toBe('secret');
      expect(bound.dirty()).toBe(false);
      expect(bound.events()).not.toContain('value');
    });
  }

  it('leaves focus and the caret in the editor, so typing goes on', async () => {
    const bound = await bind();

    await userEvent.type(editor(), 'sec');
    await userEvent.click(toggle());
    await expect.element(page.getByLabelText('Answer')).toHaveFocus();
    await userEvent.keyboard('ret');

    await expect.poll(bound.value).toBe('secret');
    expect(editor().type).toBe('text');
  });

  it('is reached by Tab after the editor and toggles with Space', async () => {
    await bind();

    await userEvent.click(editor());
    await userEvent.tab();
    await expect.element(toggle()).toHaveFocus();
    await userEvent.keyboard(' ');

    await expect.poll(() => editor().type).toBe('text');
  });

  it('is left out with `passwordToggle` false, and on every other type', async () => {
    const bound = await bind({ inputs: { passwordToggle: false } });
    expect(toggleElement()).toBeNull();

    await bound.set('passwordToggle', true);
    expect(toggleElement()).not.toBeNull();

    await bound.set('type', 'text');
    expect(toggleElement()).toBeNull();
  });

  for (const flag of ['readonly', 'disabled'] as const) {
    it(`goes away while ${flag}, hiding the text, and comes back hiding it`, async () => {
      const bound = await bind({ value: 'secret' });

      await userEvent.click(toggle());
      await expect.poll(() => editor().type).toBe('text');

      await bound.state({ [flag]: true });
      expect(toggleElement()).toBeNull();
      expect(editor().type).toBe('password');

      await bound.state({ [flag]: false });
      expect(pressed()).toBe('false');
      expect(editor().type).toBe('password');
    });
  }

  for (const decorated of [true, false]) {
    it(`sits inside the field's right edge and the value stops short of it, ${decorated ? '' : 'un'}decorated`, async () => {
      await bindField('input', 'signal', {
        decorated,
        decoration: '<div formidableFieldLabel>Answer</div>',
        inputs: { type: 'password', clearable: true },
        value: 'secret'
      });
      await userEvent.hover(document.querySelector('formidable-input-field')!);

      const field = document.querySelector<HTMLInputElement>('formidable-input-field input')!;
      const box = field.getBoundingClientRect();
      const style = getComputedStyle(field);
      const valueEnd = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
      const button = toggleElement()!.getBoundingClientRect();

      expect(button.left).toBeGreaterThanOrEqual(valueEnd);
      expect(button.right).toBeLessThanOrEqual(box.right);
      expect(Math.abs(button.top + button.height / 2 - (box.top + box.height / 2))).toBeLessThanOrEqual(0.5);

      const clear = document.querySelector('.clear-button')?.getBoundingClientRect();
      if (decorated) expect(clear!.right).toBeLessThanOrEqual(button.left);
    });
  }

  it('takes its accessible name from FORMIDABLE_PASSWORD_TOGGLE_LABEL', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: FORMIDABLE_PASSWORD_TOGGLE_LABEL, useValue: 'Passwort anzeigen' }]
    });
    await bind();

    await expect.element(page.getByRole('button', { name: 'Passwort anzeigen' })).toBeInTheDocument();
  });

  describe('icon', () => {
    const drawn = () => toggleElement()!.querySelector('path')?.getAttribute('d');
    const glyph = () => toggleElement()!.querySelector('.test-icon')?.textContent;
    const iconOf = (text: string) => ({ component: TestIcon, inputs: { glyph: text } });

    it("draws the library's eye, struck through while the text is shown", async () => {
      await bind();
      const hidden = drawn();

      await userEvent.click(toggle());
      await expect.poll(drawn).not.toBe(hidden);
      expect(drawn()).toMatch(/^M/);
    });

    it('draws a provided icon in both states, unless the shown one is provided too', async () => {
      TestBed.configureTestingModule({
        providers: provideNgxFormidable({ icons: { inputFieldPasswordToggle: iconOf('👁') } })
      });
      const fixture = (await bind()).fixture;

      expect(glyph()).toBe('👁');
      await userEvent.click(toggle());
      await settle(fixture);
      expect(glyph()).toBe('👁');
    });

    it('draws the shown icon while the text is shown', async () => {
      TestBed.configureTestingModule({
        providers: provideNgxFormidable({
          icons: { inputFieldPasswordToggle: iconOf('👁'), inputFieldPasswordToggleShown: iconOf('⊘') }
        })
      });
      await bind();

      expect(glyph()).toBe('👁');
      await userEvent.click(toggle());
      await expect.poll(glyph).toBe('⊘');
    });
  });
});
