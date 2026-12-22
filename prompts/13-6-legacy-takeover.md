# Lecture 13.6: Take over a legacy project in 30 minutes

Any project you don't know. The lecture uses NeDB, a small open-source database for Node: `git clone https://github.com/louischatriot/nedb.git`. Use Node 22 or older with it, as Claude warns in the video. Read-only: start in plan mode.

## Start

```bash
claude --permission-mode plan --model opus
```

## The map

```text
I'm taking over this project and I've never seen it. Only read, and answer here, without a plan file. In under 25 lines: what it does, the entry point, the main files and who calls whom, how data reaches the disk, how to install and test it.
```

## The risks

```text
Now the risks, in under 20 lines, with file and line: the traps, what the tests don't cover, and what I must not touch first. Say what you checked and what you only guess.
```
