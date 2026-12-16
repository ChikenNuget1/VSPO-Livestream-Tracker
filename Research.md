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
## How do I retrieve related video data?
### Youtube
[Youtube Documentation](https://developers.google.com/youtube/data/guides/implementation/videos)
Youtube has the Youtube Data API.

We can retrieve a channel's uploaded videos.
#### Step 1: Retrieve the playlist ID for the channel's uploaded videos
Call the ```channels.list``` method to retrieve the ID of the playlist that contains the channel's uploaded videos.
There are several ways to identify the channel:
    - Set the ```mine``` parameter to ```true``` to retrieve information for the authenticated user's YouTube channel. Your request must be authorized using OAuth 2.0.
    - Set the ```forUsername``` parameter to a YouTube username to retrieve information for the channel associated with that username.
    - Set the ```id``` parameter to the YouTube channel ID that uniquely identifies the channel for which you are retrieving information.
#### Step 2: Retrieve the list of uploaded videos.
Call the ```playlistItems.list``` method to retrieve the list of uploaded videos. Set the ```playlistId``` parameter's value to the value obtained in step 1.

We can also retrieve live broadcasts of a channel by calling the ```liveBroadcasts.list``` method. We can then filter by ```broadcastStatus```.

### Twitch
[Twitch Documentation](https://dev.twitch.tv/docs/api/videos)

When a broadcaster enables on-demand videos, their live streams are saved as videos.

The Twitch API lets apps:
    Display a list of videos. Users can then select a video from the list to watch.
    
To get videos, use the [Get Videos](https://dev.twitch.tv/docs/api/reference/videos#get-videos) API. The API lets you get videos by ID, by broadcaster, or by game. The request requires an app access token or user access token.

#### Getting videos by ID
To get videos by ID, set the id query parameter to the ID of the video you want to get. To specify multiple IDs, repeat the id parameter for each video you want to get. ```id=123&id=456&id=789```

#### Getting videos by broadcaster
To get a broadcaster's videos, set the ```user_id``` query parameter to the ID of the broadcaster whose videos you want to get. The API returns the videos in descending order by when they were created.

## How do I identify VSPO members?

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

#### Events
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

# API Research

### For YouTube Data API
To get videos we need to go through a two step process.

First, we need to ```channels.list``` where we will get the JSON body of the channel's information.

```
curl \
  'https://youtube.googleapis.com/youtube/v3/channels?part=snippet%2CcontentDetails%2Cstatistics&forHandle=%40GoogleDevelopers&key=[YOUR_API_KEY]' \
  --header 'Accept: application/json' \
  --compressed
```

From here we must find the 
```
"contentDetails": {
        "relatedPlaylists": {
          "likes": "",
          "uploads": "UU_x5XG1OV2P6uZZ5FSM9Ttw"
        }
      }
```
We want to extract the ```uploads``` string, in this case ```UU_x5XG1OV2P6uZZ5FSM9Ttw```.

Once we have extracted this we need to go to ```playlistItems.list``` where we can then see the videos. Example output below for one video.
```
curl \
  'https://youtube.googleapis.com/youtube/v3/playlistItems?part=snippet%2CcontentDetails&maxResults=25&playlistId=PLBCF2DAC6FFB574DE&key=[YOUR_API_KEY]' \
  --header 'Accept: application/json' \
  --compressed
```

```
{
      "kind": "youtube#playlistItem",
      "etag": "IPSK8qYBjUgIrMHNlvHgw0NNAcM",
      "id": "UExCQ0YyREFDNkZGQjU3NERFLkE2OTA3QzIwNEI3RjYxMDE",
      "snippet": {
        "publishedAt": "2013-10-18T14:55:24Z",
        "channelId": "UCvceBgMIpKb4zK1ss-Sh90w",
        "title": "Andrew Willis, Skatepark Engineer",
        "description": "Andrew Willis built a skatepark in East London using reclaimed materials left over from the Olympic Games, creating a lasting legacy for the local community of Hackney Wick.",
        "thumbnails": {
          "default": {
            "url": "https://i.ytimg.com/vi/GvgqDSnpRQM/default.jpg",
            "width": 120,
            "height": 90
          },
          "medium": {
            "url": "https://i.ytimg.com/vi/GvgqDSnpRQM/mqdefault.jpg",
            "width": 320,
            "height": 180
          },
          "high": {
            "url": "https://i.ytimg.com/vi/GvgqDSnpRQM/hqdefault.jpg",
            "width": 480,
            "height": 360
          },
          "standard": {
            "url": "https://i.ytimg.com/vi/GvgqDSnpRQM/sddefault.jpg",
            "width": 640,
            "height": 480
          }
        },
        "channelTitle": "Google Search Stories",
        "playlistId": "PLBCF2DAC6FFB574DE",
        "position": 0,
        "resourceId": {
          "kind": "youtube#video",
          "videoId": "GvgqDSnpRQM"
        },
        "videoOwnerChannelTitle": "Google Search Stories",
        "videoOwnerChannelId": "UCvceBgMIpKb4zK1ss-Sh90w"
      },
      "contentDetails": {
        "videoId": "GvgqDSnpRQM",
        "videoPublishedAt": "2013-10-18T07:03:29Z"
      }
    },
```

After testing, I have confirmed that this method lists out current livestreams and even upcoming livestreams.

Once we have this info. We can extract the ```videoId``` from ```contentDetails```.

With that we can access the ```videos.list``` endpoint to gain information on the video to see whether it is live, upcoming, or done.

After research, we just need to look at the ```liveBroadcastContent``` to tell whether it is live, upcoming, or done.

| Status | Resulting Code |
| :---: | :---: | 
| Upcoming | ```"liveBroadcastContent": "upcoming"``` | 
| Live | ```"liveBroadcastContent": "live"``` | 
| Finished | ```"liveBroadcastContent": "none"``` | 


After testing, using the ```videos.list``` for multiple videos is way more efficient. Just split video id by ','.

Ok. Adding ```liveStreamingDetails``` to the requested parameters of ```videos.list``` return the exact scheduled, started, and end dates and time.

```
      "liveStreamingDetails": {
        "actualStartTime": "2026-12-11T12:10:57Z",
        "actualEndTime": "2026-12-11T15:45:13Z",
        "scheduledStartTime": "2026-12-11T12:15:00Z"
      }
```
Is the format for a finished stream.

An upcoming stream will only have ```scheduledStartTime```.

A live stream will have ```scheduledStartTime``` and ```actualStartTime```.

All the times in the response body is in UTC so must be converted.

For both API endpoints, we do not need the OAuth access key but do need the API key.

Not confirmed yet but I imagine this is an aggregate of both livestream and uploaded videos and it sorted them by most recent to oldest.

# Next Steps

# Sources / References
https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions

https://developers.google.com/youtube/data

https://dev.twitch.tv/docs/api/

https://developer.chrome.com/docs/extensions/how-to/integrate/oauth