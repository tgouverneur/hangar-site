---
title: Interface settings and page banners
summary: The two capabilities that adjust the screens of Hangar for everyone — the title, refresh, inactivity and request time limits, and HTML banners at the top and bottom of every page.
screens: []
order: 40
---

# Interface settings and page banners

Two capabilities change how the screens of Hangar behave for everyone. Both are edited in [**Operations › Server
settings › Capabilities**](capabilities.md), like any capability, and apply on every instance within 5 seconds; open screens pick the new
values up without being reloaded.

## Interface settings {#ui-settings}

"Settings of the Hangar web interface." Hangar creates this capability, active, with the default values below the first
time it starts. If you disable it, the screens use the default values and the tab title becomes "Hangar".

#### Page title {#ui-settings-title}

The name of the installation, shown in the title of every browser tab after the name of the page ("Users - Hangar").
Required; "Hangar" by default. Use it to tell installations apart, for example "Hangar test".

#### Allow debug mode {#ui-settings-debug}

On by default. When on, adding `?debug` to the address of the screens writes detailed messages to the browser's
developer console, to investigate a problem with the screens. When off, `?debug` does nothing.

#### Refresh interval, signed in (s) {#ui-settings-refresh-signed-in}

How often, in seconds, the screens of a signed-in user ask the server for news: health of the system, changed settings,
a new version. 5 by default; 0 stops asking (the screens then only learn of changes when the page is reloaded).

#### Refresh interval, anonymous (s) {#ui-settings-refresh-anonymous}

The same for visitors who have not signed in. 60 by default; 0 stops asking.

#### Inactivity before sign-out (min) {#ui-settings-inactivity}

"0 means never". After this many minutes without activity in any tab of Hangar, the screens sign the person out, after a
30-second warning ([Still there?](../using/working-in-hangar.md#inactivity)). 30 by default. See also
[Sessions and passwords](../security/sessions-and-passwords.md#sessions).

#### Request time limit (s) {#ui-settings-request-time-limit}

How long the screens wait for an answer of the server before giving up with an error. 60 by default, 30 at least
("30 or more"). Uploading a file is never cut by this limit.

### Errors you may see

- "Required" — the page title is empty.
- "30 or more" — the request time limit is below 30 seconds.
- "0 or more" — a negative interval or delay.

## Page banners {#page-banners}

"HTML banners shown at the top and bottom of every page." Not present by default: create the capability to show
banners, for example to tell people which environment they are in, or to announce maintenance. Banners are shown on
every page except the sign-in page; disable or delete the capability to remove them.

#### Show top banner, Top banner (HTML) {#page-banners-top}

When **Show top banner** is on, the HTML of **Top banner (HTML)** is shown above the header of every page. "HTML shown
on every page; write $baseUrl for the address of Hangar, for example to show an image." For example:

```html
<b>Test environment</b> — data is deleted every night. <img src='$baseUrl/logo.svg' alt='' height='16'>
```

#### Show bottom banner, Bottom banner (HTML) {#page-banners-bottom}

The same, below the page.

#### What the HTML may contain {#page-banners-html}

Text, links, images and styles are kept. Scripts, event attributes (`onclick`, `onload`…) and `javascript:` addresses
are removed before the banner is shown: a banner can never run code in people's browsers.
