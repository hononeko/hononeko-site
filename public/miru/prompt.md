# Agent Setup Instructions: miru

You are helping the user deploy **miru**, a fast, security-hardened media server telemetry, live stream monitor, playback history tracker, and library analytics service for Plex, Jellyfin, and Silo — with opt-in music (**Navidrome**, **OpenSubsonic**) and Live TV (**Plex/Jellyfin Live TV**, **Dispatcharr**) support (`https://github.com/hononeko/miru`).

When configuring options beyond the basics below (OIDC, PostgreSQL leader election, Ingress/HTTPRoute, NetworkPolicy, Prometheus metrics, SQLite/S3 backups, native Seerr integration, Tautulli API, webhooks, or stream guardrails), fetch and consult the official Miru repo docs listed in [References](#references).

## Guardrails

- Always generate strong 32+ character secrets for `AUTH_SESSION_SECRET` (unless `AUTH_MODE=none`) and `MIRU_ENCRYPTION_KEY` (e.g., `openssl rand -base64 48`).
- **Keep `MIRU_ENCRYPTION_KEY` stable across restarts and upgrades**—rotating it without migration makes previously saved media server credentials, Seerr API keys, S3 backup credentials, and webhook secrets unreadable.
- Never use removed 1.x `PLEX_*`/`JELLYFIN_*` env vars or Helm `plex.*`/`jellyfin.*` values—Miru 2.0 rejects them on startup/render. Connect servers via **Admin → Servers**, `POST /api/v1/admin/servers/connect`, or declarative `MEDIA_SERVER_<KEY>_*` / `mediaServers.servers[]`.
- Never commit `.env` files, session secrets, encryption keys, or media server tokens to git.
- Confirm the user's choices below and target directory or Kubernetes context before creating files or applying changes.

## 1. Gather deployment choices from the user

Check available tooling (`command -v docker kubectl helm openssl || true`) and ask the user:

1. **Deployment target:** **Docker Compose** (single-host / homelab), **Unraid** (Community Apps template `hononeko/unraid-templates`), or **Kubernetes (Helm chart)**.
2. **Database:**
   - **SQLite** (default, zero extra services):
     - On Docker Compose: ask where to store the database—default Docker named volume (`miru-data:/data`, inherits UID/GID `10001` automatically) or a host bind-mount directory (if bind-mounting, `chown 10001:10001 <dir>` first).
     - On Unraid: pre-create and own the host path (`mkdir -p /mnt/user/appdata/miru && chown 99:100 /mnt/user/appdata/miru`) for `--user 99:100`, and enable **Exclusive Access** on `appdata` (Unraid 6.12+) or use a direct cache pool path (`/mnt/cache/appdata/miru`) to bypass `shfs` FUSE for SQLite WAL + 256 MiB mmap. Download `0600` SQLite backups from **Admin → Backups**.
     - On Kubernetes: uses a PVC at `/data` by default (keep `strategy.type: Recreate` or `StatefulSet`).
   - **PostgreSQL** (`DB_ENGINE=postgres`):
     - Ask whether they want to **reuse an existing PostgreSQL server** (get host/port/db/user and secret strategy) or **deploy a PostgreSQL container alongside Miru** (documented in `docs/docker-compose.yml` using `postgres:17-alpine`). With PostgreSQL, the `/data` volume/PVC is omitted by default (optionally mount a persistent volume at `/data` or `ARTWORK_CACHE_DISK_DIR` if you want L2 on-disk artwork caching).
     - On Kubernetes with PostgreSQL, ask if they want zero-downtime `RollingUpdate` with `leaderElection.enabled: true`.
3. **Authentication (`AUTH_MODE`):**
   - `local` (default) — username/password via first-run Admin setup (or `MIRU_ADMIN_USERNAME` + `MIRU_ADMIN_PASSWORD`, 12+ chars with upper, lower, and digit).
   - `oidc` (or `local` + `OIDC_ENABLED=true` for both) — requires `OIDC_ISSUER_URL`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, and `OIDC_REDIRECT_URI` (`<public-url>/api/v1/auth/oidc/callback`); optional `OIDC_ADMIN_GROUPS` / `OIDC_USER_GROUPS`.
   - `none` — no login (trusted networks / local dev only; `AUTH_SESSION_SECRET` not required).
4. **Reverse proxy / exposure (optional):** If Miru will sit behind a trusted reverse proxy, Ingress, or Gateway API `HTTPRoute`, set `MIRU_TRUST_PROXY_HEADERS=true` (`server.trustProxyHeaders: true`) and ensure SSE at `/api/v1/streams/events` does not buffer or time out early.
5. **Optional features (Music, Live TV, Tautulli API & Seerr):**
   - Ask whether the user wants music tracking (Plex/Plexamp, Jellyfin, Silo, **Navidrome**, **OpenSubsonic**) — enable `ENABLE_MUSIC=true`.
   - Ask whether the user wants Live TV tracking (Plex/Jellyfin Live TV, **Dispatcharr**) — enable `ENABLE_LIVE_TV=true`.
   - Ask whether the user uses **Kometa**, **Seerr**, **Maintainerr**, **Homepage**, **Homarr**, or **Home Assistant**; if so, enable `ENABLE_TAUTULLI_COMPAT_API=true` (exposes the per-Plex-server compatible subset at `/tautulli/<slug>/api/v2`; see `docs/tautulli-api.md`).
   - Ask whether they want Miru's native **Seerr** (Overseerr / Jellyseerr / Seerr) integration for Zombie Requests hygiene, Request-to-Play Funnel analytics, media details deep-links/provenance, and `/profile` "Your Requests"; if so, enable `ENABLE_SEERR_INTEGRATION=true` and connect the API key in **Admin → Integrations → Seerr**.
6. **Anonymous version telemetry (optional opt-out):** Miru sends a daily anonymous version ping (installation UUID + version only). Set `TELEMETRY_ENABLED=false` or `DO_NOT_TRACK=1` (Helm: `telemetry.enabled: false`) if the user prefers to disable it at boot.

## 2. Deploy Miru

### Option A: Docker Compose

Fetch the official template (`https://github.com/hononeko/miru/blob/main/docs/docker-compose.yml` for `:2` SemVer tracking, or `https://github.com/hononeko/miru/releases/latest/download/docker-compose.yml` for a version-pinned release) into the user's chosen directory:

```sh
mkdir -p miru && cd miru
curl -fsSLO https://github.com/hononeko/miru/releases/latest/download/docker-compose.yml
```

Create `.env` (permissions `0600`) with generated secrets (plus `POSTGRES_PASSWORD`, `OIDC_CLIENT_SECRET`, etc. as needed):

```sh
cat > .env <<EOF
AUTH_SESSION_SECRET=$(openssl rand -base64 48)
MIRU_ENCRYPTION_KEY=$(openssl rand -base64 48)
EOF
chmod 600 .env
```

Adapt `docker-compose.yml` to the user's answers before starting:
- **SQLite bind-mount:** replace `miru-data:/data` with `<host-dir>:/data` after running `chown 10001:10001 <host-dir>`.
- **PostgreSQL (bundled or external):** replace `DB_ENGINE`/`SQLITE_PATH` with `DB_ENGINE=postgres`, `DATABASE_URL=jdbc:postgresql://<host>:5432/<db>`, `DATABASE_USER`, and `DATABASE_PASSWORD`; drop `miru-data`. For a bundled `postgres:17-alpine` service with `depends_on: condition: service_healthy`, follow the commented PostgreSQL section at the bottom of `docs/docker-compose.yml`.
- **Auth / OIDC:** set `AUTH_MODE` (and `OIDC_*` vars if using OIDC; remove `AUTH_SESSION_SECRET` if `AUTH_MODE=none`).
- **Declarative media servers (optional):** to pre-configure one or more media servers instead of (or alongside) connecting them in the Admin UI, add keyed `MEDIA_SERVER_<KEY>_TYPE` (`plex`/`jellyfin`/`silo`, plus `navidrome`/`opensubsonic` with `ENABLE_MUSIC=true` and `dispatcharr` with `ENABLE_LIVE_TV=true`), `MEDIA_SERVER_<KEY>_URL`, and `MEDIA_SERVER_<KEY>_TOKEN` — or `MEDIA_SERVER_<KEY>_USERNAME` + `MEDIA_SERVER_<KEY>_PASSWORD` for password-auth providers (plus optional `_NAME`, `_SLUG`, `_EXTERNAL_URL`). Put tokens and passwords in `.env`.
- **Optional feature flags:** add `ENABLE_MUSIC: "true"` for music servers/tracking, `ENABLE_LIVE_TV: "true"` for Live TV/Dispatcharr, `ENABLE_TAUTULLI_COMPAT_API: "true"` for Tautulli v2 clients, and/or `ENABLE_SEERR_INTEGRATION: "true"` for native Seerr analytics and deep-links.
- **Telemetry opt-out (optional):** add `TELEMETRY_ENABLED: "false"` (or `DO_NOT_TRACK: "1"`) if disabling the daily anonymous version ping.
- **Host-network media server on Linux:** uncomment `extra_hosts: ["host.docker.internal:host-gateway"]` if connecting to a media server on the Docker host.

Start Miru:

```sh
docker compose up -d
```

### Option B: Kubernetes (Helm chart)

Requires Kubernetes 1.26+ and Helm 3.14+. Confirm `kubectl config current-context` first. Fetch `https://github.com/hononeko/miru/blob/main/charts/miru/README.md` for full values (external secrets, PostgreSQL + leader election, Ingress, Gateway API `HTTPRoute`, `NetworkPolicy`, Prometheus/Grafana).

Create the namespace with the `restricted` Pod Security Standard enforced (`--create-namespace` does not add the PSS label):

```sh
kubectl create namespace miru
kubectl label namespace miru pod-security.kubernetes.io/enforce=restricted
```

Install from GHCR (or use `existingSecret` for External Secrets / Sealed Secrets / SOPS, and pass a `values.yaml` for PostgreSQL, OIDC, declarative `mediaServers.servers[]`, or Ingress/HTTPRoute; when upgrading an existing 1.x release, migrate `plex.*`/`jellyfin.*` to `mediaServers.*` and omit `--reuse-values`):

```sh
helm install miru oci://ghcr.io/hononeko/charts/miru \
  --namespace miru \
  --set auth.sessionSecret="$(openssl rand -base64 48)" \
  --set security.encryptionKey="$(openssl rand -base64 48)"
```

## 3. Verify health

- **Docker Compose:**
  ```sh
  docker compose ps
  curl -fsS http://localhost:8080/healthz
  curl -fsS http://localhost:8080/readyz
  ```
- **Kubernetes:**
  ```sh
  kubectl -n miru rollout status deployment/miru
  kubectl -n miru port-forward svc/miru 8080:8080
  ```

## 4. First-run setup

Tell the user to open `http://localhost:8080` (or their configured Ingress/HTTPRoute URL), complete first-run admin setup (if `AUTH_MODE=local`), and connect one or more **Plex**, **Jellyfin**, or **Silo** servers (plus **Navidrome**/**OpenSubsonic** or **Dispatcharr** when enabled) from **Admin → Servers**. From **Admin → Import**, they can backfill past plays directly from connected media servers (or import existing Tautulli history via live HTTP API v2 or `tautulli.db` SQLite upload, or Tracearr Public API v2) with dry-run previews and cross-server deduplication. If `ENABLE_TAUTULLI_COMPAT_API=true`, copy each Plex server's `/tautulli/<slug>` base path from **Admin → Servers** into their Tautulli clients.

## References

- Homepage: https://hononeko.app/miru/
- Live Demo (read-only): https://demo.miru.hononeko.app
- Repository & README: https://github.com/hononeko/miru
- Docker Compose template (SQLite, PostgreSQL, OIDC): https://github.com/hononeko/miru/blob/main/docs/docker-compose.yml
- Unraid Community Apps template: https://github.com/hononeko/unraid-templates
- Helm chart README: https://github.com/hononeko/miru/blob/main/charts/miru/README.md
- Environment variables reference: https://github.com/hononeko/miru/blob/main/docs/environment-variables.md
- Security profile: https://github.com/hononeko/miru/blob/main/docs/security.md
- Database backups (SQLite hot backups & encrypted S3): https://github.com/hononeko/miru/blob/main/docs/backups.md
- Tautulli compatibility API: https://github.com/hononeko/miru/blob/main/docs/tautulli-api.md
- Upgrading from 1.x to 2.0: https://github.com/hononeko/miru/blob/main/docs/upgrading/2.0.md
- Webhooks: https://github.com/hononeko/miru/blob/main/docs/webhooks.md
