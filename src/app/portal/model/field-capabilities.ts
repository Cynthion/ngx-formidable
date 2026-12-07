import { FieldDecoratorLayout, FormidablePanelPosition } from '@cynthion/ngx-formidable';
import { PortalFieldKind, PortalFieldSpec } from './field-spec.model';

/**
 * What one field kind can actually be configured with. `decoratorLayout` is fixed per field component and is
 * not an input, and the layout decides two of the answers outright: only `horizontal` honours a label
 * position other than `outside`, and `vertical` renders no prefix or suffix at all.
 *
 * The table exists so a page whose claim is that everything is configurable never offers a control that
 * silently does nothing.
 */
interface PortalFieldCapabilities {
  readonly layout: FieldDecoratorLayout;
  /** Whether a label position other than `outside` is honoured. */
  readonly labelPositions: boolean;
  /** Whether a projected prefix and suffix render. */
  readonly adornments: boolean;
  readonly placeholder: boolean;
  readonly options: boolean;
  /** Whether the field takes an entry that runs an action instead of becoming a value. Panel fields only. */
  readonly actionOption: boolean;
  /** Where the field's panel opens by the library's own default, which differs per field. `null` for no panel. */
  readonly panel: FormidablePanelPosition | null;
  /** Whether the field takes a native `type`. */
  readonly inputType: boolean;
  readonly mask: boolean;
  readonly textLength: boolean;
  readonly locale: boolean;
  readonly range: boolean;
  /** Whether the field hands its filter text to the consumer, who supplies the narrowed list back. */
  readonly filter: boolean;
  /** Whether the field has a toggle that takes a projected icon. */
  readonly toggleIcon: boolean;
  /** Whether the field has an empty value to clear to, so `clearable` shows a button. */
  readonly clear: boolean;
}

const HORIZONTAL = { layout: 'horizontal', labelPositions: true, adornments: true } as const;
const VERTICAL = { layout: 'vertical', labelPositions: false, adornments: false } as const;
const INLINE = { layout: 'inline', labelPositions: false, adornments: true } as const;

const OFF = {
  placeholder: false,
  options: false,
  actionOption: false,
  panel: null,
  inputType: false,
  mask: false,
  textLength: false,
  locale: false,
  range: false,
  filter: false,
  toggleIcon: false,
  clear: false
} as const;

/** The capability table, keyed by field kind. Ships with the field model, before any editor reads it. */
export const FIELD_CAPABILITIES: Readonly<Record<PortalFieldKind, PortalFieldCapabilities>> = {
  'input': { ...HORIZONTAL, ...OFF, placeholder: true, inputType: true, mask: true, textLength: true, clear: true },
  'textarea': { ...HORIZONTAL, ...OFF, placeholder: true, mask: true, textLength: true, clear: true },
  'select': { ...HORIZONTAL, ...OFF, placeholder: true, options: true, toggleIcon: true, clear: true },
  'dropdown': {
    ...HORIZONTAL,
    ...OFF,
    placeholder: true,
    options: true,
    actionOption: true,
    panel: 'full',
    toggleIcon: true,
    clear: true
  },
  'combobox': {
    ...HORIZONTAL,
    ...OFF,
    placeholder: true,
    options: true,
    actionOption: true,
    panel: 'full',
    filter: true,
    toggleIcon: true,
    clear: true
  },
  'date': { ...HORIZONTAL, ...OFF, placeholder: true, panel: 'right', locale: true, toggleIcon: true, clear: true },
  'time': { ...HORIZONTAL, ...OFF, placeholder: true, locale: true, clear: true },
  'toggle': { ...INLINE, ...OFF },
  'slider': { ...VERTICAL, ...OFF, range: true },
  'radio-group': { ...VERTICAL, ...OFF, options: true },
  'checkbox-group': { ...VERTICAL, ...OFF, options: true },
  'counter': { ...HORIZONTAL, ...OFF, range: true }
};

/** Display names for the field kinds, used by the field list, the chips and the structure editor. */
export const FIELD_KIND_LABELS: Readonly<Record<PortalFieldKind, string>> = {
  'input': 'Input',
  'textarea': 'Textarea',
  'select': 'Select',
  'dropdown': 'Dropdown',
  'combobox': 'Combobox',
  'date': 'Date',
  'time': 'Time',
  'toggle': 'Toggle',
  'slider': 'Slider',
  'radio-group': 'Radio Group',
  'checkbox-group': 'Checkbox Group',
  'counter': 'Counter (custom field)'
};

/** The element a field kind renders as, which the markup serializer and parser both key off. */
export const FIELD_KIND_SELECTORS: Readonly<Record<PortalFieldKind, string>> = {
  'input': 'formidable-input-field',
  'textarea': 'formidable-textarea-field',
  'select': 'formidable-select-field',
  'dropdown': 'formidable-dropdown-field',
  'combobox': 'formidable-combobox-field',
  'date': 'formidable-date-field',
  'time': 'formidable-time-field',
  'toggle': 'formidable-toggle-field',
  'slider': 'formidable-slider-field',
  'radio-group': 'formidable-radio-group-field',
  'checkbox-group': 'formidable-checkbox-group-field',
  'counter': 'example-counter-field'
};

/** The class a field kind's component is exported as, which the exported component imports. */
export const FIELD_KIND_CLASSES: Readonly<Record<PortalFieldKind, string>> = {
  'input': 'InputField',
  'textarea': 'TextareaField',
  'select': 'SelectField',
  'dropdown': 'DropdownField',
  'combobox': 'ComboboxField',
  'date': 'DateField',
  'time': 'TimeField',
  'toggle': 'ToggleField',
  'slider': 'SliderField',
  'radio-group': 'RadioGroupField',
  'checkbox-group': 'CheckboxGroupField',
  'counter': 'ExampleCounterField'
};

/** A field's value type, as TypeScript spells it. `user/components.md` states each one beside its selector. */
export type PortalValueType = 'string' | 'string | null' | 'string[]' | 'Date | null' | 'boolean' | 'number';

/** What each kind writes into the model. The exported schema file types its model with it. */
export const FIELD_KIND_VALUE_TYPES: Readonly<Record<PortalFieldKind, PortalValueType>> = {
  'input': 'string',
  'textarea': 'string',
  'select': 'string | null',
  'dropdown': 'string | null',
  'combobox': 'string | null',
  'date': 'Date | null',
  'time': 'Date | null',
  'toggle': 'boolean',
  'slider': 'number',
  'radio-group': 'string | null',
  'checkbox-group': 'string[]',
  'counter': 'number'
};

/** What a field's key starts as: its value type's empty value, and a number its field's `min`. */
export function emptyValueOf(field: PortalFieldSpec): string | string[] | boolean | number | null {
  switch (FIELD_KIND_VALUE_TYPES[field.kind]) {
    case 'string':
      return '';
    case 'string[]':
      return [];
    case 'boolean':
      return false;
    case 'number':
      return field.min ?? 0;
    default:
      return null;
  }
}

/** The reverse lookup the markup parser needs. */
export const FIELD_KIND_BY_SELECTOR: ReadonlyMap<string, PortalFieldKind> = new Map(
  Object.entries(FIELD_KIND_SELECTORS).map(([kind, selector]) => [selector, kind as PortalFieldKind])
);
