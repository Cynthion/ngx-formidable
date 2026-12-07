import { NgComponentOutlet } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { FORMIDABLE_ICONS, FormidableIcons } from '../../models/formidable.model';

const EYE = 'M2 12Q12 2 22 12Q12 22 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z';

/** The library's own icons on the 24-unit grid most icon sets draw on: one polyline each, a path where it curves. */
const SHAPES: Record<keyof FormidableIcons, { readonly points: string } | { readonly d: string }> = {
  fieldClear: { points: '7 7 17 17 12 12 7 17 17 7' },
  fieldOptionSelected: { points: '5 12.5 9.5 17 19 7.5' },
  fieldToggle: { points: '4.25 7.75 12 15.5 19.75 7.75' },
  fieldToggleOpen: { points: '4.25 16.25 12 8.5 19.75 16.25' },
  dateFieldToggle: { points: '4.25 7.75 12 15.5 19.75 7.75' },
  dateFieldToggleOpen: { points: '4.25 16.25 12 8.5 19.75 16.25' },
  dateFieldPanelPrevious: { points: '16.25 4.25 8.5 12 16.25 19.75' },
  dateFieldPanelNext: { points: '7.75 4.25 15.5 12 7.75 19.75' },
  inputFieldPasswordToggle: { d: EYE },
  inputFieldPasswordToggleShown: { d: `${EYE}M4 4L20 20` }
};

/** The provided icons an unset one falls back to, in order, before the library's own. */
const FALLBACKS: Partial<Record<keyof FormidableIcons, (keyof FormidableIcons)[]>> = {
  fieldToggleOpen: ['fieldToggle'],
  inputFieldPasswordToggleShown: ['inputFieldPasswordToggle'],
  dateFieldToggle: ['fieldToggle'],
  dateFieldToggleOpen: ['dateFieldToggle', 'fieldToggleOpen', 'fieldToggle']
};

/**
 * Draws one of the library's icons: the one `FORMIDABLE_ICONS` provides under `name` or, unset, under its
 * `FALLBACKS`, else the library's own as inline SVG, which no Content Security Policy can block. Internal; a consumer replaces an icon
 * through `FORMIDABLE_ICONS` or by projecting `[formidableFieldToggleIcon]`.
 */
@Component({
  selector: 'formidable-field-icon',
  templateUrl: './field-icon.html',
  styleUrls: ['./field-icon.scss'],
  imports: [NgComponentOutlet],
  host: { 'aria-hidden': 'true' }
})
export class FieldIcon {
  private readonly icons = inject(FORMIDABLE_ICONS);

  public readonly name = input.required<keyof FormidableIcons>();

  protected readonly icon = computed(() =>
    [this.name(), ...(FALLBACKS[this.name()] ?? [])].map((name) => this.icons[name]).find((icon) => icon)
  );
  protected readonly shape = computed(() => SHAPES[this.name()]);
}
