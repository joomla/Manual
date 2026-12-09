---
sidebar_position: 2
title: Time Form Field
---

The **time** form field type provides an input for a time of day. It renders as HTML `<input type="time">`; the value is a string `HH:MM` or `HH:MM:SS` (24-hour clock).

- **type** (mandatory) must be *time*.
- **name** (mandatory) is the unique name of the field.
- **label** (mandatory) (translatable) is the field html label.
- **description** (optional) (translatable) is the [field description](../standard-form-field-attributes.md#description).
- **default** (optional) is the default time, as `HH:MM` or `HH:MM:SS`. The string `now` gives the current time.
- **min** (optional) is the earliest time allowed, as `HH:MM` or `HH:MM:SS`. Any other value is ignored.
- **max** (optional) is the latest time allowed, as `HH:MM` or `HH:MM:SS`. Any other value is ignored.
- **step** (optional) is the step between values, in seconds. Browsers use 60 when it is not set.
- **filter** (optional) converts the time between UTC and a time zone: `SERVER_UTC` (the server time zone) or `USER_UTC` (the user's time zone). The time is shown in that time zone and saved in UTC, as a date and time (`Y-m-d H:i:s`). Without a filter, the time is shown and saved as it is (`now` is then the current time in UTC).
- **layout** (optional) is the name of the layout being used to render the field, default "joomla.form.field.time".

Implemented by: libraries/src/Form/Field/TimeField.php

## Example XML parameter definition

```xml
<field
    name="mytime"
    type="time"
    label="COM_EXAMPLE_TIME_LABEL"
    description="COM_EXAMPLE_TIME_DESC"
    default="09:00"
    min="08:00"
    max="18:00"
    step="900"
/>
```

This field accepts a time between 08:00 and 18:00, in steps of 15 minutes.

## Notes on min, max and step

The browser applies **min**, **max** and **step**: it marks a time outside the range, or between two steps, as invalid. The time picker that opens from the clock icon often does not respect them, and a time can still be typed in. They are not checked on the server, unless you add [validation](../standard-form-field-attributes.md#validate).

Seconds are shown when the value has seconds other than `:00`, or when **step** is less than 60. A **step** of a whole number of minutes or hours applies to the minutes or hours when the up and down arrow keys are used.
