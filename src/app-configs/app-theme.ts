import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

// PrimeNG takes its colours from the tokens in tailwind.css, so light and dark change in one place.
const colors = {
  primary: {
    color: 'var(--color-primary)',
    contrastColor: 'var(--color-primary-contrast)',
    hoverColor: 'var(--color-primary-dark)',
    activeColor: 'var(--color-primary-dark)',
  },
  highlight: {
    background: 'var(--color-primary-light)',
    focusBackground: 'var(--color-primary-light)',
    color: 'var(--color-primary)',
    focusColor: 'var(--color-primary)',
  },
  mask: { background: 'var(--backdrop)', color: 'var(--color-body)' },
  formField: {
    background: 'var(--color-surface)',
    disabledBackground: 'var(--color-sunken)',
    filledBackground: 'var(--color-sunken)',
    filledHoverBackground: 'var(--color-sunken)',
    filledFocusBackground: 'var(--color-sunken)',
    borderColor: 'var(--color-control)',
    hoverBorderColor: 'var(--color-muted)',
    focusBorderColor: 'var(--color-primary)',
    invalidBorderColor: 'var(--color-danger-text)',
    color: 'var(--color-heading)',
    disabledColor: 'var(--color-muted)',
    placeholderColor: 'var(--color-placeholder)',
    invalidPlaceholderColor: 'var(--color-placeholder)',
    iconColor: 'var(--color-muted)',
    shadow: 'none',
  },
  text: {
    color: 'var(--color-body)',
    hoverColor: 'var(--color-heading)',
    mutedColor: 'var(--color-muted)',
    hoverMutedColor: 'var(--color-body)',
  },
  content: {
    background: 'var(--color-surface)',
    hoverBackground: 'var(--color-sunken)',
    borderColor: 'var(--color-line)',
    color: 'var(--color-body)',
    hoverColor: 'var(--color-heading)',
  },
  overlay: {
    select: { background: 'var(--color-surface)', borderColor: 'var(--color-line)', color: 'var(--color-body)' },
    popover: { background: 'var(--color-surface)', borderColor: 'var(--color-line)', color: 'var(--color-body)' },
    modal: { background: 'var(--color-surface)', borderColor: 'var(--color-line)', color: 'var(--color-body)' },
  },
  list: {
    option: {
      focusBackground: 'var(--color-sunken)',
      selectedBackground: 'var(--color-primary-light)',
      selectedFocusBackground: 'var(--color-primary-light)',
      color: 'var(--color-body)',
      focusColor: 'var(--color-heading)',
      selectedColor: 'var(--color-primary)',
      selectedFocusColor: 'var(--color-primary)',
      icon: { color: 'var(--color-muted)', focusColor: 'var(--color-body)' },
    },
    optionGroup: { background: 'transparent', color: 'var(--color-heading)', fontWeight: '700' },
  },
  navigation: {
    item: {
      focusBackground: 'var(--color-sunken)',
      activeBackground: 'var(--color-sunken)',
      color: 'var(--color-body)',
      focusColor: 'var(--color-heading)',
      activeColor: 'var(--color-heading)',
      icon: { color: 'var(--color-muted)', focusColor: 'var(--color-body)', activeColor: 'var(--color-body)' },
    },
    submenuLabel: { background: 'transparent', color: 'var(--color-muted)' },
    submenuIcon: { color: 'var(--color-muted)', focusColor: 'var(--color-body)', activeColor: 'var(--color-body)' },
  },
};

const tableColors = {
  row: { stripedBackground: 'var(--color-surface)' },
};

// Solid colours, so the text stays readable over any page
const toastColor = (name: string) => ({
  background: `var(--color-${name}-light)`,
  borderColor: `var(--color-${name}-text)`,
  color: `var(--color-${name}-text)`,
  detailColor: 'var(--color-heading)',
  shadow: 'var(--shadow-overlay)',
});
const toastColors = {
  success: toastColor('success'),
  info: toastColor('info'),
  warn: toastColor('warning'),
  error: toastColor('danger'),
};

export const AppTheme = definePreset(Aura, {
  semantic: {
    transitionDuration: '150ms',
    focusRing: { width: '2px', style: 'solid', color: 'var(--color-primary)', offset: '2px' },
    formField: {
      paddingX: '0.875rem',
      paddingY: '0.5rem',
      borderRadius: 'var(--radius-md)',
      focusRing: { width: '1px', style: 'solid', color: 'var(--color-primary)', offset: '0' },
    },
    list: { padding: '0.375rem', option: { padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)' } },
    content: { borderRadius: 'var(--radius-md)' },
    overlay: {
      select: { borderRadius: 'var(--radius-md)', shadow: 'var(--shadow-overlay)' },
      popover: { borderRadius: 'var(--radius-lg)', shadow: 'var(--shadow-overlay)' },
      modal: { borderRadius: 'var(--radius-2xl)', shadow: 'var(--shadow-overlay)' },
    },
    colorScheme: { light: colors, dark: colors },
  },
  components: {
    datatable: {
      headerCell: {
        background: 'var(--color-hover)',
        hoverBackground: 'var(--color-hover)',
        color: 'var(--color-body)',
        borderColor: 'var(--color-line)',
        padding: '0.875rem 1.25rem',
        sm: { padding: '0.75rem 1.25rem' },
      },
      columnTitle: { fontWeight: '600' },
      bodyCell: { borderColor: 'var(--color-line)', padding: '0.875rem 1.25rem', sm: { padding: '0.75rem 1.25rem' } },
      row: { background: 'var(--color-surface)', hoverBackground: 'var(--color-hover)', color: 'var(--color-body)' },
      colorScheme: { light: tableColors, dark: tableColors },
    },
    toast: { root: { blur: '0', borderRadius: 'var(--radius-lg)' }, colorScheme: { light: toastColors, dark: toastColors } },
    paginator: { root: { padding: '0.75rem 1.25rem', background: 'transparent' } },
    skeleton: {
      colorScheme: {
        light: { root: { background: 'var(--color-sunken)', animationBackground: 'var(--color-hover)' } },
        dark: { root: { background: 'var(--color-sunken)', animationBackground: 'var(--color-line)' } },
      },
    },
  },
});
