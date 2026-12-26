---
title: Install on Kubernetes
summary: Run Hangar on your Kubernetes cluster with the official Helm chart, connected to your own PostgreSQL database and S3 bucket.
screens: []
order: 10
---

The Hangar chart runs the servers and the screens, two replicas each, behind an Ingress. It brings no database, no object
storage and no Ingress controller: you provide them, and Hangar connects to them. HTTPS is handled by your Ingress and its
certificate, never by Hangar itself.

![The chart installs an Ingress, the screens and the servers, two replicas each, and a Secret with the encryption keys. The servers use your PostgreSQL database and your S3 bucket.](../animations/k8s-chart.svg)

## 1. Check what you need {#prerequisites}

- A Kubernetes cluster, version {{KUBE_VERSION}} or later, with `kubectl` and Helm 3 on your computer.
- An Ingress controller (ingress-nginx, for example) and a certificate for the host name of Hangar: a Secret of type
  `kubernetes.io/tls`, or cert-manager to create it.
- PostgreSQL 17 or later, with an empty database and a user that owns it. The chart creates neither.
- Somewhere to store the files of the components: an S3 bucket and its access keys (AWS S3, MinIO, or any S3 service), or a
  volume in `ReadWriteMany` mode that every server replica can mount.
- Access to the `hangar-backend` and `hangar-frontend` images of version {{VERSION}}. They are published at
  `ghcr.io/tgouverneur/hangar`, the default of `image.registry`; to use a mirror, set `image.registry` to the part of the
  image address before the image name (for `registry.example.org/hangar/hangar-backend:{{VERSION}}`, it is
  `registry.example.org/hangar`). The chart pulls each image by its tag and its sha256 digest
  (`hangar-backend:{{VERSION}}@sha256:…`): the nodes run exactly the images published with this version, and a mirror
  keeps the digests. The chart itself has another address, `oci://ghcr.io/tgouverneur/charts/hangar` for the
  public releases: the versions file gives both (`images` and `chart.reference` of each
  release). The versions file is the one your release came with; this site serves one under `/releases/versions.json`.
  If the registry uses a private certificate authority, the nodes' container runtime must trust it, and Helm needs
  `--ca-file <authority file>`. To check that the nodes can pull the images, pull one on a node with its runtime:
  `crictl pull registry.example.org/hangar/hangar-backend:{{VERSION}}` (on kind: `docker exec <node> crictl pull …`).
- A certificate without cert-manager: create the Secret yourself, from the certificate chain and its key:
  `kubectl -n hangar create secret tls hangar-tls --cert=fullchain.pem --key=privkey.pem`.
- Room for the servers: each replica asks for 1 CPU and 2 GiB of memory (3 GiB at most). There are two by default.

**Expected result:** `kubectl version` answers with a server version of {{KUBE_VERSION}} or later, and you know the host,
user and password of the database, and the bucket and keys (or the volume).

## 2. Create the namespace and the Secrets {#secrets}

Passwords and keys are never written in the values file: each one is read from a Kubernetes Secret. Type them when asked,
so that they stay out of your shell history.

```sh
kubectl create namespace hangar

read -rs -p 'Database password: ' DB_PASSWORD; echo
kubectl -n hangar create secret generic hangar-db --from-literal=password="$DB_PASSWORD"

read -rs -p 'S3 access key: ' S3_ACCESS; echo
read -rs -p 'S3 secret key: ' S3_SECRET; echo
kubectl -n hangar create secret generic hangar-s3 \
  --from-literal=accessKey="$S3_ACCESS" --from-literal=secretKey="$S3_SECRET"
unset DB_PASSWORD S3_ACCESS S3_SECRET
```

**Expected result:**

```text
namespace/hangar created
secret/hangar-db created
secret/hangar-s3 created
```

The keys that encrypt the secrets Hangar stores (passwords of remote repositories, for example) are created by the chart
the first time, in the Secret `hangar-keys`, and kept on every upgrade and when you uninstall. To bring your own, create a
Secret with a `keys.json` entry and set `secrets.keys.existingSecret`.

## 3. Write your values file {#values}

Save this as `values.yaml` and change the host names, the class of your Ingress and the name of your certificate issuer:

```yaml
database:
  host: postgres.example.org
  existingSecret: hangar-db
storage:
  type: s3
  s3:
    endpoint: https://s3.example.org
    region: us-east-1
    bucket: hangar
    existingSecret: hangar-s3
ingress:
  className: nginx
  host: hangar.example.org
  annotations:
    cert-manager.io/cluster-issuer: my-issuer
    nginx.ingress.kubernetes.io/proxy-body-size: "0"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "600"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "600"
    nginx.ingress.kubernetes.io/proxy-request-buffering: "off"
  tls:
    secretName: hangar-tls
```

The values you are most likely to change:

| Value | Default | What it does |
|---|---|---|
| `image.registry` | `ghcr.io/tgouverneur/hangar` | Where the images are, before the image name (a mirror: `registry.example.org/hangar`). |
| `image.backend.digest`, `image.frontend.digest` | the digests of version {{VERSION}} | sha256 digest of each image. Set to `""` to pull by tag only. A tag other than {{VERSION}} (`image.backend.tag`) is pulled by tag. |
| `docker.relay.image` | official nginx, pinned by digest | Image of the TLS relay of the docker ports (a mirror of nginx, for example). |
| `database.host` | (none) | Host of your PostgreSQL database. Required. |
| `database.port`, `database.name`, `database.user` | `5432`, `hangar`, `hangar` | Where to connect. |
| `database.existingSecret` | (none) | Secret with the password, key `password`. Required. |
| `storage.type` | `s3` | `s3`, or `file` for a shared volume. The setup assistant keeps this choice. |
| `storage.s3.endpoint` | (empty: AWS) | Address of your S3 service: `https://…`, or `http://…` inside the cluster (MinIO). Path-style requests. |
| `storage.s3.bucket`, `storage.s3.region` | `hangar`, `us-east-1` | Bucket and region. |
| `storage.s3.existingSecret` | (none) | Secret with `accessKey` and `secretKey`. Required with `s3`. |
| `storage.file.existingClaim` | (empty) | With `file`: an existing claim; or set `storage.file.storageClass` and `storage.file.size`. |
| `storage.file.accessMode` | `ReadWriteMany` | `ReadWriteOnce` is refused with more than one server replica. |
| `backend.replicas`, `frontend.replicas` | `2`, `2` | Number of servers and of screens. |
| `backend.autoscaling.enabled` | `false` | Adds a HorizontalPodAutoscaler (2 to 6 replicas, 70 % CPU). |
| `ingress.className`, `ingress.host` | (none) | Class of your Ingress, public host name. The host is required. |
| `ingress.tls.secretName` | (empty) | Certificate of the host. Empty: no HTTPS on the Ingress. |
| `ingress.httpsUpstream` | `false` | `true` when HTTPS ends before the Ingress, on a load balancer. |
| `docker.enabled` | `false` | Publishes the ports of the docker repositories ([see below](#docker)). |
| `secrets.keys.existingSecret` | (empty) | Your own Secret of encryption keys. |
| `versionsUrl` | (empty) | Address of the versions file read to tell you about a new version. |
| `proxy.http`, `proxy.https`, `proxy.noProxy` | (empty) | Outbound proxy of Hangar. |

<details>
<summary>The complete values file of the chart, with every comment</summary>

<!-- generated:chart-values -->
```yaml
# Hangar on Kubernetes. Every value is described below (types: values.schema.json). Hangar brings no database, no object
# storage and no ingress controller: you provide them. Secrets are never written here: each one is read from a
# Kubernetes Secret that you create.

image:
  # Where the images are, without the image name: the images are <registry>/hangar-backend:<version> and
  # <registry>/hangar-frontend:<version>. The default is where Hangar publishes its images; set your own registry
  # (a mirror, for example registry.example.org/hangar) if your cluster cannot reach ghcr.io.
  # This is not the address of the chart (oci://ghcr.io/tgouverneur/charts/hangar): both are given in the versions file.
  # A registry with a private certificate authority: the nodes' container runtime must trust it.
  registry: ghcr.io/tgouverneur/hangar
  # Each image is pulled as <registry>/<repository>:<tag>@<digest>. The published chart sets the sha256 digest of the
  # images published with it, so that the nodes run exactly those images; a mirror keeps the same digests. Set a digest
  # to "" to pull by tag only. Setting a tag other than the chart's version leaves the published digest out by itself.
  backend:
    repository: hangar-backend
    # Defaults to the chart's appVersion (the Hangar version).
    tag: ""
    # sha256:<64 hex digits>, or "" (pulled by tag).
    digest: ""
  frontend:
    repository: hangar-frontend
    tag: ""
    digest: ""
  pullPolicy: IfNotPresent
  # Names of existing image pull Secrets.
  pullSecrets: []

# PostgreSQL 17 or later, provided by you. The chart creates neither the database nor the user.
database:
  host: ""
  port: 5432
  name: hangar
  user: hangar
  # Secret holding the password under the key "password". Required. A password written here is refused.
  existingSecret: ""

# Where component files are stored. The setup assistant offers this choice as is.
storage:
  # s3 (default) or file
  type: s3
  s3:
    # Leave empty for AWS S3; for another S3 service, its address: https://s3.example.org, or http:// for a service
    # inside the cluster (MinIO for example; the keys then travel unencrypted). Requests use path-style addressing
    # (<endpoint>/<bucket>/<key>), which MinIO and most S3-compatible services accept.
    endpoint: ""
    region: us-east-1
    bucket: hangar
    # Secret holding the keys "accessKey" and "secretKey". Required with type s3.
    existingSecret: ""
  file:
    # A volume shared by every server replica. Use an existing claim, or let the chart create one.
    existingClaim: ""
    storageClass: ""
    size: 50Gi
    # ReadWriteOnce is refused as soon as there is more than one server replica.
    accessMode: ReadWriteMany

backend:
  # Two replicas or more: Hangar runs as a cluster.
  replicas: 2
  resources:
    requests:
      cpu: "1"
      memory: 2Gi
    limits:
      memory: 3Gi
  # Java memory: heap and direct memory together stay below the memory limit.
  java:
    minMemory: 512m
    maxMemory: 2g
    directMemory: 512m
  autoscaling:
    enabled: false
    minReplicas: 2
    maxReplicas: 6
    targetCPUUtilizationPercentage: 70
  podDisruptionBudget:
    minAvailable: 1
  # Extra environment variables of the server (HANGAR_* settings of its README), as a list of EnvVar.
  extraEnv: []
  nodeSelector: {}
  tolerations: []
  podAnnotations: {}

frontend:
  replicas: 2
  resources:
    requests:
      cpu: 50m
      memory: 64Mi
    limits:
      memory: 128Mi
  autoscaling:
    enabled: false
    minReplicas: 2
    maxReplicas: 6
    targetCPUUtilizationPercentage: 70
  podDisruptionBudget:
    minAvailable: 1
  nodeSelector: {}
  tolerations: []
  podAnnotations: {}

# HTTPS is handled in front of Hangar, by the Ingress and its certificate (cert-manager, or a TLS Secret you create),
# never by Hangar.
ingress:
  enabled: true
  className: ""
  # Public host name, required. Example: hangar.example.org
  host: ""
  # Free annotations. With ingress-nginx, allow large uploads and long downloads:
  #   nginx.ingress.kubernetes.io/proxy-body-size: "0"
  #   nginx.ingress.kubernetes.io/proxy-read-timeout: "600"
  #   nginx.ingress.kubernetes.io/proxy-send-timeout: "600"
  #   nginx.ingress.kubernetes.io/proxy-request-buffering: "off"
  # With cert-manager: cert-manager.io/cluster-issuer: <issuer>
  annotations: {}
  tls:
    # Secret of type kubernetes.io/tls holding the certificate of the host: created by cert-manager, or by you with
    #   kubectl -n <namespace> create secret tls hangar-tls --cert=<certificate chain file> --key=<private key file>
    # Empty: no TLS on the Ingress.
    secretName: ""
  # Set to true when HTTPS is terminated before the Ingress (a load balancer in front of it) and tls.secretName is empty:
  # the session cookie is then marked Secure.
  httpsUpstream: false

# Ports of the docker repositories. Each docker repository answers on its own
# port, which an Ingress cannot route: when enabled, a Service publishes the port range and a relay in the screens' pods
# forwards it to the servers, with TLS when a certificate is given.
docker:
  enabled: false
  # First and last port, 100 ports at most.
  portRange: "18000-18019"
  service:
    # LoadBalancer or NodePort. With NodePort, each node port is the port itself (18000, 18001…), so that the address
    # <host>:<port> shown by Hangar is the one docker clients reach: the node port range of the cluster
    # (--service-node-port-range of the Kubernetes API server, 30000-32767 by default) must hold docker.portRange.
    type: LoadBalancer
    annotations: {}
  tls:
    # Secret of type kubernetes.io/tls for the docker ports. Empty: the ports answer in plain HTTP and docker clients
    # need "insecure-registries".
    secretName: ""
  relay:
    # Official nginx image. The published chart pins it by digest (docker.io/library/nginx:<tag>@sha256:…), the image
    # the VM installer uses as its proxy. Another address (a mirror, for example) can be set here, with or without a
    # digest.
    image: nginx:1.28.0
    resources:
      requests:
        cpu: 20m
        memory: 32Mi
      limits:
        memory: 64Mi

secrets:
  keys:
    # Secret holding "keys.json", the keys that encrypt the secrets Hangar stores. Empty: the chart creates
    # "<release>-keys" once, with a random 256-bit key, and keeps it on upgrade and on uninstall. Keep a copy of it in a
    # safe place.
    existingSecret: ""

# Address of the public versions file read by Hangar to warn the administrator of a new version.
# Empty: Hangar's own default. Can be changed or turned off in the setup assistant.
versionsUrl: ""

# Outbound HTTP proxy used by Hangar for proxy repositories and the versions file. Empty: direct access.
proxy:
  http: ""
  https: ""
  # Hosts reached without the proxy, comma-separated. The chart adds its own Services.
  noProxy: ""

# Account of the pods. No permission on the Kubernetes API is needed.
serviceAccount:
  create: true
  name: ""

tests:
  # Image of the "helm test" pod: the screens' image, which has wget.
  image: ""
```
<!-- /generated:chart-values -->

</details>

## 4. Install the chart {#install}

```sh
helm install hangar oci://ghcr.io/tgouverneur/charts/hangar --version {{VERSION}} \
  --namespace hangar -f values.yaml
```

If you received the chart as a file, give its path instead: `helm install hangar ./hangar-{{VERSION}}.tgz --namespace hangar -f values.yaml`.

A value that the chart refuses stops the installation before anything is created, with a message that names the value to
set (see [Troubleshooting](troubleshooting.md#chart-refused)).

**Expected result:** Helm prints the notes of the chart: the address of Hangar, how to read the setup token, and how to check
its health. Then wait for the replicas:

```sh
kubectl -n hangar rollout status deployment/hangar-backend
kubectl -n hangar rollout status deployment/hangar-frontend
```

```text
deployment "hangar-backend" successfully rolled out
deployment "hangar-frontend" successfully rolled out
```

![The Ingress sends addresses that start with /api/ and /repository/, and the sign-in addresses /saml and /oidc/, to the servers, and everything else to the screens.](../animations/k8s-request.svg)

## 5. Read the setup token {#setup-token}

Until the setup is finished, Hangar only serves the setup assistant, which first asks for a single-use token. The servers
write it in their logs:

<!-- generated:token-command -->
```sh
kubectl logs -n hangar -l app.kubernetes.io/instance=hangar,app.kubernetes.io/component=backend --tail=-1 | grep -i "setup token"
```
<!-- /generated:token-command -->

**Expected result:** one line per server, `Hangar is not set up yet. Open https://hangar.example.org/ in a browser and
enter the setup token:` followed by the token: it is the same token on every line. Keep it to yourself: whoever has it can
set Hangar up.

Check that the Ingress answers (add `--cacert <authority file>` for a private certificate authority):

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://hangar.example.org/api/v1/setup
```

**Expected result:** `200`.

## 6. Finish the setup in your browser {#setup}

Open `https://hangar.example.org/` (your `ingress.host`). The setup assistant asks for the token, then for the public
address, the encryption key, the formats to turn on, the sign-in sources, the storage, the default repositories, the
administrator account, the password and session rules, and the email server. On Kubernetes it does not handle the
certificate: it checks that the address is in HTTPS and warns you when it is not.

**Expected result:** the assistant ends on the sign-in page. There is no default account and no default password, and the
token no longer works.

## 7. Check that Hangar is healthy {#check}

```sh
helm test hangar --namespace hangar --hide-notes
```

**Expected result:** `Phase: Succeeded`, at the end of the output (`--hide-notes` leaves out the installation notes). The test asks the screens for their home page and the servers for their health
check; it fails with the name of the check that did not answer.

## Docker repositories {#docker}

Each docker repository answers on its own port, which an Ingress cannot route. With `docker.enabled: true`, the chart adds
the Service `hangar-docker` (type `LoadBalancer`, or `NodePort` with `docker.service.type`) that publishes the ports of
`docker.portRange` (`18000-18019` by default, 100 ports at most). Hangar only gives docker repositories ports of that range.

With `NodePort`, each node port is the port itself (`nodePort: 18000` for port 18000, and so on), so that the address
`<host>:<port>` that Hangar shows for a docker repository is the one docker clients reach. The node port range of the
cluster must hold `docker.portRange`: it is `30000-32767` by default, set by `--service-node-port-range` of the Kubernetes
API server (on kind, in the `kubeadmConfigPatches` of the cluster). Otherwise Kubernetes refuses the Service. Clients reach
the ports on any node, or on a load balancer in front of the nodes that keeps the same port numbers.

Give these ports a certificate with `docker.tls.secretName` (a Secret of type `kubernetes.io/tls`). Without it, they answer
in plain HTTP, the notes of the chart warn you, and every docker client must list them in `insecure-registries`.

## Next steps {#next}

- [Upgrade Hangar](upgrade.md#kubernetes): back up the database first.
- [Uninstall Hangar](uninstall.md#kubernetes).
- [Troubleshooting](troubleshooting.md#kubernetes).
