---
sidebar_position: 3
---

Removed and Backward Incompatibility
====================================

:::tip[Developer Note]
  Since this version of Joomla has not been released yet, this page can change anytime.
:::

All the deprecated features that have now been removed and any backward incompatibilities.
There should be an explanation of how to mitigate the removals / changes.

## `moduleposition` Form Field Removed

- PR: https://github.com/joomla/joomla-cms/pull/49029
- File: libraries/src/Form/Field/ModulepositionField.php
- Description: The `moduleposition` form field (`Joomla\CMS\Form\Field\ModulepositionField`) and its legacy alias `JFormFieldModulePosition` have been removed. Core hasn't used the field since Joomla 4.0, and it has been broken since then: its "Select" button opens the `com_modules` positions view and calls the `jModalClose()` JavaScript function, and both were removed in Joomla 4.0.

A form that still uses `type="moduleposition"` now renders the field as a plain text input, because Joomla falls back to the `text` field type for unknown types. The value is still saved, but there is no position picker.

To let users select a position, use the `ModulesPosition` field from `com_modules` instead. It renders a list of the positions that are already used by modules of the given client (`site` or `administrator`). Options defined in the XML are added in front of them:

```xml
<!-- Old -->
<field
    name="position"
    type="moduleposition"
    label="COM_MODULES_FIELD_POSITION_LABEL"
/>

<!-- New -->
<field
    name="position"
    type="ModulesPosition"
    label="COM_MODULES_FIELD_POSITION_LABEL"
    client="site"
    addfieldprefix="Joomla\Component\Modules\Administrator\Field"
/>
```
