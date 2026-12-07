import { FormidableIcons } from '@cynthion/ngx-formidable';
import { ExampleIcon } from '../../../example-icon/example-icon';

/**
 * The SVGs the preview projects into the library's slots, and the icons the App Defaults provide in place of
 * the library's chevrons. Everything about projected markup — size, colour, hover feedback — belongs to the
 * page that projects it.
 */

const STROKE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

export const CALENDAR_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="M8 2v4" />
  <path d="M16 2v4" />
  <path d="M3 10h18" />
  <path d="M21 6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z" />
</svg>`;

export const MARKER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
  <circle cx="12" cy="10" r="2.5" />
</svg>`;

export const CHEVRONS_UP_DOWN_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="m7 15 5 5 5-5" />
  <path d="m7 9 5-5 5 5" />
</svg>`;

export const SPARK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="M12 3v4" />
  <path d="M12 17v4" />
  <path d="M3 12h4" />
  <path d="M17 12h4" />
  <path d="M6 6l2.5 2.5" />
  <path d="M15.5 15.5 18 18" />
  <path d="M18 6l-2.5 2.5" />
  <path d="M8.5 15.5 6 18" />
</svg>`;

// Deliberately not the library's own, so switching the App Defaults' icons shows on every toggle, month arrow,
// clear button, selected option and password toggle.
export const PLUS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="M5 12h14" />
  <path d="M12 5v14" />
</svg>`;

export const MINUS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="M5 12h14" />
</svg>`;

export const CALENDAR_PLUS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="M8 2v4" />
  <path d="M16 2v4" />
  <path d="M3 10h18" />
  <path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8" />
  <path d="M16 19h6" />
  <path d="M19 16v6" />
</svg>`;

export const CALENDAR_MINUS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="M8 2v4" />
  <path d="M16 2v4" />
  <path d="M3 10h18" />
  <path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8" />
  <path d="M16 19h6" />
</svg>`;

export const ARROW_LEFT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="M19 12H5" />
  <path d="m12 19-7-7 7-7" />
</svg>`;

export const ARROW_RIGHT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="M5 12h14" />
  <path d="m12 5 7 7-7 7" />
</svg>`;

export const ERASER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
  <path d="M22 21H7" />
  <path d="m5 11 9 9" />
</svg>`;

export const CIRCLE_CHECK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <circle cx="12" cy="12" r="9" />
  <path d="m8.5 12 2.5 2.5 4.5-5" />
</svg>`;

export const LOCK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <rect x="5" y="11" width="14" height="10" rx="2" />
  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
</svg>`;

export const LOCK_OPEN_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
  <rect x="5" y="11" width="14" height="10" rx="2" />
  <path d="M8 11V7a4 4 0 0 1 7.9-1" />
</svg>`;

const icon = (svg: string) => ({ component: ExampleIcon, inputs: { svg, size: 20 } });

/** What the App Defaults' `Custom` icons provide, the way a consumer's `provideNgxFormidable({ icons })` does. */
export const STUDIO_ICONS: FormidableIcons = {
  fieldToggle: icon(PLUS_SVG),
  fieldToggleOpen: icon(MINUS_SVG),
  dateFieldToggle: icon(CALENDAR_PLUS_SVG),
  dateFieldToggleOpen: icon(CALENDAR_MINUS_SVG),
  dateFieldPanelPrevious: icon(ARROW_LEFT_SVG),
  dateFieldPanelNext: icon(ARROW_RIGHT_SVG),
  fieldClear: icon(ERASER_SVG),
  fieldOptionSelected: icon(CIRCLE_CHECK_SVG),
  inputFieldPasswordToggle: icon(LOCK_SVG),
  inputFieldPasswordToggleShown: icon(LOCK_OPEN_SVG)
};
