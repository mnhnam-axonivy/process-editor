import type { ConfigurationData, Group, Script, Widget } from '@axonivy/process-editor-inscription-protocol';

export type MappingKey = { selectKey: string; value: string; name: string };

export type ShownGroup = Group & { mapping: boolean };

type UserConfig = ConfigurationData['userConfig'];

/**
 * A widget keyed <selectKey>[<value>].<name> maps a field of the value <value> of the select <selectKey>, e.g.
 * decision[invoice-discount#discount].output.discountPercent. The value may hold brackets and dots itself, so it ends
 * at the last "]." of the key.
 */
export const mappingKeyOf = (widget: Widget): MappingKey | undefined => {
  const configKey = 'configKey' in widget ? widget.configKey : '';
  const valueStart = configKey.indexOf('[');
  const valueEnd = configKey.lastIndexOf('].');
  if (valueStart < 1 || valueEnd < valueStart || valueEnd + 2 >= configKey.length || configKey.slice(0, valueStart).includes(']')) {
    return undefined;
  }
  return {
    selectKey: configKey.slice(0, valueStart),
    value: configKey.slice(valueStart + 1, valueEnd),
    name: configKey.slice(valueEnd + 2)
  };
};

const isMappingWidget = (widget: Widget) => mappingKeyOf(widget) !== undefined;

export const isMappingField = (widget: Widget): widget is Script => widget.widgetType === 'SCRIPT' && isMappingWidget(widget);

/** The value of a single-select, the first value of a multi-select. */
const selectedValue = (groups: Group[], userConfig: UserConfig, selectKey: string) => {
  const value = userConfig[selectKey];
  if (typeof value !== 'string') {
    return undefined;
  }
  const select = groups.flatMap(group => group.widgets).find(widget => 'configKey' in widget && widget.configKey === selectKey);
  return select?.widgetType === 'MULTI_SELECT' ? value.split(',')[0]?.trim() : value;
};

/** A group of mapping widgets disappears while none of them is shown, its help text included. */
export const shownGroups = (groups: Group[], userConfig: UserConfig): ShownGroup[] => {
  const isShown = (widget: Widget) => {
    const mappingKey = mappingKeyOf(widget);
    return !mappingKey || selectedValue(groups, userConfig, mappingKey.selectKey) === mappingKey.value;
  };
  return groups
    .map(group => ({
      ...group,
      mapping: group.widgets.some(isMappingWidget),
      widgets: group.widgets.filter(isShown)
    }))
    .filter(group => group.widgets.length > 0 && (!group.mapping || group.widgets.some(isMappingWidget)));
};
