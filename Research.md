---
title: Research Notes — VSPO Stream Tracker
date: 2026-12-11
status: In Progress
tags: [research, notes]
---

# Overview
### Purpose
A browser extension that aggregates livestream information from VSPO members across Youtube, Twitch, and Twitcast.

### Core Functionality
- Show current live streams
- Show past streams
- Show future streams
- Blacklist/block members
- Notification system when subscribed members go live

### Constraints
- No user account required
- Must support the three popular streaming platforms, Youtube, Twitch, and Twitcast

# Research
## How do I retrieve live streams?

## How do I retrieve scheduled streams?

## How do I retrieve past streams?

## How do I identify VSPO members?

## How do browser notifications work?

## How do browser extensions work?
An extension consists of a collection of files, packaged for distribution and installation.

![Extension Structure](image.png)

### manifest.json
[Firefox Documentation](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json)

his file must be present in all extensions. It contains basic metadata, such as name, version, and required permissions.
The manifest can also contain points to several other file types such as:
- Background scripts
- Icons
- Sidebars, popups, and options page
- Content scripts
- Web-accessible resources.

### Background Scripts
[Background Scripts](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Background_scripts)

[Background](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background)

Extensions often need to respond to events that occur in the browser independently of the lifetime of any particular web page or browser window. That is what background scripts are for.
Background scripts can be persistent or non persistent.
- Persistent background scripts load as soon as the extension loads and stay loaded until the extension is disabled or uninstalled. Only Manifest V2 extensions can use persistent background scripts.
- Non-persistent background scripts load when needed to respond to an event and unload when they become idle. Both Manifest V3 and Manifest V2 extensions can use this behavior.

Manifest V2 sounds better for this extension but we can use Manifest V3 with its background execution model. We can use
- [Alarm API](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/alarms) to schedule periodic checks
- [Background event handling](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Background_scripts#convert_to_non-persistent) to respond to browser events
- [Storage API](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/storage) to preserve state between background executions
- Notifications to alert when a member goes live

Use the ```background``` key to include one or more background scripts, a background page, or a Service worker in your extension.

Background scripts are the place to put code that needs to maintain a long-term state or perform long term operations independently of the lifetime of any particular web pages or browser windows.

In terms of browser support
- Chrome:
    - Supports ```background.service.worker```
    - Supports ```background.scripts``` in Manifest V2 extensions only.
- Firefox
    - ```background.service.worker``` not supported
    - Supports ```background.scripts```.

To support browsers with different Manifest V3 background script implementations, specify both ```scripts``` and ```service_worker``` in the ```background``` key. Browsers that support extension background service workers use ```service.worker```, while browsers that use event pages will use ```scripts```.

### Sidebars, popups, and options pages
[Firefox Documentation](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/user_interface/Extension_pages)

[Popups](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/user_interface/Popups)

The extension can include user interface components defined using an HTML document
- Sidebar, a pane displayed at the left of the browser window, next to the web page
- Popup, a dialog displayed when the user clicks on a toolbar button or address bar button
- Options, a page shown when the user accesses your add-on's preferences in the browser's native add-on manager
For each of these components, we create an HTML file and point to it using a specific property in manifest.json. The HTMl file can include CSS and JavaScript files,  just like a standard web page.

The popup is specified as an HTML file, which can include CSS and JavaScript files. The popup's document is loaded every time the popup is shown, and unloaded every time the popup is closed.

The HTML file is included in the extension as part of the ```broswer_action``` or ```page_action``` key by ```"default_popup"``` in the manifest.json

Popups resize automatically to fit their content.

### Content Scripts 
[Firefox Documentation](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Content_scripts)

Content scripts can access and manipulate web pages. Content scripts are load into web pages and run in the context of that particular page.

### What does the browser need to know about my extension?
Firefox identifies extensions by an icon in various parts of the interface. So an icon must be provided.
For Firefox:
- Define an ```action```, which is a button attached to the Firefox toolbar.
    - For the button we must supply:
        - A default icon, and icons to use when Firefox displays light and dark text
        - A tooltip
        - A popup to display when the user presses the button. The popup includes HTMl, CSS, and JavaScript.
- Define an icon for the extension. The add-ons manager displays the icon with the extension details

### Storage
[Firefox Documentation](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/storage)

Enables extensions to store and retriever data, and listen for changes to stored items.
- Asynchronous
- Values are scoped to the extension.
- The values stored can be any JSON-ifiable value, not just ```String```. You do not need to converted values to JSON ```Strings``` prior to storing them, but they are represented as JSON internally.
- Multiple key/value pairs can be set or retrieved in the same API call.

To use this API, we need to include the ```"storage"``` permission in our ```manifest.json``` file

#### Types
```storage.StorageArea```
    An object representing a storage area
```storage.StorageChange```
    An object representing a change to a storage area

#### Properties
```storage``` has four properties, which represent the different types of available storage area.

```storage.local```
    Represents the local storage area. Items in local storage are l ocal to the machine the extension was installed on.
```storage.managed```
    Represents the managed storage area. Items in managed storage are set by the domain administrator and are read-only for the extension. Trying to modify this namespace results in an error.
```storage.session```
    Represents the session storage area. Items in session storage are stored in memory and are not persisted to disk
```storage.sync```
    Represents the sync storage area. Items in sync storage are synced by the browser, and a re available across all instances of that browser that the user is logged into, across different devices.

### Alarms
[Firefox Documentation](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/alarms)

Schedule code to run at a specific time in the future.

Alarms do not persist across browser sessions. They are created globally across all contexts of a single extension.

To use this API you need to have the ```"alarms"``` permission

#### Types
```alarms.Alarm```
    Information about a particular alarm

#### Methods
```alarms.clear()```
    Clear a specific alarm, given it's name
```alarms.clearAll()```
    Clear all scheduled alarms.
```alarms.create()```
    Create a new alarm
```alarms.get()```
    Retrieves a specific alarm, given its name.
```alarms.getAll()```
    Retrieve all scheduled alarms.

#### Evenets
```alarms.onAlarm```
    Fired when an alarm goes off.

### Notifications
[Firefox Documentation](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/notifications)

Display notifications to the user, using the underlying operating system's notification mechanism.

The notification persists in the Windows Action Center until the browser is closed.

To use this API, you need to have the ```"notifications"``` permission

#### Types
```notifications.NotificationOptions```
    Defines the content of a notification
```notifications.TemplateType```
    The type of notification. For example, this defines whether the notification can contain an image.

#### Functions
```notifications.clear()```
    Clear a specific notification, given its ID.
```notifications.create()```
    Create and displsay a new notification
```notifications.getAll()```
    Get all notifications
```notifications.update()```
    Update a notification

#### Events
```notifications.onButtonClicked```
    Fired when the user clicked a button in the notification
```notifications.onClicked```
    Fired when the user clicked the notification, but not on a button
```notifications.onClosed```
    Fired when a notification closed, either by the system or because the user dismissed it
```notifications.onShown```
    Fired immediately after a notification  has been shown

### How can it communicate with APIs?

# Next Steps

# Sources / References
https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions