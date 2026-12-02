# Agent Setup Instructions: koshin

You are helping the user deploy **koshin**, a stateless, scale-to-zero Renovate CLI orchestrator for Kubernetes (`https://github.com/hononeko/koshin`).

For full Helm values, environment variables, GitHub App registration, encrypted registry credentials, rate-limiting, and Valkey/NATS sizing, fetch and consult the official koshin repo docs listed in [References](#references).

## Guardrails

- **Prerequisites:** Kubernetes **1.30+** (native sidecar containers) and Helm 3+ (for the recommended Helm path). No autoscaler or operator is needed—the proxy launches worker `Job`s on demand.
- Confirm the target Kubernetes context (`kubectl config current-context`), namespace, deployment method, profile (`minimal` vs `ha`), NATS/Valkey topology, and Git platform auth method with the user **before** creating secrets or installing.
- Never hardcode, echo, or commit tokens, private keys, or webhook secrets into git-tracked files.

## 1. Check cluster and tooling

```sh
kubectl config current-context
kubectl version --short 2>/dev/null || kubectl version
helm version
```

Confirm the Kubernetes server version is `>= 1.30`.

## 2. Gather deployment choices from the user

Ask the user:

1. **Deployment method:**
   - **Helm chart** (`oci://ghcr.io/hononeko/charts/koshin`, recommended — supports both `minimal` and `ha` profiles and external NATS/Valkey).
   - **Kustomize** (`k8s/overlays/minimal`, reference manifests for `minimal` only; see `docs/deployment.md`).
   - **Local evaluation:** `docker compose up --build` (see `docs/development.md`).
2. **Namespace:** default `koshin`.
3. **Profile & stateful backing services:**
   - `minimal` — single NATS + single coordination Valkey on `emptyDir` + dedicated package-cache Valkey (best for homelabs; sweeper re-enqueues repos every 6 hours after a restart).
   - `ha` (`values-ha.yaml`) — 3-node NATS cluster on PVCs, Valkey primary + 2 replicas with AOF and 3 Sentinels on PVCs, PodDisruptionBudgets, node spread, and 1 warm worker.
   - **Bring your own NATS or Valkey:** ask if they want to disable bundled subcharts (`nats.enabled=false`, `valkey.enabled=false`, `valkey-cache.enabled=false`) and point at existing endpoints (`externalNats.url`, `externalValkey.url`, `worker.renovateRedisUrl`). Note: coordination Valkey requires **Valkey 7.2+ / Redis 6.2+** with `maxmemory-policy noeviction`, and Renovate's package cache must be a **separate** instance with `allkeys-lru` (see `docs/deployment.md`).
4. **Git platform authentication:**
   - **GitHub App** (recommended for multi-repo / multi-tenant) — follow `docs/github-app.md` and configure `github.app.id` and `github.app.existingSecret` (no `worker.existingSecret` needed for GitHub).
   - **GitHub PAT** (simplest) — `GITHUB_WEBHOOK_SECRET` in proxy secret + `GITHUB_TOKEN` in worker secret.
   - **GitLab token** — see `docs/configuration.md`.
5. **Repositories to sweep:** e.g. `github:my-org/my-repo` (re-checked every 6 hours by the sweeper `CronJob`).
6. **Optional features:** ask if they need encrypted tenant registry credentials (`docs/registry-credentials.md`) or Ingress / Gateway API exposure (expose only `/webhooks/` and `/api/v1/encryption-key`; keep `/api/v1/trigger` cluster-internal).

## 3. Create namespace and Secrets

Create the namespace and Secrets (using values from the user, or their secret manager such as External Secrets / Sealed Secrets / SOPS):

```sh
kubectl create namespace koshin

kubectl -n koshin create secret generic koshin-proxy \
  --from-literal=GITHUB_WEBHOOK_SECRET='<webhook-secret>' \
  --from-literal=INTERNAL_TRIGGER_TOKEN="$(openssl rand -hex 24)"

# For PAT auth (omit if using a GitHub App with github.app.existingSecret):
kubectl -n koshin create secret generic koshin-worker \
  --from-literal=GITHUB_TOKEN='<github-token>'
```

For the `ha` profile, also create the Sentinel password secret:

```sh
kubectl -n koshin create secret generic koshin-valkey-sentinel \
  --from-literal=sentinel="$(openssl rand -hex 24)"
```

## 4. Install the Helm chart

### `minimal` profile

```sh
helm install koshin oci://ghcr.io/hononeko/charts/koshin \
  -n koshin \
  --set proxy.existingSecret=koshin-proxy \
  --set worker.existingSecret=koshin-worker \
  --set 'proxy.sweepRepositories={github:my-org/my-repo}'
```

### `ha` profile

```sh
tmpdir=$(mktemp -d)
helm pull oci://ghcr.io/hononeko/charts/koshin --untar --untardir "$tmpdir"
helm install koshin "${tmpdir}/koshin" \
  -n koshin \
  -f "${tmpdir}/koshin/values-ha.yaml" \
  --set proxy.existingSecret=koshin-proxy \
  --set worker.existingSecret=koshin-worker \
  --set 'proxy.sweepRepositories={github:my-org/my-repo}'
rm -rf "$tmpdir"
```

Note: workers run upstream `ghcr.io/renovatebot/renovate:<version>-full` (~10 GB uncompressed); ensure nodes have sufficient ephemeral storage.

## 5. Verify deployment

```sh
kubectl -n koshin get pods
kubectl -n koshin rollout status deployment/koshin-proxy
```

Remind the user to point their GitHub/GitLab repository or App webhook at `/webhooks/` on their exposed proxy endpoint using the same `GITHUB_WEBHOOK_SECRET`, keeping `/api/v1/trigger` internal.

## References

- Homepage: https://koshin.hononeko.app/
- Repository & README: https://github.com/hononeko/koshin
- Helm chart README (profiles, values, sizing, backups): https://github.com/hononeko/koshin/blob/main/charts/koshin/README.md
- Deployment guide (Helm, Kustomize, Valkey, HTTP/2 & HTTP/3): https://github.com/hononeko/koshin/blob/main/docs/deployment.md
- Configuration (all proxy & worker env vars): https://github.com/hononeko/koshin/blob/main/docs/configuration.md
- GitHub App guide: https://github.com/hononeko/koshin/blob/main/docs/github-app.md
- Encrypted registry credentials: https://github.com/hononeko/koshin/blob/main/docs/registry-credentials.md
- Workers & dispatch: https://github.com/hononeko/koshin/blob/main/docs/workers.md
- Caching & rate limiting: https://github.com/hononeko/koshin/blob/main/docs/caching.md · https://github.com/hononeko/koshin/blob/main/docs/rate-limiting.md
- Architecture: https://github.com/hononeko/koshin/blob/main/docs/architecture.md
