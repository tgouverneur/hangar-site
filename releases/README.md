# Releases

Place of the public versions file and of the notes of each version (RG-INSTALLATION-031, X-017).

- `versions.json`: the versions file. It is written by the release pipeline of `hangar-deploiement`
  (`publication/fichier-versions.sh`), never by hand. When the site is built with `HANGAR_PUBLICATION_DIR` (the output
  folder of a release), the file of that folder is used; otherwise the one here, if any. It is served at
  `/releases/versions.json`.
- `notes/<X.Y.Z>.md`: the notes of a version, in Markdown, shown at `/releases/<X.Y.Z>` (the `notes` address of the
  versions file). Write them in the same change as the version tag.

Nothing is here yet: no version of Hangar is published (D-034).
