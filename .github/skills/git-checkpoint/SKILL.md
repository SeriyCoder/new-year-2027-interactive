---
name: git-checkpoint
description: 'Explain this project''s VS Code Git buttons, how to start a new idea, and how to save a checkpoint without updating the public site. Use when the user runs /git-checkpoint.'
user-invocable: true
disable-model-invocation: true
---

# VS Code Git Checkpoint

Read [STATUS.md](../../../doc/work/STATUS.md) and its active memo, if any.
Ask for the branch shown at the bottom left of VS Code if it is not known.
Use Source Control or a screenshot to distinguish changed files, outgoing
commits, and a branch without an upstream. Do not assume the label proves
anything about the working tree. Do not run Git commands or change branches
for the user. Answer in the user's language, with exact UI labels first.

## Where commits go

`origin` is `SeriyCoder/new-year-2027-interactive`. It is **public**, and the
same repository serves the GitHub Pages site from `main`. On 2026-12-26 the
host chose to keep development on its `dev` branch instead of the separate
development repository planned on 2026-12-18 (see RELEASE-01 in the
[backlog](../../../doc/backlog.md)). Anything pushed to `dev` — code, docs,
tests, media — is visible to everyone, even though the site does not change.
Before each answer that leads to a push, say this plainly. If the user wants
development private, recommend a separate private repository and stop;
do not move remotes or delete branches without explicit approval.

## Start a new idea

1. Click the branch name in the bottom-left status bar and select the local
   `dev` branch (not `origin/dev`). Verify the status bar says `dev`. If VS
   Code blocks the switch because of local changes, stop and preserve them;
   do not recommend a forced checkout or discarding changes. If `dev` is
   missing or unexpectedly has no upstream, diagnose before pushing.
2. Start a new chat in this workspace. Use a prompt like: "I'm on dev. My
   idea is [idea]. Read STATUS, then suggest a backlog item and the next
   step. Keep the public site unchanged; I handle Git in VS Code."
3. Follow the [project loop](../../../doc/work/README.md). For new behavior
   when `idle`, agree on a backlog item before `/1-memo <ID>`. If an item is
   already in progress, report it rather than starting another. A Git commit
   does not advance the loop; `/4-close` suggests a commit message after
   validation but does not commit. Use a short message naming the change.

## Save a checkpoint

- **Local only:** On `dev`, open **Source Control**. Review the diff, click
  `+` next to the files to include, enter a message, then click **Commit**
  (or the checkmark). If the list is empty, there is nothing new to commit.
  Text in the message box is not an edit. Do not create an empty commit.
- **Also on GitHub:** Verify the status bar shows `dev` and its upstream is
  `origin/dev`, then use **Source Control > ... > Push**. Check the outgoing
  commits and files first: the repository is public, so everyone can read
  them. Do not push secrets, personal data, or media not cleared for public
  redistribution. If the push is rejected, inspect the error; do not force-push.
  This is not a site release. Do not merge into `main` or change Pages
  settings without separate release approval.
- **Publish Branch:** Sets up a remote tracking branch by pushing a local
  branch without an upstream. It can appear with no changed files, since
  it sends commits, not uncommitted edits. With no remote, VS Code may
  offer to create a GitHub repository. Do not click it on the old local
  `main` to save a development checkpoint. Use the tracked `dev` instead.

## Why this repository has two branches

As of 2026-12-26, `origin/dev` tracks development and GitHub Pages serves
`origin/main`. The old local `main` has no upstream and has a different
history from GitHub `main`; do not treat it as the release branch. `dev`
was created as a snapshot on top of the remote `main`, not as a copy of
the old history. It preserved the remote `README.md`, `.nojekyll`, and
the published `media/r2/bg.mp3` because the old local audio exceeded
GitHub's 100 MiB file limit. Switching branches changes the working files;
it does not delete the old local branch or its audio version.

For each answer, state what the user should click next and whether it
affects only the computer, GitHub `dev`, or the public site.
