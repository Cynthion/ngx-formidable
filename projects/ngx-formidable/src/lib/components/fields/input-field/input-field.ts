import { booleanAttribute, Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { NgxMaskDirective } from 'ngx-mask';
import {
  FORMIDABLE_FIELD,
  FORMIDABLE_PASSWORD_TOGGLE_LABEL,
  FormidableInputFieldType
} from '../../../models/formidable.model';
import { FieldIcon } from '../../field-icon/field-icon';
import { BaseTextField } from '../base-text-field';

/**
 * A single-line text input, optionally masked — a phone number, an IBAN. `textarea-field` is the multi-line
 * one. Its `type` makes it a password, an email address, a phone number, a URL or a search.
 *
 * `minLength` and `maxLength` are the native attributes and do not validate on their own; a rule in the
 * connected validator does that. Setting either alongside a `mask` that cannot satisfy it logs a warning.
 */
@Component({
  selector: 'formidable-input-field',
  templateUrl: './input-field.html',
  styleUrls: ['./input-field.scss'],
  imports: [NgxMaskDirective, FieldIcon],
  providers: [
    // required to provide this component as FormidableField
    {
      provide: FORMIDABLE_FIELD,
      useExisting: InputField
    }
  ]
})
export class InputField extends BaseTextField {
  protected readonly passwordToggleLabel = inject(FORMIDABLE_PASSWORD_TOGGLE_LABEL);

  constructor() {
    super();

    effect(() => {
      if (this.type() === 'email' && this.mask()) {
        console.warn(
          `[ngx-formidable] <${this.name() || 'formidable-input-field'}>: an \`email\` input has no caret, ` +
            `which ngx-mask needs. Leave the mask off, or use type="text".`
        );
      }
    });
  }

  protected doOnFocusChange(isFocused: boolean): void {
    if (isFocused) this.selectOnKeyboardFocus(this.editorRef().nativeElement, !!this.mask());
  }

  // #region FormidableField

  // The password toggle, which is only there while the user can edit.
  readonly hasInFieldToggle = computed(() => this.type() === 'password' && this.passwordToggle() && this.canEdit());

  // #endregion

  // #region Type

  /** The native `type`. `email` cannot take a `mask`. */
  public readonly type = input<FormidableInputFieldType>('text');

  /** Whether a `password` field shows the toggle that shows its text. */
  public readonly passwordToggle = input(true, { transform: booleanAttribute });

  // Whether the user asked to see the password. Hidden again whenever the toggle goes away.
  protected readonly isPasswordShown = linkedSignal({ source: this.hasInFieldToggle, computation: () => false });

  protected readonly editorType = computed(() => (this.isPasswordShown() ? 'text' : this.type()));

  protected togglePassword(): void {
    this.isPasswordShown.update((isShown) => !isShown);
  }

  // #endregion
}
