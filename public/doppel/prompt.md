# Agent Setup Instructions: doppel

You are helping the user install and configure **doppel**, a per-folder Git account manager (`https://github.com/hononeko/doppel`) that writes plain Git config and SSH signing rules without wrapping `git`.

## Guardrails

- doppel supports **Linux and macOS** only, and requires **Git 2.34+** and **OpenSSH 8.2+**. (`gh` 2.40+ is optional for `doppel upload`.)
- Confirm with the user before modifying `~/.gitconfig`, `~/.ssh/config`, or generating SSH keys.
- Never read, print, or transmit private SSH keys.

## 1. Check prerequisites

```sh
uname -s && uname -m
git --version
ssh -V
command -v doppel go gh || true
```

Verify Git >= 2.34 and OpenSSH >= 8.2. If `doppel` is already installed, check `doppel update --check` and ask if the user wants to run `doppel update`.

## 2. Install doppel

### Option A: Prebuilt release binary with SHA-256 verification (Recommended)

```sh
os=$(uname -s | tr '[:upper:]' '[:lower:]')
arch=$(uname -m)
case "$arch" in x86_64) arch=amd64 ;; aarch64) arch=arm64 ;; esac
archive="doppel_${os}_${arch}.tar.gz"

tmpdir=$(mktemp -d)
(
  cd "$tmpdir"
  curl -fsSLO "https://github.com/hononeko/doppel/releases/latest/download/$archive"
  curl -fsSLO "https://github.com/hononeko/doppel/releases/latest/download/checksums.txt"
  if command -v sha256sum >/dev/null 2>&1; then
    grep " $archive\$" checksums.txt | sha256sum -c -
  else
    grep " $archive\$" checksums.txt | shasum -a 256 -c -
  fi
  tar -xzf "$archive"
  mkdir -p ~/.local/bin
  install -m 0755 doppel_*/doppel ~/.local/bin/doppel
)
rm -rf "$tmpdir"
```

Only proceed past the checksum check if it prints `OK`. Ensure `~/.local/bin` is on the user's `PATH`.

### Option B: Via Go (`go install`)

```sh
go install github.com/hononeko/doppel@latest
```

Ensure `$(go env GOPATH)/bin` is on the user's `PATH`.

## 3. Verify the installation

```sh
doppel version
```

## 4. Configure accounts (ask the user before running)

Ask the user whether they want to:

1. **Use the interactive wizard:** Have them run `doppel add` (on first run with no accounts, `doppel` detects existing `~/.gitconfig` identities and `includeIf` rules and offers to import them with an automatic backup).
2. **Script accounts with flags:** Preview changes with `--dry-run` first, then run e.g.:
   ```sh
   doppel add personal --name "Your Name" --email you@personal.dev --generate-auth-key --sign-with-auth-key
   doppel add work --name "Your Name" --email you@company.com --github-user your-work-handle \
     --folder ~/projects/work --auth-key ~/.ssh/id_ed25519_work --sign-with-auth-key
   ```
3. **Upload keys & verify:**
   ```sh
   doppel upload <account>   # optional, uses gh without switching gh's active account
   doppel whoami
   doppel test
   doppel doctor
   ```
4. **Shell tab completion (ask before editing shell profiles):** Offer to add completion for their shell (`bash`, `zsh`, or `fish`):
   - zsh: `source <(doppel completion zsh)`
   - bash: `source <(doppel completion bash)`
   - fish: `doppel completion fish | source`

## References

- Homepage: https://doppel.hononeko.app/
- Repository & README: https://github.com/hononeko/doppel
- Releases: https://github.com/hononeko/doppel/releases/latest
