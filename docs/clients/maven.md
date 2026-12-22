---
title: Maven
summary: Use Hangar with Maven and Gradle — read through a group, deploy releases and snapshots to hosted repositories, proxy Maven Central, and keep repositories tidy with the Maven tasks.
screens: []
order: 10
---

# Maven

A typical set-up, the one the setup assistant can create for you:

| Repository | Kind | For |
|---|---|---|
| `maven-releases` | hosted, versions kept: Releases, no replacement | your released versions (`mvn deploy` of `1.0`) |
| `maven-snapshots` | hosted, versions kept: Snapshots, replace allowed | your snapshots (`mvn deploy` of `1.1-SNAPSHOT`) |
| `maven-central` | proxy of `https://repo1.maven.org/maven2/` | everything from Maven Central |
| `maven-public` | group of the three | the one address your builds read from |

## Read through the group {#read}

Tell Maven to send every request to the group, in `~/.m2/settings.xml`:

```xml
<settings>
  <mirrors>
    <mirror>
      <id>hangar</id>
      <name>Hangar</name>
      <url>https://hangar.example.org/repository/maven-public/</url>
      <mirrorOf>*</mirrorOf>
    </mirror>
  </mirrors>
  <servers>
    <server>
      <id>hangar</id>
      <username>alice</username>
      <password>the password or the user token of alice</password>
    </server>
  </servers>
</settings>
```

The `<server>` is needed only if guest access is off. Then `mvn install` downloads from `maven-public`: Hangar answers
with the first member that has the file, and fetches from Maven Central what no one has yet. The merged
`maven-metadata.xml` of the group lists the versions of all its members.

With Gradle (`settings.gradle.kts`):

```kotlin
dependencyResolutionManagement {
    repositories {
        maven {
            url = uri("https://hangar.example.org/repository/maven-public/")
            credentials {
                username = providers.gradleProperty("hangarUser").get()
                password = providers.gradleProperty("hangarPassword").get()
            }
        }
    }
}
```

## Deploy {#deploy}

In the `pom.xml` of your project:

```xml
<distributionManagement>
  <repository>
    <id>hangar-releases</id>
    <url>https://hangar.example.org/repository/maven-releases/</url>
  </repository>
  <snapshotRepository>
    <id>hangar-snapshots</id>
    <url>https://hangar.example.org/repository/maven-snapshots/</url>
  </snapshotRepository>
</distributionManagement>
```

and a `<server>` with the ids `hangar-releases` and `hangar-snapshots` in `settings.xml`, with a user who may add to
these repositories. Then:

```sh
mvn deploy
```

Hangar stores each file with its MD5, SHA-1, SHA-256 and SHA-512 checksums, and updates `maven-metadata.xml` when you
deploy or delete. To deploy a file built elsewhere:

```sh
mvn deploy:deploy-file -Durl=https://hangar.example.org/repository/maven-releases/ -DrepositoryId=hangar-releases \
  -Dfile=lib-demo-1.0.jar -DgroupId=com.example -DartifactId=lib-demo -Dversion=1.0 -Dpackaging=jar
```

You can also upload from the screens (see [Upload](../using/upload.md#upload-maven)), except to a snapshot repository.

### What a Maven repository refuses {#refusals}

| Message | Why |
|---|---|
| "Version *version* is refused by the Release version policy of this repository" | A snapshot sent to a releases repository (or a release to a snapshots one). See [Versions kept](../repositories/repositories.md#admin-repository-version-policy). |
| "This path does not follow the Maven 2 layout" | The path is not `group/artifact/version/file` and the repository's path check is Strict. |
| "*repository path* already exists and cannot be overwritten" | The version is already deployed and the repository allows no replacement. Metadata and checksum files can always be replaced. |
| "*path* is not a valid maven-metadata.xml file", "maven-metadata.xml coordinates *g*:*a*:*v* do not match path *path*" | A metadata file that Hangar cannot read, or that describes another component than its path. |

## Proxy another Maven repository {#proxy}

Create a **maven2 (proxy)** repository with the **Remote address** of the other repository, then add it to your group.
For releases, keep components forever (`-1`); for snapshots, choose **Snapshots** and keep them 1440 minutes. If the
remote asks for credentials, fill **Sign-in to the remote**; **Send credentials on the first request** helps with
remotes that never ask but require them. See [the repository form](../repositories/repositories.md#admin-repository-proxy).

## Archetypes and index files {#archetypes}

- Every Maven repository serves `archetype-catalog.xml`: for a hosted repository Hangar builds it from the components of
  packaging `maven-archetype`; a group merges the catalogs of its members. `mvn archetype:generate` finds your
  archetypes through the group.
- The index files (`.index/`), used by some IDEs, are produced by the task **Maven: publish index files** and removed by
  **Maven: remove index files**. A group serves the merged index of its members.

## Maven tasks {#tasks}

Create them in Operations › Tasks (see [Tasks](../system/tasks.md)); each runs once for all instances.

| Task | Fields | What it does |
|---|---|---|
| **Maven: delete snapshots** | Target repository; Snapshots to keep (minimum); Keep snapshots for (days); Delete when released; Released snapshot minimum age (days) | Deletes old timestamped snapshots, keeping the latest ones; with **Delete when released**, deletes the snapshots of versions that have been released. |
| **Maven: delete unused snapshots** | Target repository; Not downloaded for (days) | Deletes snapshots nobody downloaded for that many days. |
| **Maven: rebuild repository metadata** | Target repository; Group ID; Artifact ID; Base version; Rebuild checksums; Rebuild everything below | Writes `maven-metadata.xml` again from the stored files, for the whole repository or the part you name. |
| **Maven: publish index files** / **Maven: remove index files** | Target repository | See [Archetypes and index files](#archetypes). |
