---
sidebar_position: 2
---

New Deprecations
================

:::tip[Developer Note]
  Since this version of Joomla has not been released yet, this page can change anytime.
:::

This page lists all the new deprecations you should be aware of and what you should now be using instead.

## Robot detection in `Browser`

The robot detection of `Joomla\CMS\Environment\Browser` is deprecated. It used a list of robots maintained in Joomla, which was outdated.
Use a third party library to detect robots and crawlers instead, for example [`jaybizzle/crawler-detect`](https://github.com/JayBizzle/Crawler-Detect).

- **PR**: [#49063](https://github.com/joomla/joomla-cms/pull/49063)

Planned to be removed in Joomla! 8.0

* File: `libraries/src/Environment/Browser.php`<br/>
  Method: `Joomla\CMS\Environment\Browser::isRobot()`<br/>
  Replacement: `Jaybizzle\CrawlerDetect\CrawlerDetect::isCrawler()`

* File: `libraries/src/Environment/Browser.php`<br/>
  Property: `Joomla\CMS\Environment\Browser::$robots`<br/>
  Replacement: none, it isn't used anymore

Joomla 6.3 ships `jaybizzle/crawler-detect` and `isRobot()` already uses it, so the method detects current robots until it is removed.

```php
// Old
use Joomla\CMS\Environment\Browser;

$isRobot = Browser::getInstance()->isRobot();

// New
use Jaybizzle\CrawlerDetect\CrawlerDetect;

// Checks the headers of the current request
$isRobot = (new CrawlerDetect())->isCrawler();

// Checks the given user agent
$isRobot = (new CrawlerDetect())->isCrawler($userAgent);
```

If you extended `Browser` and added robots to `$robots`, these are not used anymore.

The library is not part of Joomla versions before 6.3. If your extension has to support these versions as well, keep using `isRobot()`, or ship the library with your extension.
