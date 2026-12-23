---
title: npm
summary: Install, publish, tag, deprecate and unpublish npm packages with Hangar, and proxy the public npm registry.
screens: []
order: 50
---

# npm

A common set-up: `npm-internal` (hosted) for your packages, `npm-registry` (proxy of `https://registry.npmjs.org`) and
`npm-all` (group of both), the one address your projects use.

## Install through the group {#install}

```sh
npm config set registry https://hangar.example.org/repository/npm-all/
npm install left-pad
```

Or, for one project, in its `.npmrc`:

```ini
registry=https://hangar.example.org/repository/npm-all/
```

For a scope only (your packages under `@example`):

```ini
@example:registry=https://hangar.example.org/repository/npm-all/
```

A group merges the package documents of its members: each version comes from the first member that has it, and the
download addresses (`tarball`) always point to Hangar. A proxy rewrites them the same way, so that installs never go
around Hangar.

## Sign in {#login}

When guest access is off, or to publish:

```sh
npm login --registry=https://hangar.example.org/repository/npm-internal/
npm whoami --registry=https://hangar.example.org/repository/npm-internal/
npm logout --registry=https://hangar.example.org/repository/npm-internal/
```

`npm login` sends your Hangar user name and password (or a user token) and receives an npm token, stored by npm in your
`~/.npmrc`; the "npm token" sign-in method must be active (Access › Realms, see [Realms](../security/realms.md)).
`npm logout` revokes the token. Basic authentication also works, for example in a pipeline:

```ini
//hangar.example.org/repository/npm-all/:_auth=<base64 of user:password>
```

## Publish {#publish}

Publish to the hosted repository, never to the group:

```sh
npm publish --registry=https://hangar.example.org/repository/npm-internal/
npm publish --tag beta --registry=https://hangar.example.org/repository/npm-internal/
```

or set `publishConfig.registry` in `package.json`. Publishing needs the "edit" action on the repository. A version can
be published only once, even if it was unpublished since: "cannot publish over the previously published version
*version*" (HTTP 403). Publishing to a group is refused (HTTP 405).

## Search {#search}

```sh
npm search --registry=https://hangar.example.org/repository/npm-all/ left
```

Hangar searches the name, the description and the keywords of the packages the repository holds (for a proxy, the
packages already fetched; for a group, those of its members). 20 results by default, 250 at most (`--searchlimit`).

## Tags, deprecations and unpublishing {#manage}

| Command | Needs | Effect |
|---|---|---|
| `npm dist-tag ls <package>` | read | Lists the tags of a package (`latest`, `beta`…). |
| `npm dist-tag add <package>@<version> <tag>` | edit | Creates or moves a tag. A tag that looks like a version (`1.0.0`, `^1`) is refused. |
| `npm dist-tag rm <package> <tag>` | delete | Removes a tag. `latest` cannot be removed ("The latest tag cannot be removed"). |
| `npm deprecate <package>@<versions> "<message>"` | edit | Marks versions as deprecated; an empty message removes the mark. |
| `npm unpublish <package>@<version>` | delete | Removes one version. |
| `npm unpublish <package> --force` | delete | Removes the whole package. |

Listing tags works everywhere; changing tags, deprecating and unpublishing work on hosted repositories only (HTTP 405 on a proxy or a group).

Add `--registry=https://hangar.example.org/repository/npm-internal/` to each. If the package changed between the moment
npm read it and the moment it writes it back, Hangar answers "The package changed since it was read: read it again"
(HTTP 409): run the command again.

## Proxy the npm registry {#proxy}

Create an **npm (proxy)** repository with the **Remote address** `https://registry.npmjs.org`. Package documents follow
"Keep metadata for (minutes)", archives never change. For a private registry that wants a token, use **Sign-in to the
remote** › **Bearer token**.

## npm audit {#audit}

Hangar has no database of vulnerabilities: `npm audit` gets HTTP 501 "npm audit is not available in Hangar", on every
npm repository, and the request is not passed on to the public registry.
