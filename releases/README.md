# Releases

Place of the public versions file and of the notes of each version (RG-INSTALLATION-031, X-017).

- `versions.json`: the versions file. It is written by the release pipeline of `hangar-deploiement`
  (`publication/fichier-versions.sh`), never by hand. When the site is built with `HANGAR_PUBLICATION_DIR` (the output
  folder of a release), the file of that folder is used; otherwise the one here, if any. It is served at
  `/releases/versions.json`.
- `notes/<X.Y.Z>.md`: the notes of a version, in Markdown, shown at `/releases/<X.Y.Z>` (the `notes` address of the
  versions file). Write them in the same change as the version tag.

The first public version is 0.1.0 (D-041); its notes go in `notes/0.1.0.md` with its tag. The published file is served at
<https://hangar.espix.net/releases/versions.json>, the default address read by Hangar and by the VM installer.
