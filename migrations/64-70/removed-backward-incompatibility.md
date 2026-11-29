---
sidebar_position: 3
---

Removed and Backward Incompatibility
====================================

All the deprecated features that have now been removed and any backward incompatibilities.
There should be an explanation of how to mitigate the removals / changes.

## Removal of `Joomla\CMS\MVC\View\CanDo` class

- PR: https://github.com/joomla/joomla-cms/pull/47681
- Description: `Joomla\CMS\MVC\View\CanDo` was deprecated in 5.0 and has been removed in 7.0. The class has been moved to the
  compatibility plugin and will be removed completely in 8.0. `ContentHelper::getActions()` and the `$canDo` property of
  `FormView` and `ListView` are now plain `Joomla\Registry\Registry` objects, even when the compatibility plugin is enabled.
- Replacement: Use `Joomla\Registry\Registry` with an empty path separator.

```php
// Old:
$canDo = new \Joomla\CMS\MVC\View\CanDo();

// New:
$canDo = new \Joomla\Registry\Registry(null, '');
```

:::warning[Developer Note]
  The second argument is required. `CanDo` disabled the path separator of the `Registry`. With the default separator `.`,
  action names like `core.edit.state` are treated as a path. Since `core.edit` already has a value, `core.edit.state`
  and `core.edit.own` are then dropped without an error.
:::

Code that uses the result of `ContentHelper::getActions()` has to be changed when it used features of `CanDo`:

| Old                          | New                        |
|------------------------------|----------------------------|
| `$canDo->{'core.edit'}`      | `$canDo->get('core.edit')` |
| `$canDo->getProperties()`    | `$canDo->toArray()`        |
| `CanDo` as type declaration  | `Registry`                 |
