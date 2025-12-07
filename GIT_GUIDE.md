# Git Commands Reference Guide

A detailed guide explaining all Git commands used in this project, with explanations for learning purposes.

---

## 📋 Table of Contents

1. [What is Git?](#what-is-git)
2. [Initial Setup](#initial-setup)
3. [Commands Used in This Project](#commands-used-in-this-project)
4. [Common Git Workflows](#common-git-workflows)
5. [Useful Git Commands](#useful-git-commands)

---

## 🤔 What is Git?

**Git** is a distributed version control system that tracks changes in your code. It allows you to:
- Save snapshots of your project (commits)
- Collaborate with others
- Revert to previous versions
- Work on features in isolation (branches)

**GitHub** is a cloud platform that hosts Git repositories online.

---

## 🛠️ Initial Setup

### Configure Git (one-time setup)
```bash
# Set your name (appears in commits)
git config --global user.name "Your Name"

# Set your email (must match GitHub email for contributions to show)
git config --global user.email "your.email@example.com"

# View your config
git config --list
```

---

## 📝 Commands Used in This Project

### Step 1: Check if Git is Already Initialized

```bash
git status
```

**What it does**: Shows the current state of your repository
- Lists modified files
- Lists new (untracked) files
- Shows which files are staged for commit

**Output we got**: `fatal: not a git repository` - This means Git wasn't initialized yet.

---

### Step 2: Create .gitignore File

Before initializing Git, we created a `.gitignore` file to exclude sensitive/unnecessary files.

```bash
# The .gitignore file contains patterns of files to ignore
# Example contents:
node_modules/      # Don't track dependencies (reinstall with npm install)
.env               # Don't track secrets
uploads/           # Don't track user uploads
*.sqlite           # Don't track database files
```

**Why**: 
- Security: Keeps secrets and credentials out of GitHub
- Size: `node_modules/` can be 100s of MB
- Privacy: User data (uploads, database) shouldn't be public

---

### Step 3: Initialize Git Repository

```bash
git init
```

**What it does**: Creates a new Git repository in the current directory
- Creates a hidden `.git/` folder
- This folder stores all version history

**Output**: `Initialized empty Git repository in /home/xavier/Desktop/Netflix/.git/`

---

### Step 4: Add Files to Staging Area

```bash
git add .
```

**What it does**: Adds ALL files (except those in .gitignore) to the "staging area"
- The staging area is like a "shopping cart" before checkout
- Files in staging will be included in the next commit

**Variations**:
```bash
git add filename.js      # Add a specific file
git add src/             # Add a specific folder
git add *.js             # Add all .js files
git add .                # Add everything (most common)
git add -A               # Add everything including deletions
```

---

### Step 5: Remove a File from Staging

```bash
git rm --cached backup-working-version-20251207-010334.tar.gz
```

**What it does**: Removes a file from staging WITHOUT deleting it from disk
- `--cached` flag = only remove from Git tracking, keep the actual file
- Without `--cached` = delete from both Git AND disk (dangerous!)

**When to use**: When you accidentally staged a file you don't want to commit.

---

### Step 6: Configure Local Repository Identity

```bash
git config user.email "xavier@streamflix.shop"
git config user.name "Xavier"
```

**What it does**: Sets the author name and email for THIS repository only
- Without `--global` flag = applies only to current project
- With `--global` flag = applies to all projects on your computer

---

### Step 7: Create a Commit

```bash
git commit -m "Initial commit: StreamFlix - Netflix-like streaming platform

Features:
- User authentication (JWT)
- Video upload with auto-thumbnail generation
- Background video conversion (any format to MP4)
..."
```

**What it does**: Creates a permanent snapshot of all staged files
- `-m "message"` = commit message (describes what changed)
- Good messages explain WHY, not just WHAT

**Commit Message Best Practices**:
```bash
# Good
git commit -m "Fix login bug that prevented users from logging in on mobile"

# Bad
git commit -m "fixed stuff"
```

**Output we got**:
```
[master (root-commit) ced1e81] Initial commit: StreamFlix...
 46 files changed, 10335 insertions(+)
```
- `ced1e81` = unique commit ID (hash)
- `46 files changed` = number of files in this commit
- `10335 insertions(+)` = lines of code added

---

### Step 8: Rename Branch from master to main

```bash
git branch -m master main
```

**What it does**: Renames the current branch
- `-m` = move/rename
- `master` = old name
- `main` = new name (modern standard)

**Why**: GitHub now uses `main` as default instead of `master`.

---

### Step 9: Add Remote Repository

```bash
git remote add origin https://github.com/vihal/StreamFlix.shop.git
```

**What it does**: Links your local repository to GitHub
- `remote add` = add a new remote connection
- `origin` = name for this remote (convention)
- URL = your GitHub repository address

**Verify remotes**:
```bash
git remote -v
# Output:
# origin  https://github.com/vihal/StreamFlix.shop.git (fetch)
# origin  https://github.com/vihal/StreamFlix.shop.git (push)
```

---

### Step 10: Push to GitHub

```bash
git push -u origin main
```

**What it does**: Uploads your commits to GitHub
- `push` = send commits to remote
- `-u` = set upstream (remember this remote/branch for future pushes)
- `origin` = remote name
- `main` = branch name

**After `-u` is set, future pushes are simpler**:
```bash
git push  # No need to specify origin main anymore
```

**Output we got**:
```
Enumerating objects: 57, done.
Writing objects: 100% (57/57), 87.99 KiB | 2.93 MiB/s, done.
To https://github.com/vihal/StreamFlix.shop.git
 * [new branch]      main -> main
```

---

## 🔄 Common Git Workflows

### Making Changes After Initial Push

```bash
# 1. Make your code changes

# 2. See what changed
git status

# 3. See the actual differences
git diff

# 4. Stage the changes
git add .

# 5. Commit with a message
git commit -m "Add new feature: user profile page"

# 6. Push to GitHub
git push
```

### Pull Latest Changes (When Collaborating)

```bash
# Get latest code from GitHub
git pull
```

### Create a New Branch (For New Features)

```bash
# Create and switch to new branch
git checkout -b feature/user-profiles

# Make changes, commit...

# Push the new branch
git push -u origin feature/user-profiles

# Switch back to main
git checkout main

# Merge feature branch into main
git merge feature/user-profiles

# Push updated main
git push
```

---

## 📚 Useful Git Commands

### Viewing History

```bash
# See commit history
git log

# Compact history (one line per commit)
git log --oneline

# Last 5 commits
git log -5

# With graph showing branches
git log --oneline --graph --all
```

### Undoing Changes

```bash
# Discard changes in a file (before staging)
git checkout -- filename.js

# Unstage a file (after git add, before commit)
git reset HEAD filename.js

# Undo last commit (keep changes in working directory)
git reset --soft HEAD~1

# Undo last commit (discard changes completely) - DANGEROUS
git reset --hard HEAD~1

# Revert a specific commit (creates new commit that undoes it)
git revert abc1234
```

### Working with Branches

```bash
# List all branches
git branch

# Create new branch
git branch new-feature

# Switch to branch
git checkout new-feature

# Create and switch (shortcut)
git checkout -b new-feature

# Delete branch (after merging)
git branch -d old-feature

# Force delete branch
git branch -D old-feature
```

### Stashing (Save Work Temporarily)

```bash
# Save current changes temporarily
git stash

# List stashed changes
git stash list

# Restore stashed changes
git stash pop

# Discard stashed changes
git stash drop
```

### Checking Differences

```bash
# See unstaged changes
git diff

# See staged changes
git diff --staged

# Compare with a specific commit
git diff abc1234

# Compare two commits
git diff abc1234 def5678
```

---

## 🔗 Quick Reference Card

| Command | Description |
|---------|-------------|
| `git init` | Initialize new repository |
| `git status` | Check current status |
| `git add .` | Stage all changes |
| `git commit -m "msg"` | Create commit |
| `git push` | Upload to GitHub |
| `git pull` | Download from GitHub |
| `git log --oneline` | View history |
| `git branch` | List branches |
| `git checkout -b name` | Create & switch branch |
| `git merge branch` | Merge branch |
| `git stash` | Save work temporarily |
| `git diff` | See changes |

---

## 📁 Project Git Structure

```
/home/xavier/Desktop/Netflix/
├── .git/                    # Git repository data (hidden)
│   ├── config              # Repository configuration
│   ├── HEAD                # Current branch pointer
│   ├── objects/            # All commits and file data
│   └── refs/               # Branch and tag references
├── .gitignore              # Files to ignore
└── [your project files]
```

---

## 🔐 Security Tips

1. **Never commit secrets**: Use `.env` files and add to `.gitignore`
2. **Use SSH keys**: More secure than HTTPS passwords
3. **Review before pushing**: Use `git diff` to check changes
4. **Don't commit large files**: Use Git LFS for files >100MB

---

## 📖 Learning Resources

- [Git Official Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
- [Interactive Git Tutorial](https://learngitbranching.js.org/)
- [Git Cheat Sheet](https://education.github.com/git-cheat-sheet-education.pdf)

---

*Last Updated: December 7, 2024*
