---
sidebar_position: 2
---

New Deprecations
================

:::tip[Developer Note]
  Since this version of Joomla has not been released yet, this page can change anytime.
:::

This page lists all the new deprecations you should be aware of and what you should now be using instead.

## Preload manager

The `PreloadManager` and `PreloadManagerInterface` of the CMS are deprecated in favour of the Joomla Framework package [`joomla/preload`](https://github.com/joomla-framework/preload), which is now part of Joomla.

- **PR**: [#47665](https://github.com/joomla/joomla-cms/pull/47665)

Planned to be removed in Joomla! 8.0

* File: `libraries/src/Document/PreloadManagerInterface.php`<br/>
  Interface: `Joomla\CMS\Document\PreloadManagerInterface`<br/>
  Replacement: `Joomla\Preload\PreloadManagerInterface`

* File: `libraries/src/Document/PreloadManager.php`<br/>
  Class: `Joomla\CMS\Document\PreloadManager`<br/>
  Replacement: `Joomla\Preload\PreloadManager`

Code that only calls the methods of the preload manager does not need to be changed:

```php
$document->getPreloadManager()->preload($uri, ['as' => 'style']);
```

### Type declarations and `instanceof`

In Joomla 6.3 the CMS interface is an alias of the framework interface, so both names can be used interchangeably, also in overridden methods.
Replace the CMS name with the framework name:

```php
// Old
use Joomla\CMS\Document\PreloadManagerInterface;

// New
use Joomla\Preload\PreloadManagerInterface;

function addAssets(PreloadManagerInterface $preloadManager): void
{
    // ...
}
```

Always use the interface and not one of the classes. `Document` creates the CMS `PreloadManager` by default until that class is removed, but it also accepts the framework `PreloadManager`.
The two classes don't extend each other. Code that expects one of them does not accept the other one.

### Extending the `PreloadManager`

The framework class provides the same methods, but there are differences that matter if you extend it and override methods:

| Method | `Joomla\CMS\Document\PreloadManager` | `Joomla\Preload\PreloadManager` |
|--------|--------------------------------------|---------------------------------|
| `preload()`, `dnsPrefetch()`, `preconnect()`, `prefetch()`, `prerender()` | no return type | `: void` |
| `setLinkProvider()` | no return type | `: self` |
| `link()` | `private` | `public`, with the return type `: void` |

Add the return types to your overridden methods before you switch to the framework class. This already works with the CMS class.
If your class has its own `link()` method, it has to be compatible with the one of the framework class, or it has to be renamed.

```php
// Old
class MyPreloadManager extends \Joomla\CMS\Document\PreloadManager
{
    public function preload(string $uri, array $attributes = [])
    {
        // ...
        parent::preload($uri, $attributes);
    }
}

// New
class MyPreloadManager extends \Joomla\Preload\PreloadManager
{
    public function preload(string $uri, array $attributes = []): void
    {
        // ...
        parent::preload($uri, $attributes);
    }
}
```

### Supporting Joomla 6.2 and older

The framework package is not available in Joomla versions before 6.3. If your extension has to support these versions as well, keep using the CMS names.
They continue to work in Joomla until they are removed.
