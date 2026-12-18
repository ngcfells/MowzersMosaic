import { THEME_PRESETS, checkTheme } from '../../src/ui/theme';

for (const id of ['meadow']) {
  const preset = THEME_PRESETS.find((item) => item.id === id)!;
  console.log(id);
  for (const check of checkTheme(preset.theme)) {
    console.log(' ', check.pass ? 'pass' : 'FAIL', check.essential ? '(essential)' : '', JSON.stringify(check).slice(0, 150));
  }
}
