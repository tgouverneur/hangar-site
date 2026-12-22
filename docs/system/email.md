---
title: Email server
summary: Set up the mail server Hangar sends its emails through, and check it with a test email.
screens: [email-server]
order: 30
---

# Email server

Hangar sends emails when a scheduled task ends, and test emails on request. It sends them through a mail server
(SMTP) that you set up here, once for the whole cluster.

The [setup wizard](../install/setup-wizard.md#email) can already set this up; if you chose "Set up email later" there,
sending is off until you turn it on here.

## Email server screen {#email-server}

Operations > Server settings > **Email server**.

![The Email server screen with its settings and the test email.](../images/system/email/email-server.png)

### Fields {#email-server-fields}

| Field | Meaning |
|---|---|
| Send email | On: Hangar sends emails. Off: it sends none, and keeps the settings. |
| Host | Name or address of the mail server, for example `smtp.example.org`. Required. |
| Port | Port of the mail server, from 1 to 65535. Usually 25, 587 (STARTTLS) or 465 (TLS from the start). Required. |
| Trust the certificates known to Hangar | See below. |
| User name, Password | The account Hangar signs in with, when the mail server asks for one. Leave both empty otherwise. |
| Sender address | The "From" address of every email, for example `hangar@example.org`. Required, must be a valid address. |
| Subject prefix | Text put before the subject of every email, for example `[Hangar]`, so that people can sort them. |
| Security | How the connection is protected; see below. |

### Password {#email-server-password}

The password is never shown again once saved: "A password is saved. Leave the field empty to keep it." Type a new one
only to replace it. If you change the host or the port, type the password again: it is not sent to another server
without you saying so.

### Trust the certificates known to Hangar {#email-server-truststore}

Accept the mail server's certificate when it is in the trusted certificates of Hangar (Access > SSL certificates). Turn
this on when the mail server uses a certificate of your own authority, or a self-signed one, that you have added there.
Off, that list is not used for the mail server.

### Security {#email-server-security}

| Option | When to use it |
|---|---|
| Upgrade to TLS when the server offers it (STARTTLS) | The usual choice on port 587: the connection starts in clear text and switches to TLS. |
| Refuse to send without STARTTLS | With the option above: Hangar refuses to send if the server does not offer TLS, instead of sending in clear text. |
| Connect with TLS from the start | For port 465: the connection is encrypted from the first byte. |
| Check the server's host name against its certificate | Refuse a certificate made out to another name. Keep it on unless you know why. |

### Send a test email {#email-server-test}

Type a **Recipient** and select **Send test**. The test uses the values shown on the screen, saved or not, so you can
try before you save; it is sent even when "Send email" is off. The subject is "Hangar mail settings test".

- "Test email sent." The mail server accepted the message. Check that it arrived (and is not in a spam folder).
- "The test email could not be sent: {reason}" The reason comes from the mail server or from the connection: a wrong
  host or port, a certificate that is not trusted, a refused password…

### Actions {#email-server-actions}

**Save** applies the settings on every instance ("Email settings saved"); **Cancel** puts back the saved values. Both are
available only once you have changed something.

### Who can use it {#email-server-privileges}

`settings:read` to look; `settings:update` to change and to send a test. Without the second, the screen says "You can
view these settings but not change them. Ask an administrator for access." and shows the settings as sentences
("STARTTLS: used when offered", "Host name check: on"…).

## What Hangar sends {#what-is-sent}

When "Send email" is off, nothing is sent and the instance writes "Email sending is off: message not sent." to its log.

- The email of a scheduled task that has an address in "Email for notifications": always when it fails, and when it
  succeeds if "Notify on" is "Success and failure". See [Scheduled tasks](tasks.md#notifications).

A failed sending is written to the log of the instance (Operations > Logs > Log files, `hangar.log`); it is not tried
again.

## Through the API {#api}

| Operation | Use |
|---|---|
| `GET /api/v1/email` | Read the settings; the password is never returned (`settings:read`). |
| `PUT /api/v1/email` | Replace the settings (`settings:update`). |
| `POST /api/v1/email/test` | Send a test email to `recipient`, with the `settings` given, or the saved ones without them (`settings:update`). The answer is always 200, with `success` and, on failure, `reason`. |
| `DELETE /api/v1/email` | Erase the settings: sending off, every field empty, the stored password deleted (`settings:update`). |

See [Using the API](../reference/api.md).
