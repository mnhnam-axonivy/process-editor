import type { Group, Widget } from '@axonivy/process-editor-inscription-protocol';
import { describe, expect, test } from 'vitest';
import { isMappingField, mappingKeyOf, shownGroups } from './field-mapping';

const script = (configKey: string): Widget => ({
  configKey,
  label: configKey,
  help: '',
  multiline: false,
  requiredType: '',
  widgetType: 'SCRIPT'
});
const select: Widget = { configKey: 'decision', label: 'Decision', help: '', items: [], multiline: false, widgetType: 'MULTI_SELECT' };
const help: Widget = { text: 'help', multiline: false, widgetType: 'LABEL' };

const groups: Group[] = [
  { name: 'Decision', widgets: [select] },
  { name: 'Input', widgets: [help, script('decision[m#a].input.amount'), script('decision[m#b].input.tier')] },
  { name: 'Output', widgets: [help, script('decision[m#a].output.discount')] },
  { name: 'Other', widgets: [script('note')] }
];

const shown = (decision?: string) => shownGroups(groups, decision === undefined ? {} : { decision });
const keysOf = (group?: Group) => group?.widgets.map(widget => ('configKey' in widget ? widget.configKey : 'label'));

describe('field mapping', () => {
  test('a key names its select, its value and its name', () => {
    expect(mappingKeyOf(script('decision[invoice-discount#discount].output.discountPercent'))).toEqual({
      selectKey: 'decision',
      value: 'invoice-discount#discount',
      name: 'output.discountPercent'
    });
    expect(mappingKeyOf(script('decision[m[1].x#d].input.a'))).toEqual({ selectKey: 'decision', value: 'm[1].x#d', name: 'input.a' });
    expect(mappingKeyOf(script('note'))).toBeUndefined();
    expect(mappingKeyOf(script('[m].input.a'))).toBeUndefined();
    expect(mappingKeyOf(script('decision[m].'))).toBeUndefined();
    expect(mappingKeyOf(help)).toBeUndefined();
  });

  test('only the widgets of the first chosen value are shown', () => {
    expect(keysOf(shown('m#a, m#b')[1])).toEqual(['label', 'decision[m#a].input.amount']);
    expect(keysOf(shown('m#b')[1])).toEqual(['label', 'decision[m#b].input.tier']);
    expect(keysOf(shown('m#a')[3])).toEqual(['note']);
  });

  test('a single-select shows the widgets of its value, commas included', () => {
    const singleSelect: Widget = { ...select, widgetType: 'SELECT' };
    const input = { name: 'Input', widgets: [script('decision[m#b].input.tier'), script('decision[a, b].input.x')] };
    const shownKeys = (decision: string) => keysOf(shownGroups([{ name: 'Decision', widgets: [singleSelect] }, input], { decision })[1]);
    expect(shownKeys('m#b')).toEqual(['decision[m#b].input.tier']);
    expect(shownKeys('a, b')).toEqual(['decision[a, b].input.x']);
  });

  test('a group of mapping widgets without a shown one disappears with its help', () => {
    expect(shown('m#a').map(group => group.name)).toEqual(['Decision', 'Input', 'Output', 'Other']);
    expect(shown('m#b').map(group => group.name)).toEqual(['Decision', 'Input', 'Other']);
    expect(shown().map(group => group.name)).toEqual(['Decision', 'Other']);
    expect(shown('m#a').map(group => group.mapping)).toEqual([false, true, true, false]);
  });

  test('the mapping fields go into the mapping table, other widgets stay', () => {
    expect(isMappingField(script('decision[m#a].input.amount'))).toBe(true);
    expect(isMappingField(script('note'))).toBe(false);
    expect(isMappingField(help)).toBe(false);
    expect(isMappingField(select)).toBe(false);
  });
});
