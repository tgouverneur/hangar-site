---
title: Helm
summary: Serve Helm charts from Hangar — upload them to a hosted chart repository, install them with helm, proxy a public chart repository, and merge several in a group.
screens: []
order: 70
---

# Helm

A **helm** repository is a classic chart repository: an `index.yaml` and the chart archives, as `helm repo add` expects.
To store charts as OCI artifacts instead (`helm push oci://…`), use a docker repository (see
[Helm charts in a docker repository](docker.md#helm-oci)).

## Upload a chart {#upload}

Helm has no command to upload to a chart repository; Hangar accepts the API that many tools use for it (ChartMuseum):

```sh
helm package ./mychart
curl -u alice --data-binary @mychart-0.1.0.tgz https://hangar.example.org/repository/helm-internal/api/charts
```

Answer: `{"saved":true}` (HTTP 201). With a provenance file:

```sh
curl -u alice -F chart=@mychart-0.1.0.tgz -F prov=@mychart-0.1.0.tgz.prov \
  https://hangar.example.org/repository/helm-internal/api/charts
```

The archive must contain a `Chart.yaml` with a name and a version. A version already there is refused when the upload
policy is **No replacement** ("mychart-0.1.0.tgz already exists", HTTP 409), replaced otherwise. Hangar updates
`index.yaml` at each upload and deletion.

To delete a version:

```sh
curl -u alice -X DELETE https://hangar.example.org/repository/helm-internal/api/charts/mychart/0.1.0
```

## Install {#install}

```sh
helm repo add hangar https://hangar.example.org/repository/helm-all/ --username alice --password-stdin
helm repo update
helm install demo hangar/mychart --version 0.1.0
```

Leave out `--username` and `--password-stdin` when guest access lets you read.

## Proxy a public chart repository {#proxy}

Create a **helm (proxy)** repository with the **Remote address** of the chart repository. Hangar fetches its
`index.yaml` (kept "Keep metadata for (minutes)") and the archives, and rewrites the addresses of the index so that helm
downloads through Hangar. Hangar reaches only the [permitted remote hosts](../system/remote-hosts.md#settings-http-remote-hosts):
when the chart repository is on another host, check "Add *host* to the permitted remote hosts" in the form. Archives
that the index places on yet another host are served only if that host is permitted.

## Group {#group}

A **helm (group)** repository serves one `index.yaml` merged from its members (for the same chart version, the first
member wins) and the archives of the first member that has them. Uploads go to a hosted member.
