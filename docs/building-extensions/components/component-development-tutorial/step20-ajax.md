---
sidebar_position: 20
title: Step 20 Ajax
---

## Introduction

In this step we develop a search button to find what landmarks are within the bounds of the map,
and we implement the search using an Ajax call to the server.

The code is available at [com_example step 20](https://github.com/joomla/manual-examples/tree/main/component-tutorial/step18_ajax).

## Learning Points

Ajax

JsonResponse

Writing system messages from JavaScript

## Approach

Here is a list of the changes:

1. We output a Search button on the landmark site page, coded within the landmark tmpl file.

1. In the JavaScript map.js we'll implement an onclick listener for the search button,
and when the event fires we'll make an Ajax call to the server to find the landmarks.
The Ajax call will include the `task` set to 'ajax.mapsearch', plus the current lat/long bounds of the map.

1. This HTTP request will be routed to the mapsearch() method of an AjaxController, so we will need to implement this.
We'll implement a Model function to perform the database query and return the results, 
and then the Controller will use the JsonResponse class to return the data in the Ajax response.

1. When the JavaScript code receives the Ajax response it will update the map with the set of markers returned.

1. In addition, we have to implement JavaScript code to handle when things go wrong.

## Landmark tmpl file

Here's the updated file:

```php title="components/com_example/tmpl/landmark/default.php"
<?php
\defined('_JEXEC') or die;
use Joomla\CMS\HTML\HTMLHelper;
use Joomla\CMS\Language\Text;

$zoom = $this->data->mergedParams->get('zoom');
$zoom = $zoom ?? 10;  // we shouldn't really need this!

$this->document->getWebAssetManager()->usePreset("com_example.map");

// Prepare the location data for sending to the JavaScript code - assume location of [0,0] means it's not set
$lat = floatval($this->data->latitude);
$long = floatval($this->data->longitude);
$locationDefined = ($this->data->latitude !== 0.0 || $this->data->longitude !== 0.0);

// Pass the language constant and location data down to JS
Text::script('COM_EXAMPLE_LANDMARK_LOCATION_NOT_DEFINED');
$mapParams = ['landmark' => $this->data->title, 'latitude' => $lat, 'longitude' => $long, 'locationDefined' => $locationDefined, 'zoom' => $zoom];
$this->document->addScriptOptions('com_example.mapParams', $mapParams);
?>
<h4><?php echo $this->escape($this->data->title);?></h4>
<p><?php echo Text::_('COM_EXAMPLE_LANDMARK_REFERENCE_LABEL') . $this->escape($this->data->reference);?></p>
<?php 
    $picture = json_decode($this->data->picture);
    if ($picture) {
        $src = $picture->imagefile ?? "";
        if (strlen($src) > 0) {
            $clean = HTMLHelper::_('cleanImageURL', $src);
            $altText = $picture->alt_text ? $this->escape($picture->alt_text) : "";
            echo "<img src=\"{$clean->url}\" alt='{$altText}'>";
        }
    }
?>
<p><?php echo $this->data->description;?></p>
<div id="map"></div>
  // highlight-start
<button type="button" id="search-map" class="btn btn-primary">
    <span class="icon-search" aria-hidden="true"></span><?php echo Text::_('COM_EXAMPLE_LANDMARK_MAP_SEARCH');?>
</button>
<?php echo HTMLHelper::_('form.token'); ?>
  // highlight-end
```

Note that:

1. Joomla uses Bootstrap for styling - hence the button classes

2. We've included the form.token here. 
It's arguably not really necessary here as we're not updating any server data,
but it does demonstrate how can use it within your extensions' Ajax requests.

The use of icons was introduced in [Step 9 Adding a Record](./step09-add-record.md).

## JavaScript

Here's the updated map.js:

```js title="com_example/media/com_example/js/map.js"
import {LeafletMap, TileLayer, Marker} from "https://cdn.jsdelivr.net/npm/leaflet@2.0.0-alpha.1/dist/leaflet.js";

const params = Joomla.getOptions('com_example.mapParams');
// highlight-start
let markersDisplayed = [];  // the Markers which are currently shown on the map
let map;
// highlight-end

// Draw the map
if (params.locationDefined) {
    const latitude = parseFloat(params.latitude);
    const longitude = parseFloat(params.longitude);
    const zoom = parseInt(params.zoom);

  // highlight-next-line
    map = new LeafletMap('map').setView([latitude, longitude], zoom);

    new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

  // highlight-next-line
    const marker = new Marker([latitude, longitude]).addTo(map)
        .bindPopup(params.landmark)
        .openPopup();
  // highlight-next-line
    markersDisplayed.push(marker);
} else {
    document.getElementById("map").innerText = Joomla.Text._("COM_EXAMPLE_LANDMARK_LOCATION_NOT_DEFINED");
}

  // highlight-start
// Set up onclick event on the search button - to find landmarks within the current map area
const searchButton = document.getElementById('search-map');
if (searchButton) {
    searchButton.addEventListener('click', search);
}

// Handle the onclick event on the search button
// by sending an Ajax request with the current map bounds
async function search(event) {
    if (!map) return;
    
    // Form the URL parameters for the Ajax request
    const params = new URLSearchParams();
    params.append("option", "com_example");
    params.append("task", "ajax.mapsearch");
    params.append("format", "json");
    const token = Joomla.getOptions('csrf.token', '');
    if (token) {
        params.append(token, '1');
    }
    // Find the map bounds using the leaflet API, and add to URL parameters
    const bounds = map.getBounds();
    params.append("west", bounds.getWest());
    params.append("east", bounds.getEast());
    params.append("north", bounds.getNorth());
    params.append("south", bounds.getSouth());

    try {
        const response = await fetch(`index.php?${params}`);
        
        if (!response.ok) {  // HTTP response status code outside 200 to 299
            Joomla.renderMessages({"error": [`Ajax Response status ${response.status} ${response.statusText}`]});
            console.log(response);
            return;
        }

        const result = await response.json();
        console.log(result);
        if (!result.success) {  // this is set within the server JsonResponse call
            Joomla.renderMessages({"error": [result.message]});
        } else {  // all is good!
            updateMarkers(result.data);
        }
        
    } catch (error) {  // can occur eg if there's a javascript syntax error
        Joomla.renderMessages({"error": ['exception caught', error.message]});
        console.error(error);
    }
}

function updateMarkers(data) {
    // Clear previously searched markers before adding new ones
    markersDisplayed.forEach(marker => marker.remove());
    markersDisplayed = [];

    // Add the new markers to the map
    data.forEach(location => {
        const popupContent = document.createElement('div');
        popupContent.textContent = location.title;  // this will escape the string passed down
        console.log(location.latitude, location.longitude, popupContent.textContent);
        const marker = new Marker([parseFloat(location.latitude), parseFloat(location.longitude)])
            .addTo(map)
            .bindPopup(popupContent);
        markersDisplayed.push(marker);
    });
}
  // highlight-end
```

There are several things to note here.

1. We've moved the `map` variable outside the `if (params.locationDefined)` statement so that it's accessible elsewhere,
and also added an array variable `markersDisplayed` to keep track of what landmarks are displayed.
These variables don't pollute the JavaScript global space because the whole source file is a module.

1. The `search` function implements the Ajax call. 
In the Module Tutorial [Step 9 Adding Ajax](../../modules/module-development-tutorial/step9-ajax.md) we used the Joomla Ajax implementation,
so here for variety we use the standard `fetch` API.
We'll cover the error handling aspects in more detail later,
but note the form of the `Joomla.renderMessages` calls used to display messages in the system message area.

1. Note how we get the security token using `Joomla.getOptions('csrf.token', '')` and add it to the request.

1. The `console.log` calls have just been left in for your convenience.

1. As in other places, we should be sanitizing data retrieved from the database before displaying it to users.
The leaflet [popup document](https://leafletjs.com/reference.html#popup) states:

Security note. Popup string content is rendered as HTML. If your content may include untrusted input 
(e.g. data from users or external APIs), sanitize it first, 
or build a DOM element using textContent to render it as plain text:

```
const el = document.createElement('div');
el.textContent = untrustedString;
marker.bindPopup(el);
```

So the `title` fields retrieved in the search call are sanitized before being set as popup text.
In the code for drawing the original map the title is left unsanitized (in case you want to experiment).

As the map.js file is being updated, the version in the joomla.asset.json should be incremented,
to ensure that the browser doesn't used a cached copy of the code.

The `Joomla.renderMessages` code used above is in media/system/js/messages.js,
and we need to include this as a dependency.

```json title="media/com_example/joomla.asset.json"
    {
      "name": "com_example.map",
      "type": "script",
      "uri": "com_example/map.js",
      "dependencies": [
        "com_example.leaflet",
  // highlight-next-line
        "core","messages"
      ],
      "attributes": {
        "type": "module"
      },
  // highlight-next-line
      "version": "1.2.0"
    },
```

## Ajax Controller

Joomla components usually have a dedicated AjaxController, so we've followed that pattern 
(although it's not strictly necessary - you just set your `task` parameter accordingly).

```php title="components/com_example/src/Controller/AjaxController.php"
<?php
namespace My\Component\Example\Site\Controller;

\defined('_JEXEC') or die;

use Joomla\CMS\MVC\Controller\BaseController;
use Joomla\CMS\Response\JsonResponse;

class AjaxController extends BaseController
{
    public function mapsearch(): void
    {
        try {
            $this->checkToken('get');
        
            $north = $this->input->get('north', 0, 'FLOAT');
            $south = $this->input->get('south', 0, 'FLOAT');
            $east = $this->input->get('east', 0, 'FLOAT');
            $west = $this->input->get('west', 0, 'FLOAT');

            $model = $this->getModel('landmark');
            $results = $model->getSearchResults($north, $south, $east, $west);

            echo new JsonResponse($results);

        } catch (\Exception $e) {
            echo new JsonResponse($e);
        }

        $this->app->close();
    }
}
```

Notes

1. We use `$this->checkToken('get')` to check the security token. 
This function will redirect the HTTP request if it isn't valid.

1. As usual, we need to ensure that input parameters are filtered.
Hackers can craft Ajax requests as easily as other HTTP requests. 

1. The model `getSearchResults` function will return an array of associative arrays 
for the title, latitude and longitude fields of each landmark. 
This is a convenient way to pass data to JavaScript, as it will appear as an array of JavaScript Objects.

1. The JsonResponse class is used to form the Ajax response, and the `$results` passed in as a parameter.
You can find relevant documentation in [Ajax and JsonResponse](../../../general-concepts/javascript/ajax.md).

1. The whole is enclosed within a try/catch block, 
and if an exception occurs then it is handled also by JsonResponse.
The JsonResponse constructor examines the type of the first parameter passed in 
to determine how to construct the Ajax response. 

1. You can close the Joomla application with `$this->app->close()` if you wish, and this saves processing time,
although it doesn't cause a problem with the response if you omit this line. 

## Updated Landmark Model

We add a function into the LandmarkModel to handle the search.

```php title="components/com_example/src/Model/LandmarkModel.php::getSearchResults"
  // highlight-start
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
        $db->setQuery($query);
        $results = $db->loadAssocList();
        return $results;
    }
  // highlight-end
```

For the database functionality see 
[Using Prepared Statements](../../../general-concepts/database/select-data.md#using-prepared-statements)
and [loadAssocList()](../../../general-concepts/database/query-results.md#loadassoclist).

## Updated Language Strings

```php title="components/com_example/language/en-GB/com_example.ini"
COM_EXAMPLE_LANDMARK_LOCATION_NOT_DEFINED="Landmark location not defined"
// highlight-next-line
COM_EXAMPLE_LANDMARK_MAP_SEARCH="Search"
COM_EXAMPLE_LANDMARK_REFERENCE_LABEL="Reference: "
```

In this language file we're organising the language constants in alphabetical order,
rather than grouped by area, as they are in the administrator language files.
This is the approach which the Joomla development team use for the Joomla core extensions.

You can decide which approach suits you better when we look at supporting multiple languages.

## Installation

In the manifest file, update the version number:

```xml title="com_example/example.xml"
  <!-- highlight-next-line -->
    <version>0.20.0</version>
...
```

and then install the updated component.

Experiment with moving and zooming the map, and using the search facility.

## Error Handling

This is necessarily a fair amount of error handling associated with the Ajax call. 
This section details this, and describes how you can generate these errors, if you want to test the functionality.

The [JsonResponse documentation](../../../general-concepts/javascript/ajax.md) 
includes descriptions of some errors which can occur and how to report them from within the JavaScript code.

### Invalid status

```js
    if (!response.ok) {  // HTTP response status code outside 200 to 299
        Joomla.renderMessages({"error": [`Ajax Response status ${response.status} ${response.statusText}`]});
        console.log(response);
        return;
    }
```

The fetch API response object is documented eg in [Fetch API Response](https://developer.mozilla.org/en-US/docs/Web/API/Response).
This branch of code is taken if there is a response status code outside 200 to 299,
for example, a 404 (not found) or 500 (internal server error).

You can demonstrate this by eg

- changing the URL in the fetch call from index.php to indx.php

- changing the URL `option` parameter from "com_example" to "com_xampl"

- introducing a PHP syntax error in the AjaxController.php file.

In these cases the server code execution doesn't call the JsonResponse class.

### Unsuccessful Result

```js
    if (!result.success) {  // this is set within the server JsonResponse call
        Joomla.renderMessages({"error": [result.message]});
    }
```

This condition is set by JsonResponse, within AjaxController::mapsearch()
and in our case this is set only if an exception is generated,
and the code falls through to the `catch` block.

However, it doesn't have to be associated with an exception.
As described in [JsonResponse documentation](../../../general-concepts/javascript/ajax.md)
you can use the [JsonResponse constructor API](cms-api://classes/Joomla-CMS-Response-JsonResponse.html)
to set directly the parts of the response.
For example, you can set the `success` field to `false` if the call to `getSearchResults` returns no rows.

You can generate an exception in LandmarkModel::getSearchResults() 
by changing the name of the table from '#__example_landmarks' to eg '#__example_landmarx'.

### JavaScript Exception

The call to `fetch` is enclosed within a try/catch block:

```js
    } catch (error) {  // can occur eg if there's a javascript syntax error
        Joomla.renderMessages({"error": ['exception caught', error.message]});
        console.error(error);
    }
```

so you can generate an exception by changing eg "fetch" to "vetch".

## Challenge

If no landmarks are found in the search area then the visual effect isn't good, as nothing changes on the map,
and the user is left wondering whether the functionality worked at all. 

Can you change the code so that if no landmarks are found then a system message is output from the JavaScript?

If you like, you can also output a success message detailing the number of landmarks found. 