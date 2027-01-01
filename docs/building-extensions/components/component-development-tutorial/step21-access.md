---
sidebar_position: 21
title: Step 21 Access
---

## Introduction

In this step we add Joomla Access control to com_example,
which controls which landmarks each user is permitted to view.

Note that Access is primarily a mechanism for restricting visibility on the site front-end,
and it deliberately isn't enforced rigorously on the administrator back-end.

Before starting this step you should read the [Joomla Access documentation](../../../general-concepts/acl/acl-access.md).

In this step we associate an Access value with each of the landmark records. 

On the administrator back-end we'll display this Access value (or rather the title associated with the Access int value)
on the landmarks form, and make the column sortable.

We also enable the administrator landmark edit form to define the Access for that landmark.

On the site front end we have two areas to consider:

- in the Landmark View where we display a single landmark, 
we have to handle the case where the Access value doesn't allow the current user to view that record

- in the map search functionality we'll return only those records which the current user is permitted to view.

The code is available at [com_example step 21](https://github.com/joomla/manual-examples/tree/main/component-tutorial/step21_access)

## Learning Points

Implementing Access

Getting Global Configuration parameter values

Getting the current user

SQL join queries and AS clause

URL Redirects with return URL

Joomla CMS and Framework API crossover

## Database Changes

Following the [naming conventions for columns](../../../general-concepts/table/advanced-table.md#reserved-column-names-and-aliases)
we add a field called 'access' to the landmark database table,
and set existing records to have an access value of 1 (public access).
As we're going to allow sorting by this column in the admin landmarks view, we add an index on it. 

```sql title="com_example/administrator/components/com_example/sql/updates/mysql/0.21.0.sql"
ALTER TABLE `#__example_landmarks` 
ADD COLUMN `access` TINYINT(4) NOT NULL DEFAULT 0 AFTER `published`;
CREATE INDEX `idx_access` ON `#__example_landmarks` (`access`);
UPDATE `#__example_landmarks` 
SET `access` = 1;
```

```sql title="com_example/administrator/components/com_example/sql/install.mysql.sql"
CREATE TABLE IF NOT EXISTS `#__example_landmarks` (
    `id`        INT(11)     NOT NULL AUTO_INCREMENT,
    `title`     VARCHAR(40) NOT NULL,
    `description` TEXT      NOT NULL,
    `published` TINYINT(4)  NOT NULL DEFAULT 1,
  /* highlight-next-line */
    `access`    TINYINT(4)  NOT NULL DEFAULT 0,
    `picture`   TEXT        NOT NULL,
    `latitude`  FLOAT       NOT NULL DEFAULT 0.0,
    `longitude` FLOAT       NOT NULL DEFAULT 0.0,
    `params`    TEXT        NOT NULL,
    `reference` VARCHAR(100),
    PRIMARY KEY (`id`),
    INDEX `idx_title` (`title`),
    INDEX `idx_published` (`published`),
  /* highlight-next-line */
    INDEX `idx_access` (`access`),
    INDEX `idx_latitude` (`latitude`),
    INDEX `idx_reference` (`reference`)
);

  /* highlight-start */
INSERT INTO `#__example_landmarks` (`title`, `description`, `published`, `access`, `picture`, `latitude`, `longitude`, `params`) VALUES
('The Eiffel Tower', '', 1, 1, '', 48.858222, 2.2945, '{}'),
('The Giant\'s Causeway', '', 1, 1, '', 55.240833, -6.511667, '{}');
  /* highlight-end */
```

## Administrator Landmarks Display

Here we have 3 aspects to handle:

1. On the landmarks page we display only those landmarks which this administrator has access to view,
which will involve applying an appropriate WHERE clause to our SQL query. 
But note that this is mostly for convenience, rather than rigorously restricting visibility.

2. In the view tmpl file we add a sortable column in which to display the Access field,
using the usual `HTMLHelper::_('searchtools.sort', ...` function. 
And we'll add ordering by the access field in the filter fields `fullordering` field.

3. We display in this column the Access 'title' text string 
which is associated with the Access int value stored in the landmark database record. 

### Database Considerations

We find the associated Access string by joining our landmarks table with the Joomla `#__viewlevels` table,
by matching the id field of those viewlevels records with the id field of the landmark record.

However, this raises a difficulty, because we're joining tables which have both 'id' and 'title' columns,
and the SQL query parser will complain if there's ambiguity. 
So we need to qualify these columns with the table name, and we'll use:

- lm.id and lm.title for the columns of the `#__example_landmarks` table

- v.id and v.title for the columns of the `#__viewlevels` table

With a view to the future, we'll also qualify some other landmark columns 
which have names present in Joomla tables: 'lm.description', 'lm.published', 'lm.params' and 'lm.access'. 

This means that we will need to change the SQL query in the LandmarksModel to use the qualified names.

However, this change has some additional knock-on effects:

1. In the landmarks page the sortable column headers specify the column to be used for sorting, for example:

```php
<?php echo HTMLHelper::_('searchtools.sort', 'COM_EXAMPLE_LANDMARK_TITLE_LABEL', 'title', $listDirn, $listOrder); ?>
```

so they'll need to be replaced with the qualified version:

```php
<?php echo HTMLHelper::_('searchtools.sort', 'COM_EXAMPLE_LANDMARK_TITLE_LABEL', 'lm.title', $listDirn, $listOrder); ?>
```

2. The sorting is also specified in the `fullordering` field of the filter fields,
so we will need to change this field definition in filter_landmarks.xml, for example:

```xml
<option value="id ASC">JGRID_HEADING_ID_ASC</option>
```

will change to 

```xml
<option value="lm.id ASC">JGRID_HEADING_ID_ASC</option>
```

3. The LandmarksModel constructor has a list of the fields which may be used for ordering, 
so these will require modification also. 

However, we don't need to change the tmpl file because the rows returned from the SQL query
are keyed by the database column name 
(unless you specify an AS clause, like we do with access_level below).

### Administrator Landmarks Model

Here's the updated LandmarksModel:

```php title="administrator/components/com_example/src/Model/LandmarksModel.php"
<?php

namespace My\Component\Example\Administrator\Model;

\defined('_JEXEC') or die;

use Joomla\CMS\MVC\Model\ListModel;
use Joomla\CMS\MVC\Factory\MVCFactoryInterface;
use Joomla\Database\ParameterType;
// highlight-next-line
use Joomla\CMS\Factory;

class LandmarksModel extends ListModel
{
    public function __construct($config = [], ?MVCFactoryInterface $factory = null)
    {
        if (empty($config['filter_fields'])) {
            $config['filter_fields'] = [
              // highlight-start
                'lm.id',
                'lm.title',
                'lm.published',
                'lm.access',
              // highlight-end
                'latitude',
                'reference',
            ];
        }
        parent::__construct($config, $factory);
    }
    
    protected function getListQuery()
    {
        $db = $this->getDatabase();
        $query = $db->getQuery(true);

              // highlight-start
        $query->select('lm.id, lm.title, lm.published, lm.access, latitude, longitude, reference')
            ->from($db->quoteName('#__example_landmarks', 'lm'));
              // highlight-end

        // Filtering - by search string
        $search = $this->getState('filter.search');
        if (!empty($search)) {
            $search = '%' . str_replace(' ', '%', trim($search)) . '%';
              // highlight-next-line
            $query->where($db->quoteName('lm.title') . ' LIKE :search')
                  ->bind(':search', $search);
        }
        
        // Filtering - by published state
        $published = (string) $this->getState('filter.published');
        if ($published !== '*') {  // if All is selected, then we don't add a WHERE clause, otherwise ...
            if (is_numeric($published)) {  // if a single publish state is selected, then add WHERE clause for that state
                $state = (int) $published;
              // highlight-next-line
                $query->where($db->quoteName('lm.published') . ' = :state')
                    ->bind(':state', $state, ParameterType::INTEGER);
            } else {  // if no particular state is selected, then add WHERE clause to include Published and Unpublished states
              // highlight-next-line
                $query->whereIn($db->quoteName('lm.published'), [0,1]);
            }
        }
              // highlight-start
        // Access - limit the rows returned by what this user is permitted to view
        $user = Factory::getApplication()->getIdentity();
        $levels = $user->getAuthorisedViewLevels();
        $query->whereIn($db->quoteName('lm.access'), $levels);

        // Access - get the matching title of the access integer, via the #__viewlevels table (which we call v)
        $query->select($db->quoteName('v.title', 'access_level'));  // SELECT `v.title` AS `access_level`
        $query->join('LEFT', $db->quoteName('#__viewlevels', 'v'), $db->quoteName('v.id') . ' = ' . $db->quoteName('lm.access'));
              // highlight-end

        // Ordering
              // highlight-next-line
        $orderCol  = $this->state->get('list.ordering', 'lm.id');
        $orderDirn = $this->state->get('list.direction', 'ASC');
        $query->order($db->escape($orderCol) . ' ' . $db->escape($orderDirn));

        return $query;
    }
    
              // highlight-next-line
    protected function populateState($ordering = 'lm.id', $direction = 'asc')
    {
        parent::populateState($ordering, $direction);
    }
}
```

To get the User object of the currently logged-on user we use:
(as described in [User - Basic Operations](../../../general-concepts/user.md#basic-operations)):

```php
$user = Factory::getApplication()->getIdentity();
```

Then the User [getAuthorisedViewLevels API](cms-api://classes/Joomla-CMS-User-User.html#method_getAuthorisedViewLevels)
gives an array of the access level integer values which this user is permitted to view.

We've used a second parameter of the `$db->quoteName` function,
described in [Database Query quoteName API](framework-api://classes/Joomla-Database-DatabaseQuery.html#method_quoteName):

```php
$db->quoteName('#__viewlevels', 'v')
```

will equate to 

```sql
`#__viewlevels` AS `v`
```

and the SQL [join function](framework-api://classes/Joomla-Database-DatabaseQuery.html#method_join)

```php
$query->join('LEFT', $db->quoteName('#__viewlevels', 'v'), $db->quoteName('v.id') . ' = ' . $db->quoteName('lm.access'));
```

will equate to

```sql
LEFT JOIN `#__viewlevels` AS `v`  ON `v.id` = `lm.access`;
```

### Filter Fields

Here's the updated 'fullordering' field of the Filter fields form,
with the qualified database columns and the ordering by access.

```xml title="administrator/components/com_example/forms/filter_landmarks.xml"
<field
    name="fullordering"
    type="list"
    label="JGLOBAL_SORT_BY"
    class="js-select-submit-on-change"
  <!-- highlight-next-line -->
    default="lm.id ASC"
    validate="options"
    >
    <option value="">JGLOBAL_SORT_BY</option>
  <!-- highlight-start -->
    <option value="lm.title ASC">COM_EXAMPLE_LANDMARK_TITLE_ASCENDING</option>
    <option value="lm.title DESC">COM_EXAMPLE_LANDMARK_TITLE_DESCENDING</option>
    <option value="lm.access ASC">JGRID_HEADING_ACCESS_ASC</option>
    <option value="lm.access DESC">JGRID_HEADING_ACCESS_DESC</option>
  <!-- highlight-end -->
    <option value="latitude ASC">COM_EXAMPLE_LANDMARK_LOCATION_ASCENDING</option>
    <option value="latitude DESC">COM_EXAMPLE_LANDMARK_LOCATION_DESCENDING</option>
    <option value="reference ASC">COM_EXAMPLE_LANDMARK_REFERENCE_ASCENDING</option>
    <option value="reference DESC">COM_EXAMPLE_LANDMARK_REFERENCE_DESCENDING</option>
  <!-- highlight-start -->
    <option value="lm.id ASC">JGRID_HEADING_ID_ASC</option>
    <option value="lm.id DESC">JGRID_HEADING_ID_DESC</option>
  <!-- highlight-end -->
</field>
```

Note here that we're going to be ordering by 'lm.access', which contains the access integer values,
rather than by 'access_level', which is the text string associated with each access integer value.
This follows the com_content pattern, and is presumably mainly for performance reasons, 
as we're using the index on the 'access' column.

So the ordering will be governed by the order (by id) of the entries in the administrator Users / Access Levels page.

### Administrator landmarks tmpl file

Here's the updated file, with the additional access column, and the qualified column names.

```php title="administrator/components/com_example/tmpl/landmarks/default.php"
<?php

\defined('_JEXEC') or die;

use Joomla\CMS\HTML\HTMLHelper;
use Joomla\CMS\Language\Text;
use Joomla\CMS\Router\Route;
use Joomla\CMS\Button\PublishedButton;
use Joomla\CMS\Layout\LayoutHelper;

$listOrder = $this->escape($this->state->get('list.ordering'));
$listDirn  = $this->escape($this->state->get('list.direction'));
?>
<form action="<?php echo Route::_('index.php?option=com_example&view=landmarks'); ?>" method="post" name="adminForm" id="adminForm">

    <?php echo LayoutHelper::render('joomla.searchtools.default', ['view' => $this]); ?>

    <table class="table">
        <caption class="visually-hidden">
            <?php echo Text::_('COM_EXAMPLE_LANDMARKS_CAPTION'); ?>
        </caption>
        <thead>
            <tr>
                <td class="w-1 text-center">
                    <?php echo HTMLHelper::_('grid.checkall'); ?>
                </td>
                <th scope="col">
          // highlight-next-line
                    <?php echo HTMLHelper::_('searchtools.sort', 'COM_EXAMPLE_LANDMARK_TITLE_LABEL', 'lm.title', $listDirn, $listOrder); ?>
                </th>
          // highlight-start
                <th scope="col" class="w-10 text-center">
                    <?php echo HTMLHelper::_('searchtools.sort', 'JGRID_HEADING_ACCESS', 'lm.access', $listDirn, $listOrder); ?>
                </th>
          // highlight-end
                <th scope="col" class="w-10 text-center">
                    <?php echo HTMLHelper::_('searchtools.sort', 'COM_EXAMPLE_LANDMARKS_LOCATION', 'latitude', $listDirn, $listOrder); ?>
                </th>
                <th scope="col" class="w-10 text-center">
                    <?php echo HTMLHelper::_('searchtools.sort', 'COM_EXAMPLE_LANDMARKS_REFERENCE', 'reference', $listDirn, $listOrder); ?>
                </th>
                <th scope="col" class="w-1 text-center">
                    <?php echo Text::_('JSTATUS'); ?>
                </th>
                <th scope="col">
          // highlight-next-line
                    <?php echo HTMLHelper::_('searchtools.sort', 'JGRID_HEADING_ID', 'lm.id', $listDirn, $listOrder); ?>
                </th>
            </tr>
        </thead>
        <tbody><?php foreach ($this->items as $i => $item) :?>
                    <tr>
                        <td class="text-center">
                            <?php echo HTMLHelper::_('grid.id', $i, $item->id, false, 'cid', 'cb', $item->title); ?>
                        </td>
                        <th scope="row">
                            <?php 
                                $url = Route::_('index.php?option=com_example&task=landmark.edit&id=' . $item->id);
                                $linkText = $this->escape($item->title); 
                                echo "<a href='{$url}'>{$linkText}</a>";
                            ?>
                        </th>
          // highlight-start
                        <td class="text-center">
                            <?php echo $this->escape($item->access_level); ?>
                        </td>
          // highlight-end
                        <td class="text-center">
                            <?php
                                $lat = floatval($item->latitude);
                                $long = floatval($item->longitude);
                                echo "[{$lat}, {$long}]";
                            ?>
                        </td>
                        <td class="text-center">
                            <?php echo $item->reference; ?>
                        </td>
                        <td class="text-center">
                            <?php
                                $options = [
                                    'task_prefix' => 'landmarks.',
                                    'id' => 'published-' . $item->id,
                                ];
                                echo (new PublishedButton())->render((int) $item->published, $i, $options);
                            ?>
                        </td>
                        <td>
                            <?php echo (int) $item->id; ?>
                        </td>
                    </tr>
                <?php endforeach; ?>
        </tbody>
    </table>
    
    <?php echo $this->pagination->getListFooter(); ?>
    
    <input type="hidden" name="task" value="" />
    <input type="hidden" name="boxchecked" value="0" />
    <?php echo HTMLHelper::_('form.token'); ?>
</form>
```

## Administrator Edit Landmark

### Form Definition

Here we need to add the access field into the landmark edit form definition XML file, 
and for this Joomla provides the [Accesslevel form field type](../../../general-concepts/forms-fields/standard-fields/accesslevel.md).

```xml title="administrator/components/com_example/forms/landmark.xml"
    <field
            name="access"
            type="accesslevel"
            label="JFIELD_ACCESS_LABEL"
            filter="int"
            validate="options"
            >
    </field>
```

We add this after the "published" field, and then this field will be output in this line in the tmpl file:

```php title="administrator/components/com_example/tmpl/landmark/edit.php"
<?php echo LayoutHelper::render('joomla.edit.global', $this); ?>
```

Note that we haven't implemented an access check before displaying the landmark for edit,
so an administrator could navigate to a URL which displayed a record for edit without checking 
if he/she had the right access permission. 
This follows the Joomla pattern, that access primarily controls visibility on the front-end,
and this behaviour isn't considered to be a security vulnerability.

### Landmark Model

Joomla provides a Global Configuration / Site tab parameter Default Access Level,
and this is what we should set as the default within the landmark edit form,
inside the `loadFormData` function of the administrator LandmarkModel:

```php title="administrator/components/com_example/src/Model/LandmarksModel.php::loadFormData()"
    protected function loadFormData()  // the callback function which is called if $loadData was true
    {
      // highlight-next-line
        $app = Factory::getApplication();
        
        // Check the session for previously entered form data.
      // highlight-next-line
        $data = $app->getUserState('com_example.edit.landmark.data', array());

        if (empty($data))
        {
            $data = $this->getItem();
        }
      // highlight-start
        $id = $app->getInput()->get('id', 0, 'INT');
        if ($id === 0) {
            // new record - set the default access level to whatever is set in global config
            $data->access = $app->get('access');
        }
      // highlight-end

        return $data;
    }
```

Here we use the fact that in the URL which routes to the edit form the id parameter will be:

- set to the id of the landmark database record, for editing an existing record, or,

- not present, if we're creating a new landmark record,
in which case the Input call will return a default id of zero.

We also use 2 methods of the Application instance:

- getInput() - which gives us the Input object

- get() - which returns the value of a Global Configuration parameter (as stored in configuration.php).

Note that neither of these methods are present in the 
[ApplicationAdministrator API](cms-api://classes/Joomla-CMS-Application-AdministratorApplication.html)
(on the CMS side of the API documentation),
but if you follow up the inheritance chain on that page you find 
[AbstractWebApplication API](framework-api://classes/Joomla-Application-AbstractWebApplication.html)
(on the Framework side of the API documentation),
where you can find both methods.

Unfortunately it's not feasible to combine the methods available, 
and you need to be aware that methods from the framework classes
don't cross over into CMS classes which inherit from them.

### HTTP POST Handling

When the edit form is submitted then the filter="int" and validate="options" routines will be run,
and the value will be written to the database in the matching "access" column. 
So there is no additional code to develop. 

## Front-end Landmark Display

Here we have to handle the case where the user is not permitted to view a landmark,
and we'll separate this into 2 cases:

1. If the user isn't logged on, then we'll redirect the HTTP request to the logon page, 
with the "return URL parameter" set to navigate the user back to the same landmark page after logon.

2. If the user is logged on, then we'll just return an HTTP status 403. 

The approach we'll adopt is to implement this logic in the View file.

```php title="components/com_example/src/View/Landmark/HtmlView.php"
<?php
namespace My\Component\Example\Site\View\Landmark;
 
\defined('_JEXEC') or die;

use Joomla\CMS\MVC\View\HtmlView as BaseHtmlView;
// highlight-start
use Joomla\CMS\Factory;
use Joomla\CMS\Router\Route;
use Joomla\CMS\Language\Text;
use Joomla\CMS\Uri\Uri;
// highlight-end

class HtmlView extends BaseHtmlView 
{
    function display($tpl = null)
    {
        $this->data = $this->getModel()->getItem();
        
// highlight-start
        // Handle access
        $app = Factory::getApplication();
        $user = $app->getIdentity();
        $levels = $user->getAuthorisedViewLevels();
        $canView = \in_array($this->data->access, $levels);
        if (!$canView) {
            if ($user->guest) {  // redirect to login page
                $return = \base64_encode(Uri::getInstance());
                $login_url_with_return = Route::_('index.php?option=com_users&view=login&return=' . $return);
                $app->enqueueMessage(Text::_('JERROR_ALERTNOAUTHOR'), 'notice');
                $app->redirect($login_url_with_return);
            } else {            // just return status 403
                $app->enqueueMessage(Text::_('JERROR_ALERTNOAUTHOR'), 'error');
                $app->setHeader('status', 403, true);
            }
            return;
        }
// highlight-end
        
        parent::display($tpl);

        $document = $this->getDocument();
        $document->setTitle($this->data->title);
    }
}
```

Some notes on the code:

1. We check for access in the same way on the front-end as the administrator back-end.

1. `$this->data->access` - the access field is automatically loaded within the Model `$table->load($id)`.

1. If `$user->guest` is true then there is no logged-on user for this session.

1. `Uri::getInstance()` gets the current URL, and we base64 encode this and set it as the URL 'return' parameter
when we initiate an HTTP redirect to the com_users login page. 
Once the user is logged on, com_users examines this parameter, and sets a redirect back to it.

1. The message JERROR_ALERTNOAUTHOR indicates that the user is not authorised to access the item
(rather than there is no author!).

1. `$app->setHeader` sets the HTTP response status, and you have to look on the Framework API 
side to find this method at [setHeader](framework-api://classes/Joomla-Application-AbstractWebApplication.html#method_setHeader).

## Front-end Map Search

For handling the Ajax call to find the landmarks within the bounds of the map,
we just add a where clause into the query to find the records which the user has access to.

```php title="components/com_example/src/Model/LandmarkModel.php::getSearchResults()"
    public function getSearchResults($north, $south, $east, $west)
    {
        $db = $this->getDatabase();
        $query = $db->createQuery();
        $query->select($db->quoteName(['latitude', 'longitude', 'title']))
              ->from($db->quoteName('#__example_landmarks'))
              ->where($db->quoteName('latitude') . ' > :south')
              ->where($db->quoteName('latitude') . ' < :north')
              ->where($db->quoteName('longitude') . ' > :west')
              ->where($db->quoteName('longitude') . ' < :east')
              ->bind(':west', $west)
              ->bind(':east', $east)
              ->bind(':south', $south)
              ->bind(':north', $north);
      // highlight-start
        $user = Factory::getApplication()->getIdentity();
        $levels = $user->getAuthorisedViewLevels();
        $query->whereIn($db->quoteName('access'), $levels);
      // highlight-end
        $db->setQuery($query);
        $results = $db->loadAssocList();
        return $results;
    }
```

## Installation

In the manifest file, update the version number:

```xml title="com_example/example.xml"
  <!-- highlight-next-line -->
    <version>0.21.0</version>
...
```

and then install the updated component.

You can test the functionality by configuring:

- different users with different access levels

- your own custom access levels

- the Global Configuration / Site : Default Access Level parameter

- different access values against the landmark records

### Deleting an Access Level

What happens if you set an Access Level against a landmark record,
and then someone deletes that Access Level in the Users / Access Levels form? Try it and see!

See [Delete user access level - check for levels in use](https://github.com/joomla/joomla-cms/pull/43223),
and note that this works only because followed the Joomla pattern and called the column 'access'.

### Guest Access

An item which has Access to set Guest is visible to users who aren't logged in, but not shown to any logged-in user.
This can be particularly useful in certain cases, as you can find by searching the Internet.

However, if an administrator using the landmark edit form sets the Access of a record to Guest,
then the record disappears from the admin Landmarks view, and not even a Super User can see it.
An administrator could still specify by hand a URL to edit the landmark if the id was known.

We'll address this issue for Super Users when we look at ACL permissions.

## Challenges

### Access Filter Field

Can you add an Access filter to the administrator filter_landmarks.xml form 
to limit the landmark records shown to just those which match the Access chosen in the filter field?

You obviously have to change the query in the administrator LandmarksModel,
and as the query becomes more complex it becomes easier to make a mistake.
You can get any SQL syntax errors reported if you include in the administrator View display() function: 

```php title="administrator/components/com_example/src/View/Landmarks/HtmlView.php::display()"
    $this->items = $model->getItems();
  // highlight-start
    if ($errmsg = $model->getError()) {
        \Joomla\CMS\Factory::getApplication()->enqueueMessage($errmsg);
    }
  // highlight-end
```

### landmark.id state variable

In the administrator LandmarkModel we found the 'id' parameter of the URL,
in order to determine if we should set the default access field value from the Global Configuration value.

We used:

```php title="administrator/components/com_example/src/Model/LandmarksModel.php::loadFormData()"
$id = $app->getInput()->get('id', 0, 'INT');
if ($id === 0) {
    // new record - set the default access level to whatever is set in global config
    $data->access = $app->get('access');
}
```

However, if you change this code to:

```php title="administrator/components/com_example/src/Model/LandmarksModel.php::loadFormData()"
if ($this->getState('landmark.id') == 0) {
    // new record - set the default access level to whatever is set in global config
    $data->access = $app->get('access');
}
```

you'll find that this works too. But why?