# Claude Code Course: Skills, MCP, Hooks & Agent Teams

Code, prompts, exercises and templates for the Udemy course **Claude Code Course: Skills, MCP, Hooks & Agent Teams (2027)**.

## What you will find here

| Folder | Contents |
|---|---|
| `taskflow/` | TaskFlow, the TypeScript API you build and extend throughout the course |
| `prompts/` | Every prompt typed in the lectures, as text, one file per lecture |
| `exercises/` | The graded exercises: statement, starting point and how to check your work |
| `templates/` | The template pack: CLAUDE.md files, security profiles, skills, hooks, subagents, MCP server, GitHub Actions workflows and the team plugin |
| `measurements/` | The real numbers behind the measured lectures: method, prompt, results |
| `checklists/` | The Claude Code checklist, the legacy-project takeover checklist, the install troubleshooting sheet, the model and effort table, and the agent decision grid |
| `plugins/`, `.claude-plugin/` | The `taskflow-team` plugin and its marketplace, as built in lecture 11.2 |

## How to follow along

When a lecture or an exercise needs a precise starting point, it has a git tag, so you start from exactly the same code as the video:

```bash
git clone https://github.com/DreamInAccolade/claude-code-course.git
cd claude-code-course
git tag                 # list the tags
git checkout 01-start   # go to one
```

## Requirements

- Claude Code 2.1 or later, with a Claude Pro plan or higher
- Node.js LTS, Git and Docker
- Windows (native or WSL2), macOS or Linux

## License

MIT, see `LICENSE`.
