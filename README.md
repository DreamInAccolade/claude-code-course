# Claude Code Course: Skills, MCP, Hooks & Agent Teams

Code, prompts, exercises and templates for the Udemy course **Claude Code Course: Skills, MCP, Hooks & Agent Teams (2027)**.

## What you will find here

| Folder | Contents |
|---|---|
| `taskflow/` | TaskFlow, the TypeScript API you build and extend throughout the course |
| `templates/` | The template pack: CLAUDE.md files, security profiles, skills, hooks, subagents, MCP server, GitHub Actions workflows and the team plugin |
| `prompts/` | Every prompt typed in the lectures, as text, one file per lecture |
| `exercises/` | The graded exercises: statement, starting point and how to check your work |
| `checklists/` | The Claude Code checklist, the legacy-project takeover checklist, the install troubleshooting sheet, the model and effort table, and the agent decision grid |

Also in the repository:

| Folder | Contents |
|---|---|
| `measurements/` | The real numbers behind the measured lectures: method, prompt, results |
| `plugins/`, `.claude-plugin/` | The `taskflow-team` plugin and its marketplace, as built in lecture 11.2 |
| `REVIEW.md` | The review rules used in lecture 12.3 |

## How to follow along

When a lecture or an exercise needs a precise starting point, it has a git tag, so you start from exactly the same code as the video:

```bash
git clone https://github.com/DreamInAccolade/claude-code-course.git
cd claude-code-course
git tag                 # list the tags
git checkout 01-start   # go to one
```

### Starting points

| Tag or branch | Start of |
|---|---|
| `lecture-2-5` | 2.5 Your first session (TaskFlow with its failing test) |
| `lecture-3-2` | 3.2 `/init` (TaskFlow without a CLAUDE.md) |
| `lecture-4-1` | 4.1 to 4.3, the text search (with CLAUDE.md, before the search) |
| `lecture-4-5` | 4.5 Pagination (search done, no pagination yet) |
| `demo/7-3-raise-page-limit` | 7.3 The teammate's branch that `/review-pr` reviews |
| `demo/7-5-team-notes` | 7.5 The skill with the vague description |
| `lecture-8-3` | 8.3 to 8.5, TaskFlow before the hooks |
| `demo/12-3-sort-tasks` | 12.3 The branch that `/code-review` reviews |
| `lecture-13-1` | 13.1 to 13.4, TaskFlow with the board and ticket TF-42 |
| `demo/13-5-start` | 13.5 The finished TF-42 branch, before the review fixes (`demo/13-5-end`: after) |
| `01-start` to `08-start` | The exercises (see `exercises/README.md`) |

`main` holds the end state of the course: every feature, skill, hook and agent from the videos. Each file in `prompts/` says where its lecture starts.

## Requirements

- Claude Code 2.1 or later, with a Claude Pro plan or higher
- Node.js LTS, Git and Docker
- Windows (native or WSL2), macOS or Linux

## License

MIT, see `LICENSE`.
