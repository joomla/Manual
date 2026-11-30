---
sidebar_position: 1
---

New Features
============

:::tip[Developer Note]
Since this version of Joomla has not been released yet, this page can change anytime.
:::

All the new features that have been added to this version.
Any changes in best practice.

## Sanitized file names on upload

The names of files uploaded in the Media Manager are now always sanitized: characters which are unsafe in a file name and path parts are removed, white space and repeated dots are collapsed, the name never starts or ends with a separator and the extension is lower case.
If nothing usable is left, a name like `file-1a2b3c4d.jpg` is used.

Two options in the new **File Names** tab of the Media options decide how the name looks:

- **File Name Format**: **As Uploaded** keeps spaces and capitals, **URL-Friendly** uses lower case and joins words with hyphens, like an alias.
For example `My Holiday Photo 2025.JPG` becomes `My Holiday Photo 2025.jpg` or `my-holiday-photo-2025.jpg`.
- **Unicode File Names**: when enabled, letters and numbers of any script are kept (`Запрос Фото.png` becomes `запрос-фото.png` with URL-Friendly).
When disabled, the name is converted to Latin letters, using the transliterator of the active language first.
This works the same way as **Unicode Aliases** in the Global Configuration.

New installations use **URL-Friendly** with **Unicode File Names** enabled.
Sites updated from an earlier version use **As Uploaded** with **Unicode File Names** disabled, which matches the behaviour of earlier versions.

The check for an existing file uses the sanitized name, so with URL-Friendly uploading `test a.jpg` when `test-a.jpg` exists asks before overwriting it.
Only uploads are affected, existing files are not renamed.

- **PR**: [#48957](https://github.com/joomla/joomla-cms/pull/48957)
- **Discussion**: [#48796](https://github.com/joomla/joomla-cms/discussions/48796)
- **New method**: `Joomla\CMS\Helper\MediaHelper::sanitizeFileName()`.
Extensions which store uploaded files themselves can use it to name files the same way as the Media Manager.
- **Usage**:
  ```php
  use Joomla\CMS\Helper\MediaHelper;

  // Uses the com_media options, pass a Registry as second argument to use other options
  $fileName = MediaHelper::sanitizeFileName($fileName);
  ```
