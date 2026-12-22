---
title: Logs
summary: Read and download the log files of each instance, mark a moment in them, and change how much each part of Hangar writes.
screens: [log-files, log-file, log-levels]
order: 30
---

# Logs

Each instance writes its own log files in its folder of the shared data volume. You can read them from any instance,
even the files of an instance that is stopped.

## Log files {#log-files}

Operations > Logs > **Log files**.

![The Log files screen: the instance chosen, and its log files with their size and date.](../images/support/logs/log-files.png)

Choose the **Instance**: the one that answered your page is chosen first, a stopped one is marked "(stopped)". The
table lists its files with their **File** name, **Size** and **Modified** date; type in **Filter the file names** to
find one. Click a file to read it.

| File | What it holds |
|---|---|
| `hangar.log` | The main log: start-up, warnings, errors of every part of Hangar. Start here. |
| `request.log` | One line per HTTP request served: who, what, status, time taken. |
| `outbound-request.log` | One line per request Hangar sent: proxy repositories, webhooks, version check. |
| `cluster.log` | What the instances of the cluster tell each other. |
| `audit/audit.log` | The [audit trail](audit.md), when it is on. |
| `tasks/<kind>-<date>.log` | One file per run of a [scheduled task](../system/tasks.md#task-logs). |
| `*-<date>.log.gz` | The files of previous days, kept 90 days. |

When the instance has none yet: "This instance has no log file yet."

**Who can use it**: `logging:read`.

## Read a log file {#log-file}

The page "Log file {name}" shows the end of the file.

![A log file: the end of hangar.log, with the Show and Refresh choices and the marker line.](../images/support/logs/log-file.png)

### Show {#log-file-show}

How much of the end of the file to show: Last 25 KB, Last 50 KB or Last 100 KB. To read the whole file, download it.

### Refresh {#log-file-refresh}

Manually, Every 20 seconds, Every minute, Every 2 minutes or Every 5 minutes. **Read again** reads the file at once.

### Download {#log-file-download}

Downloads the whole file, to read it with your own tools or attach it to a support case.

### Add a marker line {#log-file-marker}

On `hangar.log` only. Type a **Text of the marker** and select **Add**: the instance writes the text framed with stars
in its log ("Marker line added"). Empty, the text is `MARK`. Add one just before you reproduce a problem, then look for it
to find the lines that follow. Needs `logging:create`.

## Log levels {#log-levels}

Operations > Logs > **Log levels** lists the loggers that have a level of their own. A logger is a part of Hangar, named
like its code (`be.civadis.hangar.stockage` for storage, for example); the level says which messages it writes, from the
least to the most: `OFF`, `ERROR`, `WARN`, `INFO`, `DEBUG`, `TRACE`. A logger without its own level takes the level of
the closest logger above it in the name.

![The Log levels screen: loggers with their level and who set it.](../images/support/logs/log-levels.png)

The levels are the same on every instance and are kept when instances restart.

| Column | Meaning |
|---|---|
| Logger | Its name. |
| Level | Its level. |
| Set by | **Changed here**: set on this screen. **Default**: the level Hangar ships with. |

### New logger {#log-levels-new}

Type the **Logger** name and choose the **Level**, then **Save** ("{name} set to {level}"). The name may not contain
`<`, `>`, `&`, `'`, `"`, `/`, a line break or a tab. If the logger already has a level set here, Hangar asks "Change the
level?" first.

Click a row to change the level of that logger ("Level of {name}").

### Restore default level {#log-levels-reset-one}

Puts one logger back to its default level, after confirmation. A logger you added is removed from the list.

### Restore default levels {#log-levels-reset-all}

Puts every logger back to its default level, after confirmation ("Default levels restored").

**Who can use it**: `logging:read` to look; `logging:update` to change.

Keep `DEBUG` and `TRACE` for the time it takes to reproduce a problem: they write much more and fill the volume quickly.
