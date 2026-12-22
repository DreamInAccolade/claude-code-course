# Lecture 2.2: Install on Linux and macOS, updates and claude doctor

Linux, macOS and WSL use the same installer (WSL 2 recommended).

## Install

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

## If the installer prints a PATH note

Run the exact command it prints, then open a new terminal.

## Check the installation, update now

```bash
claude --version
claude doctor
claude update
```
