---
sidebar_position: 1
title: Manifest Files
---

Manifest Files
==============

You install Joomla extensions by means of a manifest XML file, and there are many Joomla examples which you can use as a basis for your own extension:
- components - in administrator/components, eg administrator/components/com_contact/contact.xml
- modules - in modules or administrator/modules, eg modules/mod_breadcrumbs/mod_breadcrumbs.xml
- plugins - in plugins, eg plugins/system/remember/remember.xml
- templates - in templates or administrator/templates, eg administrator/templates/atum/templateDetails.xml
- languages - in language or administrator/language, eg language/en-GB/install.xml

This section covers the detailed definition of the XML in a Manifest File.

## File Naming Convention

It is important that you name your manifest file correctly. Otherwise you may find that your extension installs, but that your extension's namespace isn't built correctly, and your extension doesn't run.

Here are the naming rules for the different extension types (as listed in [Building Extensions](../../../building-extensions/index.md)):

**Components**: for a component called com_example you can use either com_example.xml or example.xml.

**Modules**: for a module mod_example use mod_example.xml. This must match the module name given in your manifest `<files>` section

```xml
<files>
    <folder module="mod_example">services</folder>
    ...
</files>
```

or if you don't yet use a services/provider.php file:

```xml
<files>
    <filename module="mod_example">mod_example.php</folder>
    ...
</files>
```

**Plugins**: for a plugin plg_example use example.xml. This must match the plugin name given in your manifest `<files>` section

```xml
<files>
    <folder plugin="example">services</folder>
    ...
</files>
```

or if you don't yet use a services/provider.php file:

```xml
<files>
    <filename plugin="example">example.php</folder>
    ...
</files>
```

**Templates**: your manifest file must be named templateDetails.xml

**Language**: use install.xml

**File**, **Library**, **Package**: you can use any name, but libraries are usually named lib_example.xml and packages pkg_example.xml.

For components, modules and plugins the manifest file must match the 'element' field of your extension's record in the `#__extensions` table (except that for components the "com_" prefix may be omitted).
The 'element' is the internal name within Joomla of the extension.

In priority order the 'element' database field is set
- from the `<element>` in the manifest file, or
- from the "module=" or "plugin=" attribute in the `<files>`, or
- from the `<name>` (after the text is cleaned).

## Root Element

The primary tag of the installation file is

```xml
<extension>
...
</extension>
```

This starting and closing tag is the same for all extensions. The following attributes are allowed within the tag:

| Attribute                         | Values           | Applicable To    | Description                                              |
| --------------------------------- | ---------------- | ---------------- | -------------------------------------------------------- |
| type | component<br/>file<br/>language<br/>library<br/>module<br/>package<br/>plugin<br/>template | All extensions | |
| method | install<br/>upgrade | All extensions | The install value (default) means the installer will gracefully stop if it finds any existing file/folder of the new extension<br/>The upgrade value allows you to install an upgraded version on top of the existing version |
| client | site<br/>administrator | Modules | Defines whether the module is a frontend site module or backend administrator module |
| group | *string* | Plugins | The group name specifies for which group of plugins the new plugin is available.<br/>The existing groups are the folder names within the directory /plugins.<br/>The installer will create new folder names for group names that do not exist yet. |

## Metadata

The following elements can be used to insert metadata. Although not strictly required, you should define at least the `<name>`, `<author>`, `<version>` and `<description>` tags, all of which are used on the default administrator Manage Extensions form.

```xml
<name> – extension name (e.g. com_banners).
<author> – author's name (e.g. Joomla! Project)
<creationDate> – date of creation or release (e.g. April 2006)
<copyright> – a copyright statement (e.g. (C) 2020 - 2030 Open Source Matters. All rights reserved.)
<license> – a license statement (e.g. GNU General Public License version 3 or later; see LICENSE.txt)
<authorEmail> – author's email address (e.g. admin@joomla.org)
<authorUrl> – URL to the author's website (e.g. www.joomla.org)
<version> – the version number of the extension (e.g. 1.6.0)
<description> – the description of the component (may be shown as a tooltip on the admin Manage Extensions page)
<element> – the internal name of the component. If omitted, the value from the <name> tag will be cleaned and used
```

The `<name>` and `<description>` fields are translatable. If you use language strings for these elements then they should be defined in your language .sys.ini file AND your .ini file.

## Frontend Files

```xml
<files folder="from-folder">
    <filename>example.php</filename>
    <folder>examples</folder>
</files>
```

This is used to copy files from your development "from-folder" into the frontend directory of your installed extension.
You can either identify files individually using `<filename>` or copy a complete directory using `<folder>`.

For plugins and modules you should identify the entry point of your code.
If you are using dependency injection within your module or plugin and have a services/provider.php file then use

```xml
    <folder module="mod_example">services</folder>
or
    <folder plugin="example">services</folder>
```

Here "mod_example" / "example" is the internal name (aka 'element') of your module / plugin.

If you are not using a services/provider.php file then point to the specific filename:

```xml
    <filename module="mod_example">mod_example.php</folder>
or
    <filename plugin="example">example.php</folder>
```

## Media Files

This categories covers:
- your javascript files
- your css files
- any images which are inheritently part of your extension (ie not something an administrator should be able to change).

(For an example of these sorts of images, consider the flag symbols in media/mod_languages/images/ which are used by the language switcher.)

In your development area you should store these in separate folders: js/, css/, images/ then use

```xml
<media folder="media" destination="com_example">
    <folder>js</folder>
    <folder>css</folder>
    <folder>images</folder>
</media>
```

The installer will move these folders into media/com_example/js, media/com_example/css and media/com_example/images, creating the com_example folder if required.

This media folder is used for both the site frontend and the administrator backend.

## Administration section

```xml
<administration>
    <!-- various elements -->
</administration>
```

The administration section is defined in the `<administration>` element. Since only components apply to both the site and the administrator, only component manifests can include this element.

### Administrator Backend Files

Files to copy below the administrator directory should be placed in the `<files>` element under the `<administration>` and can be used to copy individual files or complete folders, as described above for frontend files.

### Administrator Menu Links and Submenus

This maps to menu and submenu links for your component in the administrator sidebar menu (under Components).

```xml
<administration>
    <menu>COM_EXAMPLE</menu>
    <submenu>
        <!--
            Note that all & must be escaped to &amp; for the file to be valid
            XML and be parsed by the installer
        -->
        <menu link="anoption=avalue&amp;anoption1=avalue1">COM_EXAMPLE_SUBMENU_ANOPTION</menu>
        <menu view="viewname">COM_EXAMPLE_SUBMENU_VIEWNAME</menu>
    </submenu>
</administration>
```

Each `<menu>` item can define the following attributes:

| Attribute          | Description                                                              |
| ------------------ | ------------------------------------------------------------------------ |
| link | A link to send the user to when the menu item is clicked. You can use "view" instead. |
| view | An URL parameter to add to the link.<br/> For example, `<menu view="cpanel">COM_EXAMPLE</menu>` in com_example's XML manifest would cause the URL of the menu item to be index.php?option=com_example&view=cpanel.<br/> You can use "link" instead. |
| img  | The (relative) path to an image (16x16 pixels) to appear beside the menu item.<br/>Must be an url compatible as a file too (e.g. no spaces) ! |
| alt  | alt text for the link |

You can also create links to dashboards - see the following section for details.

The value inside the tag is the menu's label. If you use language strings inside these elements then they should be defined in your component's .sys.ini file.

The installer creates entries in the `#__menu` table for these menu items, and Joomla loads from the database these entries when it builds the administrator menu.

(Administrator menu items for components such as com_content are defined in the component's preset folder, eg in administrator/components/com_content/presets/content.xml).

## Dashboards

You create a dashboard for your component using

```xml
<dashboards>
    <dashboard title="Example Dashboard" icon="icon-lock">example</dashboard>
</dashboards>
```

When your component is installed then you can navigate to your dashboard using

```
administrator/index.php?option=com_cpanel&view=cpanel&dashboard=example
```

This will display at the top the `title` and `icon`, but will initially be empty.
You can define items for your dashboard using a preset and / or by adding administrator modules to it using the position `cpanel-example`, as described in [Dashboard](../../../general-concepts/dashboard.md).

To create a link to your dashboard use (in your administrator menu section):

```xml
<administration>
    <menu>COM_EXAMPLE
        <params>
            <dashboard>example</dashboard>
        </params>
    </menu>
</administration>
```

The text "example" within the `<dashboard>` tags must match the text within the corresponding tags in the `<dashboards>` element.

## Configuration

For modules, plugins and templates you can define configuration using a `<config>` section.
Within the `<config>` tags you specify the configuration fields as described in [Form Fields](../../../general-concepts/forms-fields/index.md).

There are many examples among the Joomla extensions, see mod_breadcrumbs for example.

The configuration is defined by navigating to the administrator Manage Modules / Manage Plugins / Template Styles functionality.

You cannot use `<config>` for defining configuration for components.
For details of how to provide component configuration see [Developing an MVC Component/Adding configuration](https://docs.joomla.org/J3.x:Developing_an_MVC_Component/Adding_configuration), which (though written for Joomla 3) is still applicable.

:::note[TODO]
  Update the above link when the MVC Component Tutorial is included in the manual.
:::

## Namespace

Define the namespace prefix for your extension using:

```xml
<namespace path="src">Mycompany\Component\Example</namespace>
```

For more details see the [Namespaces articles](../../../general-concepts/namespaces/index.md) in the General Concepts section.

## SQL

The SQL section (primarily used by components) enables you to make changes to the database data owned by your extension.

There are 3 types of changes:
1. **Install** - Initial database setup for your extension, for when your extension is first installed on a Joomla instance
2. **Update** - Database changes to be applied upgrading to this version from the previously installed version
3. **Uninstall** - Database changes to be applied when the extension is uninstalled.

For each type of database (eg mysql) you will have:
- 1 SQL file for the install
- 1 SQL file for the uninstall
- a folder containing several update SQL files, each enabling upgrading from the previously installed version to the current

Each SQL file contains a series of SQL statements, with table names using the '#__' prefix, eg '#__categories'.

By convention all these SQL files are stored in a folder called "sql" within the administrator folder, which you must define within your administrator files section, eg

```xml
<administration>
    <files folder="admin/">
        <folder>sql</folder>
    </files>
</administration>
```

For your install file:

```xml
<install>
    <sql>
        <file driver="mysql" charset="utf8">sql/example.install.sql</file>
    </sql>
</install>
```

You can have several `<file>` elements, for different database drivers.

For your uninstall file(s):

```xml
<uninstall>
    <sql>
        <file driver="mysql" charset="utf8">sql/example.uninstall.sql</file>
    </sql>
</uninstall>
```

For your update files:

```xml
<update>
    <schemas>
        <schemapath type="mysql">sql/updates/mysql</schemapath>
    </schemas>
</update>
```

where, for example, sql/updates/mysql contains a series of files, eg:
- 0.0.2.sql (for upgrading to v0.0.2),
- 0.0.3.sql (for upgrading from v0.0.2 to v0.0.3), 
- 0.0.4.sql (for upgrading from v0.0.3 to v0.0.4).

These SQL update files can be empty files. 

### SQL Schema Numbering

Joomla keeps track of 2 version numbers associated with an extension:

1. The version number specified in the `<version>` tag within the metadata in the extension manifest file. 
This is stored in the `manifest_cache` column of the `#__extensions` table,
and displayed in the administrator Manage / Extensions form.

2. The version number associated with your extension's SQL, stored within the `version_id` column of the `#__schemas` table.

It is important to note that **these are completely distinct from Joomla's perspective - it does not perform any correlation between them**.
Having said that, you will find it easier to keep these 2 versions in sync.

The following describes how Joomla manages the extension's SQL version, and uses it to apply your SQL updates.

### Initial Install

When you first install a component which involves applying SQL, 
then Joomla looks inside the `<updates>` folder for any SQL update files.

If there are none then Joomla doesn't create any record in the `#__schemas` table.

If there are some SQL update files, then Joomla orders them in numerically increasing order.
It takes the highest value filename and stores the filename (without the sql extension) in the 
extension's record in the `#__schemas` table.

Note that on first install of an extension none of the SQL update files are run;
Joomla just notes the name of the latest update file. 

For example, if there are the following SQL update files present:

```
1.0.1.sql
1.0.2.sql
1.0.3.sql
```

then Joomla will order these in numerical order (ie the order they're listed above),
and will enter "1.0.3" as the `version_id` within this extension's record in the `#__schemas` table.

### Installing an update

When you install an extension which is already installed in the Joomla instance,
then this is treated as an update.

In this case Joomla does the following:

- it retrieves the extension's latest SQL version from its `#__schemas` record

- it reads all the filenames in the SQL updates directory, and organises them in numerically increasing order
(numerically in the sense that 9.0.1.sql will come before 10.0.0.sql - it's not in alphanumeric order)

- it processes in order the update files which have filenames numerically after the current schema version

- it updates the `#__schemas` record to store the filename of the last update file which it processed.

It's quite often the case that administrators will skip versions of extensions, 
so upgrading from, say, version 1.4 to 1.7 there may be several SQL update files to execute.

### Writing update SQL which Joomla can check

Your SQL update files are used twice:

- when your extension is updated, Joomla runs the files which are newer than the stored schema version

- when an administrator opens System / Maintenance / Database, Joomla reads **all** of the update files again, 
and compares each statement with the tables in the database.

The second step understands only a subset of SQL. If it misreads a statement then the administrator sees a problem reported for your extension, 
even though the update ran correctly and the table is right. "Update Structure" does not clear it.

For MySQL and MariaDB, write each change as one of these statements:

```sql
ALTER TABLE `#__example` ADD COLUMN `colour` varchar(50) NOT NULL DEFAULT '';
ALTER TABLE `#__example` MODIFY `colour` varchar(100) NOT NULL DEFAULT '';
ALTER TABLE `#__example` CHANGE `colour` `shade` varchar(100) NOT NULL DEFAULT '';
ALTER TABLE `#__example` DROP COLUMN `shade`;
ALTER TABLE `#__example` ADD INDEX `idx_state` (`state`);
```

and avoid these forms:

| Avoid | Because | Write instead |
|---|---|---|
| `MODIFY COLUMN`, `CHANGE COLUMN` | `COLUMN` is taken as the name of the column, and a problem is reported | `MODIFY`, `CHANGE` |
| `ADD` without `COLUMN` | the statement isn't checked | `ADD COLUMN` |
| several changes in one `ALTER TABLE` | they aren't all checked, and with `CHANGE` the check can fail with an error | one statement for each change |
| `IF EXISTS` or `IF NOT EXISTS` for a column or an index | MySQL refuses the statement, so the update fails; on MariaDB a problem can be reported | `/** CAN FAIL **/`, see below |
| `DEFAULT CURRENT_TIMESTAMP` | expressions aren't supported as default values, and a problem is reported | set the value in your code |
| a line break straight after the table name | the words on both sides are joined, and the statement isn't checked | put a space before the line break |

If a later file changes the same column or index again, then the statement in the older file no longer matches the table, and a problem is reported. 
Joomla itself comments out the older statement when this happens.

#### Statements which are allowed to fail

If a statement may already have been applied, for example because a column was added by an earlier release, 
then put the marker `/** CAN FAIL **/` directly before the semicolon:

```sql
ALTER TABLE `#__example` ADD COLUMN `colour` varchar(50) NOT NULL DEFAULT '' /** CAN FAIL **/;
```

Joomla then carries on with the next statement if this one fails. There must be no space between the marker and the semicolon, 
otherwise the marker isn't recognised.

:::tip

Before you release an update, install it over the previous version on a test site, 
then open System / Maintenance / Database and check that no problem is shown for your extension.

:::

### Example

As an example, consider what happens when versions of a fictitious com_example are installed.

**Initial Install** - let's assume the `<version>` in the manifest file is 1.0.1 and there are no SQL update files.

Because this is an initial install Joomla doesn't execute any of the update SQL files anyway, 
but does look for them to find the highest numerical filename, in order to store this in the `#__schemas` table.
As there are no SQL update files there is no record written for this extension in the `#__schemas` table.

**Re-install of version 1.0.1** - let's assume the `<version>` in the manifest file is still 1.0.1 
(Joomla doesn't require the version number to be updated),
and there is a SQL update file 1.0.1.sql.

Because this is an update, Joomla will seek to run appropriate files in the SQL update directory. 
As there is no record for this extension in the `#__schemas` table, 
it will run all the SQL update files it finds, after putting them in numerical order.

In this case there is only one file, so Joomla executes the SQL in 1.0.1.sql 
and stores a record in `#__schemas` with this extension's id and version_id of "1.0.1".

**Update Install of version 1.0.2** - let's assume the `<version>` in the manifest file is 1.0.2 
and there are SQL update files 1.0.1.sql, 1.0.2.sql and 1.0.3.sql.

Because this is an update, Joomla will seek to run appropriate files in the SQL update directory. 
It finds the extension's record in the `#__schemas` table, and that the last update processed was 1.0.1.

It orders the SQL update files numerically, 
and selects the filenames higher in numerical order than 1.0.1.sql,
namely 1.0.2.sql and 1.0.3.sql.

It executes the SQL in 1.0.2.sql, followed by 1.0.3.sql, and stores "1.0.3" in the `#__schemas` record.

**Conclusions**

This example, although rather far-fetched, is meant to underline the fact that
the `<version>` in the manifest file has nothing to do with how Joomla processes the SQL update files.

However, it also demonstrates why it's strongly recommended to maintain your `<version>` in the manifest file
and your SQL update files in sync, as otherwise unintended errors can easily occur.

## Languages

You specify your language ini files in a structure like this:

```
language
 ├─── en-GB
 │     ├─── mod_hello.ini
 │     └─── mod_hello.sys.ini
 └─── fr-FR
       ├─── mod_hello.ini
       └─── mod_hello.sys.ini
```

The subfolder name (eg en-GB) must match the language code of the language your extension is supporting.
You can find the list of all languages supported by Joomla (together with their language codes) via the [Joomla Language Downloads](https://downloads.joomla.org/language-packs).

(For historical reasons Joomla also supports the language file names being prefixed with the language code, eg en-GB.mod_hello.ini).

There are 2 ways which you can use to install your extension's language files.

1. Using the `<languages>` tag

```xml
<languages folder="language">
    <language tag="en-GB">com_example.ini</language>
    <language tag="en-GB">com_example.sys.ini</language>
</languages>
```

Joomla will copy your language files (from the folder specified in the 'folder' attribute) into the appropriate Joomla language folder:
- under /language for the site frontend (site modules, site templates and components when the `<languages>` tag is immediately inside `<extension>`).
- under /administrator/language for the administrator backend (plugins, administrator modules, administrator templates and components when the `<languages>` tag is inside `<administration>`).

In your code you can then load your .ini language file using (eg for mod_example):

```php
Factory::getApplication()->getLanguage()->load('mod_example');
```

2. Copying from a language folder

```xml
<files>
    <folder>language</folder>
</files>
or
<administration>
    <files>
        <folder>language</folder>
    </files>
</administration>
```

This will simply copy your 'language' folder into the target folder of your extension.
In this case, you must name your folder "language", as this is the name of the folder where Joomla will look to find your language files.

To load your .ini language file you must pass the base path for your extension (eg for site module mod_example):

```php
Factory::getApplication()->getLanguage()->load('mod_example', JPATH_BASE . '/modules/mod_example');
```

The advantage of this second approach is that the language files continue to be closely associated with your extension,
and this is the approach which is recommended by the Joomla development team. 

If an administrator uninstalls a language then
- for option 1 your extension's language files will be deleted
- for option 2 your extension's language files will remain.

If the administrator then reinstalls the removed language then
- for option 1 your extension will need to be reinstalled to restore its language files for the reinstalled language
- for option 2 no further action is needed.

## Script File

```xml
<scriptfile>script.php</scriptfile>
```

This specifies the filename of a script file containing PHP code which is run during the installation process. It is described in [Install Process and Script Files](./install-process.md).

## Library Files

This is specific to a manifest of type "library".

```xml
<libraryname>mylib</libraryname>
```

Joomla will treat libraries/mylib as the target directory, and any files and folders will be copied under it.

If your company has several libraries and you want to group them together under the folder JPATH_SITE/libraries/mycompany then include your company name in the `<libraryname>` tag of each library:

```xml
<libraryname>mycompany/mylib1</libraryname>
```

```xml
<libraryname>mycompany/mylib2</libraryname>
```

These libraries will then be installed in the JPATH_SITE/libraries/mycompany/mylib1 and JPATH_SITE/libraries/mycompany/mylib2 folders.
Uninstalling mylib1 will still leave mylib2 installed on your site.

## Update Server

```xml
<updateservers>
    <server type="extension" priority="1" name="Extension Update Site">http://example.com/extension.xml</server>
    <server type="collection" priority="2" name="Collection Update Site">http://example.com/collection.xml</server>
</updateservers>
```

Please see [Update Servers](../update-server.md).

## Changelog

Specify the URL of the changelog description for this version of your extension:

```xml
<changelogurl>https://example.com/updates/changelog.xml</changelogurl>
```

The URL in the `<changelogurl>` tag must not have any spaces or line breaks before or after it.

See the section on [ChangeLogs](./change-log.md).

## Download Keys

Users can enter their download keys via the Update Sites list, which provides a single place to manage them.
When a user is going to update an extension, Joomla will check if there is a download key. If there is a download key, Joomla will add the download key to the update URL.

To support download keys you must include the dlid tag in the manifest file. The dlid tag takes 2 arguments:
- prefix
- suffix

The dlid tag will look like this in your manifest file:

```xml
<dlid prefix="dlid=" suffix="&amp;dummy=my.zip"/>
```

The prefix will be added before the download key and the suffix after the download key. Using the example above the full query added to the download link will be:

```
dlid=KEY&amp;dummy=my.zip
```

The key is added before the `onInstallerBeforePackageDownload` event is triggered, so the full URL will be passed to the event.

## Summary

This documents which manifest elements are supported during which installation of an extension.

:::warning[Out of date]
  The following table needs to be validated. Some tags are wrong and needs carefully validated and this document needs to be updated.
:::

| Component | File | Language | Library | Module | Package | Plugin | Template |
| :-------: | :--: | :------: | :-----: | :----: | :-----: | :----: | :------: |
| `<sql>` | yes | yes | no | no | yes | no | yes | no |
| `<languages>` | yes | yes | no | yes | yes | yes | yes | yes |
| `<tag>` | no | no | yes | no | no | no | no | no |
| `<media>` | yes | no | yes | yes | yes | no | yes | yes |
| `<config>` | no | no | no | no | yes | no | yes | yes |
| `<script>` | yes | yes | no | no | yes | yes | yes | no |
| `<updateserver>` | yes | yes | yes | yes | yes | yes | yes | yes |
