---
sidebar_position: 19
title: Step 19 Dynamically Modifying Forms
---

## Introduction

This step introduces how to dynamically modify forms, 
as documented in [Manipulating Forms](../../../general-concepts/forms/manipulating-forms.md),
and to demonstrate this we implement a custom client validation message for the landmark reference field.

The code is available at [com_example step 19](https://github.com/joomla/manual-examples/tree/main/component-tutorial/step19_dynamically_modifying_forms).

## Background

As you know, Joomla forms can be defined using XML files. 
When a form is loaded into a Form object then the XML document is read into a PHP SimpleXMLElement,
which is held as an instance variable of the Joomla Form object.

As you can see from the [PHP SimpleXMLElement documentation](https://www.php.net/manual/class.simplexmlelement.php),
PHP provides a number of functions for interpreting and modifying this object.
In addition, Joomla provides a number of functions in its [Form API](cms-api://classes/Joomla-CMS-Form-Form.html) 
and [FormField API](cms-api://classes/Joomla-CMS-Form-FormField.html) methods
which in turn map onto these PHP SimpleXMLElement functions.

These functions allow us to modify the XML structure of the form 
before Joomla gets to the point of rendering the fields of the Form SimpleXMLElement to produce the HTML output.

In point of fact, we used this approach in [the previous step](./step18-custom-validation.md)
to define the error message within the ReferenceRule::test function:
the `$element` parameter passed in is the section of the Form SimpleXMLElement which relates to the reference field,
and we set its 'message' attribute, which is what Joomla uses to define the error message to be output.

## Approach

### Modifying the Form

In this step we want to perform client validation on the reference field,
and to generate the same error message as in [the previous step](./step18-custom-validation.md),
when the user enters an invalid reference. 

This error message is something like:

"Invalid reference - reference must begin with one of UNESCO,EHL"

where the list of valid reference organisations is defined within the `referenceOrganisations` configuration parameter.

So we will have to:

- find the value of the `referenceOrganisations` configuration parameter,

- insert this value into the COM_EXAMPLE_INVALID_REFERENCE language string, and,

- set the resulting string as the data-validation-text attribute of the reference field.

When we call `loadForm` within our Model code, the library code later calls a protected function `preprocessForm`
where the Form object is passed in as a parameter, and which allows us to implement any dynamic modifications to the Form.
So we'll implement the above functionality within this function.

### Implementing the validation routine

In addition, we need to pass the array of reference organisations down to the JavaScript code 
(we'll implement this in the tmpl file)
and implement a JavaScript client validation function to test the value entered by the user against these strings.

## Updated Model

Here's the updated LandmarkModel code to set the data-validation-text attribute of the reference field:

```php title="administrator/components/com_example/src/Model/LandmarkModel.php"
<?php
namespace My\Component\Example\Administrator\Model;
 
\defined('_JEXEC') or die;

use Joomla\CMS\MVC\Model\AdminModel;
use Joomla\CMS\Factory;
  // highlight-start
use Joomla\CMS\Component\ComponentHelper;
use Joomla\CMS\Form\Form;
use Joomla\CMS\Language\Text;
  // highlight-end

class LandmarkModel extends AdminModel
{
    function getForm($data = array(), $loadData = true)
    {
        $form = $this->loadForm(
            'com_example.landmark', // a name you assign to the form - include com_example to make it unique
            'landmark',             // the xml filename - Joomla will find it in forms/landmark.xml
            array(
                'control' => 'jform',       // the name of the parameter in the HTTP POST
                'load_data' => $loadData    // whether to prefill data or not
            )
        );

        if (empty($form))
        {
            return false;
        }

        return $form;
    }
    
    protected function loadFormData()  // the callback function which is called if $loadData was true
    {
        // Check the session for previously entered form data.
        $data = Factory::getApplication()->getUserState('com_example.edit.landmark.data', array());

        if (empty($data))
        {
            $data = $this->getItem();
            $data->location = $data->location ? json_decode($data->location) : null;  
        }

        return $data;
    }
    
  // highlight-start
    // function to get the allowable reference organisations from component config
    // returned as a string
    public function getReferenceOrganisations()
    {
        $params = ComponentHelper::getParams('com_example');
        $refOrgs = $params->get('referenceOrganisations');
        return $refOrgs;
    }
    
    protected function preprocessForm(Form $form, $data, $group = 'content')
    {
        $refOrgs = $this->getReferenceOrganisations();
        $error_message = sprintf(Text::_('COM_EXAMPLE_INVALID_REFERENCE'), $refOrgs);
        $form->setFieldAttribute("reference", "data-validation-text", $error_message);
        
        parent::preprocessForm($form, $data, $group);
    }
  // highlight-end
}
```

## Updated landmark tmpl file

Here's the landmark tmpl file, updated to pass the array of reference organisations down to the JavaScript code:

```php title="administrator/components/com_example/tmpl/landmark/edit.php"
<?php
defined('_JEXEC') or die;

use Joomla\CMS\Router\Route;
use Joomla\CMS\HTML\HTMLHelper;
use Joomla\CMS\Layout\LayoutHelper;
use Joomla\CMS\Language\Text;

$this->document->getWebAssetManager()->useScript('com_example.fieldValidations');

  // highlight-start
// Pass the reference organisations down to JS to enable field validation on the reference field
$refOrgs = $this->getModel()->getReferenceOrganisations();
$orgs = explode(",", $refOrgs);
$this->document->addScriptOptions('com_example.refOrgs', $orgs);
  // highlight-end
?>

<form action="<?php echo Route::_('index.php?option=com_example&layout=edit&id=' . (int) $this->item->id); ?>"
    method="post" name="adminForm" id="adminForm" class="form-validate">

    <?php echo $this->form->renderField('title');  ?>
    
    <?php echo HTMLHelper::_('uitab.startTabSet', 'myTab', ['active' => 'general tab', 'recall' => true, 'breakpoint' => 768]); ?>

    <?php echo HTMLHelper::_('uitab.addTab', 'myTab', 'general tab', Text::_('COM_EXAMPLE_LANDMARK_GENERAL_TAB')); ?>
    
    <div class="row">
        <div class="col-lg-9">
            <?php echo $this->form->renderField('description');  ?>
        </div>
        
        <div class="col-lg-3">
            <?php echo LayoutHelper::render('joomla.edit.global', $this); ?>
        </div>
    </div>
    
    <?php echo HTMLHelper::_('uitab.endTab'); ?>
    
    <?php echo HTMLHelper::_('uitab.addTab', 'myTab', 'details tab', Text::_('COM_EXAMPLE_LANDMARK_DETAILS_TAB')); ?>

        <?php echo $this->form->renderFieldset('details');  ?>
    
    <?php echo HTMLHelper::_('uitab.endTab'); ?>
    
    <?php echo HTMLHelper::_('uitab.endTabSet'); ?>
    
    <input type="hidden" name="task" value="" />
    <?php echo HTMLHelper::_('form.token'); ?>
</form>
```

## Updated JS Validation Routine

We add a validation routine into the XML form definition, by setting the class attribute of the reference field:

```xml title="administrator/components/com_example/forms/landmark.xml"
        <field
                name="reference"
                type="text"
                label="COM_EXAMPLE_LANDMARK_REFERENCE_LABEL"
                description="COM_EXAMPLE_LANDMARK_REFERENCE_DESC"
                addruleprefix="My\Component\Example\Administrator\Rule"
                validate="reference"
        <!-- highlight-next-line -->
                class="validate-reference"
                />
```

This will then look for the following validation routine:

```js title="media/com_example/js/fieldValidations.js"
window.onload = (event) => {
    document.formvalidator.setHandler('plusMinus90',
        function (value, element) {
            f = parseFloat(value);
            return (f >= -90.0 && f <= 90.0);
        });
    document.formvalidator.setHandler('plusMinus180',
        function (value, element) {
            f = parseFloat(value);
            return (f >= -180.0 && f <= 180.0);
        });
  // highlight-start
    document.formvalidator.setHandler('reference',
        function (value, element) {
            const orgs = Joomla.getOptions('com_example.refOrgs');
            for (org of orgs) {
                if (value.startsWith(org)) {
                    return true;
                }
            }
            return false;
        });
  // highlight-end
};
```

Because we're changing JS code we need to increase the asset's version in the joomla.asset.json file,
so that there's no risk of the browser using a cached version of the code:

```json title="media/com_example/joomla.asset.json"
    {
      "name": "com_example.fieldValidations",
      "type": "script",
      "uri": "com_example/fieldValidations.js",
      "dependencies": [
        "form.validate"
      ],
      "attributes": {
      },
    // highlight-next-line
      "version": "1.1.0"
    }
```

## Installation

In the manifest file, update the version number:

```xml title="com_example/example.xml"
  <!-- highlight-next-line -->
    <version>0.19.0</version>
...
```

and then install the updated component.

Edit a landmark and verify that the client-side validation on the reference field is working as you expect.

## Challenge

In our code we're calling ComponentHelper::getParams('com_example') to get the reference organisations 3 times:

1. to set the data-validation-text attribute

2. to pass the array of reference organisations to JavaScript

3. to use them within the server custom validation rule (within the previous step).

As an aside, this doesn't result in 3 queries to the database, because Joomla stores the results locally
and then returns them from the local storage on subsequent invocations.
You'll find that Joomla often implements this pattern to minimise database queries. 

We've coded the LandmarkModel::getReferenceOrganisations instance method to obtain the reference organisations config parameter,
and use this function for the first 2 cases above. 
But it's difficult to use in the 3rd case because there's not an easy way to access the Model instance.

However, the getReferenceOrganisations function doesn't use any instance variables, so we could make it a static method,
and then use Joomla namespacing rules to access this static function from the ReferenceRule::test function,
thus making the code more DRY.

Can you get this approach to work?