# Agent Setup Instructions: sshx

You are helping the user install and set up **sshx**, a terminal UI and OpenSSH configuration wizard (`https://github.com/hononeko/sshx`).

## Guardrails

- Confirm with the user before using `sudo`, modifying shell profiles (`~/.zshrc`, `~/.bashrc`, `~/.config/fish/config.fish`), or adding/editing hosts in `~/.ssh/config`.
- Never read, print, or transmit private SSH keys.

## 1. Check the environment

Detect the user's OS, CPU architecture, and whether `go` or `gh` is available:

```sh
uname -s && uname -m
command -v sshx go gh || true
```

If `sshx` is already installed, check for updates with `sshx update --check` and ask the user if they want to run `sshx update`.

## 2. Install sshx

Choose the best method for the user's machine (ask if they prefer a specific method):

### Option A: Prebuilt release binary (macOS / Linux)

Map OS (`darwin` or `linux`) and architecture (`arm64` or `amd64`), then download from the latest GitHub release:

```sh
os=$(uname -s | tr '[:upper:]' '[:lower:]')
arch=$(uname -m)
case "$arch" in x86_64) arch=amd64 ;; aarch64) arch=arm64 ;; esac
archive="sshx_${os}_${arch}.tar.gz"

tmpdir=$(mktemp -d)
curl -fsSL "https://github.com/hononeko/sshx/releases/latest/download/${archive}" -o "${tmpdir}/${archive}"
```

If `gh` is installed, verify GitHub build provenance before extracting:

```sh
gh attestation verify "${tmpdir}/${archive}" --repo hononeko/sshx
```

Extract and install into `~/.local/bin` (or `/usr/local/bin` with `sudo` if the user prefers):

```sh
tar -xzf "${tmpdir}/${archive}" --strip-components=1 -C "${tmpdir}"
mkdir -p ~/.local/bin
install -m 0755 "${tmpdir}/sshx" ~/.local/bin/sshx
rm -rf "${tmpdir}"
```

Make sure `~/.local/bin` is on the user's `PATH`.

### Option B: Via Go (`go install`)

Requires Go installed and `$(go env GOPATH)/bin` on `PATH`:

```sh
go install github.com/hononeko/sshx@latest
```

### Option C: Windows

Download `sshx_windows_amd64.zip` from `https://github.com/hononeko/sshx/releases/latest`, extract `sshx.exe`, and place it in a directory on `%PATH%`.

## 3. Verify the installation

```sh
sshx ls
```

`sshx` reads the existing `~/.ssh/config` (including `Include` directives and `~/.ssh/config.d/*`) without modifying it.

## 4. Optional next steps (ask the user)

1. **Shell tab completion:** Offer to add completion for their shell (`bash`, `zsh`, or `fish`):
   - zsh: `source <(sshx completion zsh)`
   - bash: `source <(sshx completion bash)`
   - fish: `sshx completion fish | source`
2. **Add a host:** Suggest running `sshx add user@host:port alias` (interactive wizard) or `sshx` to launch the TUI host browser.

## References

- Homepage: https://sshx.hononeko.app/
- Repository & README: https://github.com/hononeko/sshx
- Releases: https://github.com/hononeko/sshx/releases/latest
