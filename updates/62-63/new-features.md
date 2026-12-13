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

The names of files uploaded in the Media Manager are now always sanitized: characters which are unsafe in a file name and path parts are removed, white space and repeated dots are collapsed, the name never starts or ends with a space or a dot and the extension is lower case.
A name that is too long for the file system (more than 255 bytes) is shortened.
If nothing usable is left, a name like `file-1a2b3c4d.jpg` is used.

Two options in the new **File Names** tab of the Media options decide how the name looks:

- **File Name Format**: **As Uploaded** keeps spaces, capitals, hyphens and underscores, **URL-Friendly** uses lower case and joins words with hyphens, like an alias.
For example `My Holiday Photo 2025.JPG` becomes `My Holiday Photo 2025.jpg` or `my-holiday-photo-2025.jpg`.
- **Unicode File Names**: when enabled, letters and numbers of any script are kept (`Запрос Фото.png` becomes `запрос-фото.png` with URL-Friendly).
When disabled, the name is converted to Latin letters with the PHP intl extension.
The transliterator of the active language is only used for characters intl can't convert.
The option is comparable to **Unicode Aliases** in the Global Configuration.

New installations use **URL-Friendly** with **Unicode File Names** enabled.
Sites updated from an earlier version use **As Uploaded** with **Unicode File Names** disabled, which matches the behaviour of earlier versions.

The check for an existing file uses the sanitized name, so with URL-Friendly uploading `test a.jpg` when `test-a.jpg` exists asks before overwriting it.
Existing files are not renamed.
After switching to URL-Friendly, uploading `My Photo.jpg` again therefore creates `my-photo.jpg` next to the existing `My Photo.jpg` instead of replacing it.

The File Name Format only applies to uploads.
When a file is renamed, moved or copied, only unsafe characters are refused or removed, so a file like `_MG_1234.jpg` can keep its name.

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
