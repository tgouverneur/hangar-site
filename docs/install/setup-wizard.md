---
title: Setup wizard
summary: The first screen of a new installation, step by step, from the setup token to a secured Hangar ready to use.
screens: [setup-wizard]
order: 30
---

# Setup wizard

A new installation of Hangar has no account and no default password. Until its setup is finished, Hangar shows only the
setup wizard, whatever address you open, and refuses everything else: the other screens, the API, the repositories.
The wizard asks for every important choice, then applies them all at once. When it ends, the installation is secured and
ready, and the wizard never comes back.

![The setup wizard: the setup token opens it, each step is checked by the server when you select Next, Review sums up the choices, and Finish applies them all at once before the sign-in screen.](../animations/setup-wizard.svg)

## Setup token {#token}

The first screen, "Set up Hangar", asks for the **Setup token**: "Enter the setup token shown by the installer or in the
server logs." Then select **Start**.

- **On a VM**, the installer prints the address of Hangar and the token when it ends.
- **On Kubernetes**, read it in the logs of a Hangar pod: each instance writes, at start-up, "Hangar is not set up yet.
  Open {address} in a browser and enter the setup token: {token}". The notes printed by `helm install` give the command.
- With the chart or the installer, you may also choose the token yourself (`HANGAR_SETUP_TOKEN`, 32 characters at
  least).

The token works for one setup only. Errors:

| Message | Meaning |
|---|---|
| This setup token is not valid. | Check that you copied all of it. Every wrong attempt is written to the log with the address it came from. |
| Someone else started the setup with the token. This session has ended. | Only one person can run the setup at a time: the last one who entered the token. |
| Your setup session has expired. Enter the token again. | After 60 minutes without activity. Your choices are kept. |
| Hangar is already set up. | The setup was finished, from another browser or another instance. Sign in. |

## Moving through the steps {#steps}

Each step shows "Step {n} of {total}", its title, and on the side the list of steps, the validated ones ticked. **Next**
sends the step to the server, which checks it: a problem is shown under the field and you stay on the step. **Back**
keeps what you typed.

"Your choices are kept if you close this page. Nothing changes until you select Finish." The choices are kept in the
database: reopen the page, from any browser, and you start again at the first step not yet validated. Passwords and keys
you typed are kept encrypted and never shown again ("Saved. Leave empty to keep it.").

Changing an earlier step can make a later one to be checked again ("(check again)"): formats and storage affect the
default repositories, the password policy affects the administrator account, the public address affects the
certificate. "An earlier change affects this step. Check it and select Next."

Some steps appear only when they apply: the certificate on a VM, the default repositories when Maven is on.

## 1. Public address {#public-address}

"The address people and tools use to reach Hangar. Links in emails and in the answers of Hangar start with it."
**Public address** is filled in from the address of the page ("Found from this page. Without ? or #."). Change it if
your users reach Hangar under another name.

- On a VM or Kubernetes, it must start with `https://`: "Use an https:// address: Hangar is reached over HTTPS."
- On Kubernetes, "HTTPS is handled in front of Hangar (ingress, cert-manager), not by Hangar." If the page itself was not
  opened over HTTPS, a warning says so: check your ingress.
- Elsewhere, `http://` is accepted with a warning: "Without HTTPS, passwords travel in clear text."

You can change it later: [Public address](../system/base-url.md).

## 2. HTTPS certificate {#https-certificate}

On a VM only. "The certificate this machine shows to browsers and tools. You can replace it later."

### Use a temporary self-signed certificate {#https-certificate-self-signed}

The default. Hangar makes a certificate for the host of the public address, valid for 30 days. "Browsers will warn about
this certificate. Replace it with your own certificate as soon as you can."

### Upload a certificate {#https-certificate-upload}

Your own certificate and its private key, in PEM format, pasted or chosen as files (65,536 characters at most each):

- **Certificate and chain (PEM)**: your certificate first, then the intermediate certificates.
- **Private key (PEM, not encrypted)**: "RSA of 2048 bits or more, or EC P-256 or P-384."

| Message | Meaning |
|---|---|
| This is not a PEM certificate. | The text does not start with `-----BEGIN CERTIFICATE-----`, or is damaged. |
| Use an unencrypted RSA key of 2048 bits or more, or an EC P-256 or P-384 key. | The key is encrypted with a passphrase, too short, or of another type. |
| The private key does not match the certificate. | They are not from the same pair. |
| The certificate is not valid yet. / The certificate has expired. | Check its dates. |
| The certificate does not cover {host}. | The host of the public address is not among the names of the certificate. A wildcard covers one level only. |

## 3. Encryption key {#encryption-key}

"Hangar encrypts stored passwords and secrets with this key. Keep a copy in a safe place: without it, a restored backup
cannot read its secrets."

- If Hangar made the key, or if the VM installer or the Helm chart made the key file for you, the step shows its
  **Key ID** and its value, **Shown once**, with **Copy** and **Download** (a `hangar-encryption-key.json` file). Tick
  **I have stored this key in a safe place** to go on. Once the step is validated, no screen, API or archive shows the
  key again.
- If you gave Hangar your own key file, the step says so: "The encryption key is provided by your deployment ({key ID}).
  Keep the copy you used to install Hangar."

## 4. Formats {#formats}

"A format that is off has no repositories, screens or endpoints. You can change this later." Tick the **Formats to turn
on**: Maven 2 (mvn, Gradle), APT (Debian, Ubuntu), Raw (any file, curl), Docker (docker, OCI images, Helm OCI charts),
npm, PyPI (pip, twine), Helm (chart repositories). All are on by default; keep at least one.

## 5. Storage {#storage}

"Where Hangar keeps the files of your repositories. This becomes the storage named default."

- **Shared folder**: "A folder of the data volume, shared by every Hangar instance." The default on a VM. On
  Kubernetes: "All Hangar replicas must share this folder (ReadWriteMany volume)."
- **S3**: "A bucket of an S3-compatible service." The default on Kubernetes, filled in from the chart values when they
  give one. Fields: S3 address, Region, Bucket, Prefix, Access key, Secret key, as described in
  [Blob stores](../storage/blob-stores.md#s3).

**Test connection** tries the S3 settings ("Connection succeeded."); **Next** tries them too and stays on the step if they
fail, with the reason.

## 6. Default repositories {#default-repositories}

Shown when Maven 2 is on. "Ready-to-use Maven repositories, so that mvn works as soon as the setup is done." **Create the
default Maven repositories**, ticked by default, creates `maven-releases`, `maven-snapshots`, `maven-central` (proxy of
Maven Central) and `maven-public` (group). "They are stored in the default storage."

## 7. Sign-in sources {#sign-in-sources}

"How people sign in. Local accounts are always on: the administrator account of a later step is a local account."

- **Local accounts**: always on.
- **LDAP directory**: "People sign in with their directory account. Next checks the connection first." The fields are
  those of the LDAP screen (Access > Sign-in > LDAP). If the connection fails, the step is refused with the reason; you
  can also untick it and set the directory up later.
- **Single sign-on (one at most)**: None, SAML or OpenID Connect, with the fields of their screens.

Once the setup is done, Hangar tries the local accounts first, then LDAP, then the single sign-on.

## 8. Passwords and sessions {#passwords-and-sessions}

"Rules for every new local password, the administrator password of the next step included."

- **Minimum length**: 12 by default, from 8 to 128.
- **Each password must contain**: An upper-case letter, A lower-case letter, A digit, Another character. None by default.
- **Sign out after inactivity (minutes)**: "Signed-in users are signed out after this many minutes without activity.
  0: never." 30 by default.

If your deployment sets the password policy, the step says "The password policy is set by your deployment." and the
fields cannot be changed.

## 9. Administrator account {#administrator-account}

"A personal account with every right. Once the setup is done, it is the only account that can sign in." **Username**,
**First name**, **Last name**, **Email**, **Password**, **Confirm password**, all required. The password follows the
policy of the previous step. Shared names are refused (`admin`, `administrator`, `root`, `anonymous`): "Choose a
personal username, not a shared one such as admin."

## 10. Guest access {#guest-access}

"Guests can search, browse and download from the repositories their role allows. Tools such as mvn or npm can then work
without credentials."

- **Require sign-in for everyone** (default): "Every visitor and every tool must sign in."
- **Let guests browse and download without signing in**: "Visitors and tools without credentials get the guest role."

## 11. Email {#email}

"Hangar sends emails for password resets and task alerts."

- **Set up email later** (default): "Sending stays off until you set it up." See [Email server](../system/email.md).
- **Send email through an SMTP server**: the fields of the [Email server](../system/email.md#email-server-fields)
  screen. **Send a test email to** an address and select **Send test email**. "The test saves nothing. A failed test does
  not stop you from going on."

## 12. Updates {#updates}

"Hangar reads a public file that lists its versions. Nothing about your installation is sent."

- **Check for new Hangar versions**, ticked by default: "An administrator sees a notice when a new version is out."
- **Version file address**: filled in with the default address of your version. "No default address yet. Left empty,
  Hangar checks nothing." appears when this version has none.

**Test** reads the file and says the latest version, or why it failed; it does not stop you from going on. See
[Updates](../system/updates.md).

## 13. Review {#review}

"Check your choices. Nothing is applied until you select Finish; then everything is applied at once." Each step is
summed up, secrets hidden, "Not set up" for what you left for later, with **Edit** to go back to it.

**Finish** checks every step again and tries again what reaches outside (the S3 bucket, the certificate), then applies
everything in one go: public address, certificate, formats, storage, default repositories, sign-in sources, password
policy, administrator account, guest access, email and update settings. The token is then deleted.

- "Step {title} needs your attention.": the wizard takes you to that step.
- "Setup could not be finished: {reason}. Nothing was changed.": fix the cause and select Finish again; the token still
  works and your choices are kept.

## Hangar is ready {#done}

"Your installation is set up and secured. Sign in with the administrator account you created." **Sign in** opens the
sign-in screen; you are not signed in automatically.

Then, as the administrator:

1. Open Operations > [Status](../support/status.md): every check should be Healthy.
2. If you used the temporary certificate, replace it with your own.
3. Create the accounts or roles of your team, and your repositories.

## Setting up without a browser {#api}

The wizard uses the API of Hangar, which a script can call too, with the same checks:

| Operation | Use |
|---|---|
| `GET /api/v1/setup` | `required: true` while the setup is not finished (no credentials needed). |
| `POST /api/v1/setup/session` | Send the token; opens a setup session (cookie `HANGAR_SETUP`, with an `XSRF-TOKEN` cookie to send back as the `X-XSRF-TOKEN` header). |
| `PUT /api/v1/setup/steps/{step}` | Check and keep one step: `public-address`, `https-certificate`, `encryption-key`, `formats`, `storage`, `default-repositories`, `sign-in-sources`, `passwords-and-sessions`, `administrator-account`, `guest-access`, `email`, `updates`. |
| `POST /api/v1/setup/steps/{step}/test` | Try the storage, the sign-in sources, the email or the version file without keeping anything. |
| `POST /api/v1/setup/finish` | Apply everything. |

While the setup is not finished, every other request gets `503` with "Hangar is not set up yet. Complete the setup
wizard first.", except the probes `GET /api/v1/status` and `GET /api/v1/status/writable`.
