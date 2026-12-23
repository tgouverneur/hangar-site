---
title: Home and navigation
summary: The frame around every page of Hangar — header, menu, home page, About, and the pages you see when an address is unknown or closed to you.
screens: [home, home-connect, about, not-found, denied]
order: 10
---

# Home and navigation

Every page of Hangar sits in the same frame: a header across the top, a menu on the left and the page itself in the
middle. This page describes that frame, the home page, and the few pages Hangar shows on its own (About, "Page not
found", "You cannot open this page"). The behaviour shared by all screens — lists, forms, notifications, the end of a
session — is described in [Working in Hangar](working-in-hangar.md).

## What you see depends on your roles {#visibility}

Hangar never shows a button, a menu entry or a page you are not allowed to use. Each menu entry appears only if your
roles give you the privilege its page needs; a group of entries with nothing visible in it disappears, and so does a
whole section. There are no greyed-out entries. If you think something is missing, ask an administrator for the
privilege (see [Roles](../security/roles.md) and [Privileges](../security/privileges.md)).

When guest access is on (see [Anonymous access](../security/anonymous-access.md)), visitors who have not signed in see
what the guest role allows; otherwise every address leads to the [sign-in page](sign-in.md) first.

## Header {#header}

The header is the bar across the top of every page except the sign-in page. From left to right:

| Element | What it does |
|---|---|
| Hangar logo | Back to the home page. |
| Search field | Finds components by keyword in every repository you can read; pressing Enter opens the search page with the results. |
| **System health** | Opens the Status page; see below. |
| **Reload data** | Reads the data of the current page again; see below. |
| **Help: about Hangar** | Opens [About Hangar](#about). |
| **Sign in** / **My account: *user*** | Signed out: opens the sign-in page, which brings you back to the page you were on. Signed in: the button shows your user ID and opens [My account](my-account.md). |
| **Switch to dark theme** / **Switch to light theme** | Changes the colours of the screens; see below. |

#### System health {#header-health}

A tick means that every health check passes on every instance of Hangar ("Health: all checks pass"). A warning sign
with a red dot means that at least one check fails on at least one instance ("Health: attention needed"), whichever
instance answered your browser. Click it to open the Status page and see which check fails. The indicator is shown
only if you may open the Status page (`metrics:read`).

#### Reload data {#header-reload}

Reads the data of the current page again, keeping its filters and position; forms are read again too. If the page has
unsaved edits, Hangar first asks whether to leave them. A short "Data reloaded" message confirms.

#### Theme {#header-theme}

The light theme is the default. Your choice is kept in this browser only: another browser, or a private window, starts
in the light theme again.

#### Page banners {#header-banners}

An administrator can add an HTML banner above the header and below the page (capability "Page banners", see
[Interface settings and page banners](../system/interface-settings.md#page-banners)). Banners are shown on every page
except the sign-in page.

### Who can use it

Everyone who can see the screens. "System health" needs the privilege of the Status page.

## Menu {#navigation}

The menu on the left is organised by what people come to do:

| Section | Entries |
|---|---|
| Home | the home page |
| Components | Search (keyword, advanced, then one entry per format once a repository of that format exists), Browse, Upload, Tags |
| Repositories | Repositories, Storage (Blob stores, Data store), Rules (Cleanup policies, Routing rules, Content selectors) |
| Access | Users, Roles, Privileges, Sign-in (Realms, LDAP, SAML, OAuth 2.0 / OIDC, Anonymous access, User tokens), SSL certificates |
| Operations | Status, Nodes, Tasks, Logs (Log files, Log levels), Support (System information, Support ZIP), Server settings (Email server, HTTP and proxy, Capabilities, API) |
| Help | About |

The entry of the current page is highlighted and its group opens. The button at the top of the menu folds it to icons
or unfolds it; on a phone, the menu opens over the page. Under each page title, a breadcrumb (for example
*Home › Access › Users › alice*) leads back to every level above.

### Who can use it

Everyone; each entry follows the rights of its page.

## Home {#home}

![The home page of Hangar for an administrator: usage figures and quick actions](../images/using/home-and-navigation/home.png)

### What it is for

The page Hangar opens on. It says what Hangar is for and offers shortcuts to the most common tasks.

### What it shows

#### Usage {#home-usage}

Shown to administrators only: three figures for the whole cluster of Hangar instances.

- **Components stored**: the number of components in all repositories.
- **Busiest day (30 days)**: the highest number of client requests in one day over the last 30 days, with that day.
- **Busiest month (12 months)**: the same for one month over the last 12 months.

A *request* here is a download or an upload made by a client (mvn, npm, docker, pip, helm, curl…) on the address of a
repository. Using the screens or the API does not count. Before anything is counted, the frame reads "Nothing counted
yet". These are figures, not quotas: Hangar has no usage limit.

#### Quick actions {#home-actions}

At most three of the following, in this order, each only if you may use it:

- **Health** — see whether every part of Hangar works (opens Status);
- **Cleanup** — decide which components are removed, and when (opens Cleanup policies; administrators);
- **Browse** — explore the content of the repositories (once a repository can be browsed);
- **Search** — find components by their properties;
- **Connect a client** — set up a build tool to use Hangar (see below).

### Who can use it

Signed-in users, and visitors when guest access is on. With guest access off, a visitor who opens Hangar lands on the
sign-in page instead.

## Connect a client {#home-connect}

The quick action **Connect a client** opens the window **Find the address of a repository**, which explains in two
steps how to point a build tool at Hangar:

1. **Choose a repository** — open Repositories in the menu and pick the repository your tool should use.
2. **Copy its address** — copy the address shown for that repository and paste it into the settings of your tool.

The settings of each tool are explained in the client guides: [Maven](../clients/maven.md), [npm](../clients/npm.md),
[Docker](../clients/docker.md), [pip](../clients/pypi.md), [Helm](../clients/helm.md), [apt](../clients/apt.md),
[raw files](../clients/raw.md).

Once you close this window, the action is no longer offered in this browser.

## About Hangar {#about}

![About Hangar, Version tab](../images/using/home-and-navigation/about.png)

### What it is for

Tells which version of Hangar you are using, and under which licence.

### What it shows

- Tab **Version**: **Version**, **Revision** (the source revision it was built from) and **Built on**
  (the date of the build). Give these when you report a problem.
- Tab **Legal notices**: Hangar is free software under the Apache License, Version 2.0 (**Read the licence** shows the
  text); the name Hangar and its logo are not covered by the licence. **Third-party components** lists the components
  of the server and of the screens with their version and licence. If the server's list cannot be read, the page says
  so and lists those of the screens only.

**Done** closes the page.

### Who can use it

Signed-in users, and visitors when guest access is on. With guest access off, a visitor is asked to sign in first.

## Page not found {#not-found}

![The page "Page not found"](../images/using/home-and-navigation/not-found.png)

Shown when nothing exists at the address you opened, for example a mistyped address or a page that was removed:
"Nothing lives at this address. It may have moved or been removed." The address stays as you typed it, so that you can
correct it; **Back to Home** leads to the home page.

With guest access off, a visitor who is not signed in is first asked to sign in, and then sees this page.

## You cannot open this page {#denied}

![The page "You cannot open this page"](../images/using/home-and-navigation/denied.png)

Shown to a signed-in user who opens the address of a page that exists but that their roles do not allow: "Your roles
do not include this page. Ask an administrator for the privilege if you need it." **Back to Home** leads to the home
page. A visitor who is not signed in is sent to the [sign-in page](sign-in.md) instead, and comes back to the page
after signing in.

## Browser tab title {#tab-title}

The title of the browser tab is the title of the page followed by the title of the installation, for example
"Users - Hangar". The second part is the **Page title** of the
[interface settings](../system/interface-settings.md#ui-settings-title) ("Hangar" by default).
