---
title: Working in Hangar
summary: What every screen has in common — lists and their filter, forms and their checks, messages, copying, the certificate window, and what happens when your session ends or the server cannot be reached.
screens: [unsaved-changes, confirm-password, inactivity, connection-lost, hangar-updated, how-to-use, copy, certificate-window]
order: 20
---

# Working in Hangar

The screens of Hangar are built from the same pieces. Learn them once here; the page of each screen only describes what
is particular to it.

## Lists {#lists}

A list shows one row per item (repository, user, role…). Click a row, or its name, to open the item. The address of an
item's page can be bookmarked and shared: opening it later shows the item directly, with a breadcrumb back to the list.
If the item no longer exists, the list is shown with a message such as "No user named “bob” was found."

- The button that creates an item (**Create role**, **Add directory**…) is shown only if you may create one.
- **Delete** is shown only if you may delete the item. Hangar always asks first, in a window titled
  "Delete *name*?" that says what will be lost; **Delete** goes ahead, **Keep** or **Cancel** leaves everything as it was.
- Long lists are split into pages: choose **Rows per page**, and move with **First page**, **Previous page**,
  **Next page** and **Last page**.

#### Filter list {#lists-filter}

The **Filter list** field above a list keeps only the rows that contain what you type, in any of their columns, without
regard to upper or lower case. Nothing matches: the list says "Nothing matches “*text*”." Clear the field to see every
row again.

## Forms {#forms}

Forms show their fields, a primary button (**Save**, **Create user**…) and **Cancel**.

- A field marked as required must be filled; a field you cannot change is shown read-only.
- Each field is checked as you type and again by the server when you save. A refused value is explained under the
  field; a problem that concerns the whole form is shown at the top of the form.
- On settings pages, **Save** and **Cancel** are active only once you have changed something, and **Save** only if
  every field is valid. **Cancel** puts back the saved values. While saving, the button reads "Saving…".
- If saving fails as a whole, the form says "The changes could not be saved." with the reason.
- If someone else changed the same item meanwhile, the server refuses your change ("This user was changed meanwhile.
  Reload it and try again.", and the same for roles and privileges): reload, then redo your change.
- When Hangar is in read-only mode, changes are refused with "The server is in read-only mode; changes are refused for
  now."

#### Input rules {#forms-input-rules}

The same rules, with the same messages, apply in every form and in the API:

| Kind of value | Rule | Message when refused |
|---|---|---|
| Name (repository, privilege, storage…) | letters, digits, `_`, `-` and `.`; does not start with `_` or `.` | "Use letters, digits, _ - or . only; do not start with _ or ." |
| Email address | `local-part@domain`, the last part of the domain 2 to 60 letters | "This is not an email address." |
| Host name | an IPv4 address, an IPv6 address in brackets, or a host name, with an optional `:port` | "This is not a valid host name." |
| Value that must not start or end with a space | no space at either end | "Remove the spaces at the start or end." |
| Web address | `http://` or `https://`, a host name (IPv6 in brackets and `_` accepted), a port from 1 to 65535, no space | "`Enter a web address such as https://repo.example.org`" |
| Port | 1 to 65535 | "Enter a port from 1 to 65535." |
| Subdomain | 1 to 63 letters, digits or dashes, starting with a letter and ending with a letter or a digit | "1 to 63 letters, digits or dashes, starting with a letter and ending with a letter or digit." |
| Number | a number, whole when required, within the allowed range | "Enter a number.", "Enter a whole number.", "*n* or more", "*n* or less" |
| Required value | not empty | "Required" |

## Fields described by the server {#server-fields}

Some forms — capabilities, tasks, and the extra fields of some privilege types — are built from a list of fields that
the server sends: their label, help text, whether they are required, their initial value and their limits. They behave
like any other field. A field whose choices cannot be read shows "The choices could not be read."; a kind of field the
screen does not know shows "The choices of this field cannot be shown here."

#### Target repository {#choice-repository}

A field of a task or capability that names a repository. Type the start of a name to narrow the list ("Target
repository: name starts with"); "No name starts with “*text*”." when nothing matches. Depending on the field, the list
also offers **Every repository** and **Every *format* repository** (for example every maven2 repository): these entries
stay in the list whatever you type, and the task then acts on every repository, or every repository of that format,
including those created later.

#### Selector {#choice-selector}

A field of a task or capability that names a content selector. It lists every content selector; **None** leaves it
empty.

## Messages {#notifications}

After an action, a message at the top of the page says how it went: information, success, warning or error. Success and
information messages close by themselves after a few seconds; any message can be closed with its close button. When the
server returns several reasons, they are shown one per line.

If Hangar could not reach its server at all, the message reads "The action failed: Hangar could not reach its server."
An unexpected failure reads "Something went wrong" with the details the server gave.

## Leave this page? {#unsaved-changes}

If you leave a page — through the menu, a link, or the browser's Back and Forward buttons — while a form has edits that
are not saved, Hangar asks **Leave this page?**: "Your edits are not saved yet. Leaving will lose them."

- **Stay** keeps the page and what you typed.
- **Leave** changes page; your edits are lost.

## Confirm your password {#confirm-password}

Some actions act in your name with your full rights: showing or resetting your user token, changing a password. Before
them, Hangar opens **Confirm your password**: "This action needs your password again."

- **Username** is your own user ID, filled in and read-only.
- **Password** is your current password.

**Confirm** (or Enter) checks the password; the action then goes on. **Cancel** abandons the action. The confirmation is
valid for one action only, and for a short time (20 seconds by default): if you wait too long, Hangar asks again
("Your confirmation has expired, please confirm again").

Errors you may see: "Password not accepted." (wrong password; your session stays open), "Password must not be empty.",
and, while Hangar is in read-only mode, "The server is in read-only mode; changes are refused for now."

## Still there? (end of session after inactivity) {#inactivity}

When you are signed in and have not used Hangar for a while — no click, key or scroll in any of its tabs — the window
**Still there?** opens 30 seconds before your session ends: "Your session will end soon", with a countdown "Signing you
out in *n* s".

- **Stay signed in** keeps the session open.
- If you do nothing, Hangar signs you out: "You were signed out after a period of inactivity." Choose **Sign in again**
  to go back to the sign-in page, or **Done** to stay on the page as a visitor.

Activity in another tab of Hangar counts: if you work in one tab, the others do not sign you out. The delay is the
**Inactivity before sign-out** of the [interface settings](../system/interface-settings.md#ui-settings-inactivity)
(30 minutes by default; 0 turns it off).

## Connection to the server lost {#connection-lost}

The screens ask the server for news every few seconds. If the server does not answer three times in a row, a warning
"Connection to the server lost" appears each time; at the fourth failure, the window **Connection to the server lost**
says "Hangar cannot reach its server right now." and Hangar stops asking. **Try again** asks once more. When the server
answers again, "Connection restored" confirms it.

## Hangar was updated {#hangar-updated}

When a new version of Hangar has been deployed while your page was open, the window **Hangar was updated** says "The page
will reload to use the new version." and **Reload now** reloads it. The restart of a single instance of a cluster
does not cause this: your page keeps working on the other instances.

## How to use (snippets) {#how-to-use}

The **How to use** panel of a component shows how to declare it in each build tool of its format. Pick a tool in **Tool**; Hangar remembers your choice for that format in this
browser. **Copy this snippet** copies the text ("Snippet copied"); paste it into the settings of your tool.

## Copy {#copy}

Some values (addresses, identifiers) open a small window titled "Press Ctrl+C to copy, then Enter" (⌘+C on a Mac),
with the text already selected. Copy it with the keyboard, then press Enter or **Done** to close the window.

## Certificate {#certificate-window}

The **Certificate** window shows the certificate of a server Hangar connects to — a proxied repository, a directory,
the email server, an outbound proxy. It opens from **Show certificate** next to an `https://` or `ldaps://` address.

- **Issued to**, **Issued by**, **Valid from**, **Valid until** and **Fingerprint** describe the certificate. Compare the
  fingerprint with the one your server administrator gives you.
- Hangar fetched this certificate over a connection it does not trust yet, and says so: check every detail before
  trusting it.
- **Trust this certificate** adds it to the [SSL certificates](../security/certificates.md) Hangar trusts
  ("Certificate *name* trusted"). If Hangar already trusts it, the window says so and offers **Stop trusting this
  certificate** instead.
- Without the right to change trusted certificates, the buttons are inactive: "Your permissions do not allow this."

For an `ldaps://` address without a port, the certificate is read on port 636; for `https://`, on port 443.

## Trusted certificates option {#trusted-certificates-option}

Forms that connect to another server over TLS (proxy repositories, directories, email server, outbound proxy) have a
**Trusted certificates** option: "Trust certificates kept by Hangar". When it is on, the connection also accepts the
certificates listed in [SSL certificates](../security/certificates.md), as well as those of the usual public
authorities — the way to reach a server whose certificate is signed by an internal authority.

The option is active only for an `https://` or `ldaps://` address; otherwise it explains "Only an https or ldaps
address has a certificate to trust." **Show certificate** opens the [Certificate window](#certificate-window).

## Read-only mode {#read-only}

An administrator can put the whole cluster in read-only mode, for example during a backup. Reading and downloading
work; every change is refused with "The server is in read-only mode; changes are refused for now." until the mode is
lifted.
