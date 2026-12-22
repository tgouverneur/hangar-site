---
title: Scheduled tasks
summary: Create, schedule, start, stop and follow the background jobs of Hangar from Operations > Tasks.
screens: [tasks, task-kinds, task-new, task]
order: 40
---

# Scheduled tasks

A scheduled task is a background job: cleaning up a repository, purging deleted files from a storage, rebuilding an
index, preparing a repair plan… Each task is of a **kind**, which says what it does, and has a **frequency**, which says
when it starts by itself. You can also start it by hand at any time.

In a cluster, each start of a task runs on **one** instance only, whichever is free; two tasks of the same kind never
run at the same time. Starting or stopping a task works from any instance.

## Scheduled tasks list {#tasks}

Operations > **Tasks** lists the tasks you may see.

![The Scheduled tasks list with the state, frequency and last outcome of each task.](../images/system/tasks/tasks.png)

| Column | What it shows |
|---|---|
| Name | The name you gave the task. |
| Kind | What the task does, for example "Repository cleanup". |
| State | See [States](#states). |
| Frequency | On demand, One time, Every hour, Every day, Every week, Every month, Custom, or System for a task started once by Hangar itself. |
| Next start | When the task will start by itself, if it will. |
| Last start | When it last started. |
| Last outcome | How the last run ended, and how long it took: "Succeeded (2 min 5 s)". |

Type in the filter (**Name or kind**) to keep the matching rows. Click a row to open the task.

When the list is empty: "No scheduled task yet, or you are not allowed to see them."

**Who can use it**: `tasks:read`. **New task** needs `tasks:create`.

## Choose a task kind {#task-kinds}

**New task** first asks what the task will do: pick a kind in the list (the filter helps). The kinds offered depend on
the formats turned on in your installation. "Script tasks cannot be created on this server." is shown because Hangar
does not run scripts on the server.

![Choose a task kind: the list of kinds a new task can have.](../images/system/tasks/task-kinds.png)

| Kind | What it does |
|---|---|
| Repository cleanup | Applies the cleanup policies of the repositories. |
| Delete unused proxy components | Removes the components of a proxy repository that nobody downloaded for a while. |
| Maven: delete snapshots, Maven: delete unused snapshots | Removes old or unused snapshot versions of a Maven repository. |
| Maven: rebuild repository metadata | Writes again the `maven-metadata.xml` files of a Maven repository. |
| Apt: rebuild metadata | Writes again the index files of an APT repository. |
| Rebuild search index, Update search indexes, Remove search data of deleted repositories | Keep the search in step with the content. |
| Rebuild browse tree, Remove empty folders from browse tree | Keep the browse tree in step with the content. |
| Normalize component versions, Fix repository name on stored files, Remove unreferenced stored files | Repair work on the content. |
| Storage - purge deleted files | Erases from a storage the files of deleted components. See [Storage tasks](../storage/blob-stores.md#storage-tasks). |
| Storage - delete temporary files | Removes the temporary files left in a storage. |
| Storage - remove a group member | Empties a member of a group storage, then removes it from the group. |
| Repair - recount storage usage | Counts again the files and the space used by storages. |
| Repository - change storage | Moves the files of a repository to another storage. |
| Prepare repair plan, Apply repair plans | Compare the stored files with the database, then repair. See [Repair plans](#repair-plans). |

## New task {#task-new}

The page "New task: {kind}" has the settings common to every task, the settings of the kind, and the frequency.
Select **Create**; "Task {name} has been created." confirms it and the list opens with the new task.

![The form of a new task: common settings, settings of the kind, and frequency.](../images/system/tasks/task-new.png)

### Active {#task-active}

On by default. A task that is not active never starts by itself and cannot be started by hand ("This task is turned off
and cannot be started."). Use it to pause a task without losing its settings.

### Name of the task {#task-name}

Required, and unique: "A task named '{name}' already exists."

### Email for notifications {#task-email}

An address that receives an email when the task ends. Leave it empty for no email. The [email server](email.md) must be
set up and on.

### Notify on {#notifications}

- **Failure only** (default): an email when a run fails.
- **Success and failure**: an email at the end of every run.

A run that you stopped sends no email. The subject is "Hangar task failed" or "Hangar task finished"; the message gives
the task, the start time, the duration and the outcome, or the error.

### Frequency {#task-frequency}

| Frequency | Fields | When the task starts |
|---|---|---|
| On demand | — | Only when someone selects **Start now**. "This task only runs when someone starts it." |
| One time | Start date, Start time | Once, at that moment; then the task is removed. The moment must be in the future. |
| Every hour | Start date, Start time | Every hour from that moment. |
| Every day | Start date, Start time | Every 24 hours from that moment. |
| Every week | Start date, Start time, Days | At that time, on each chosen day of the week. |
| Every month | Start date, Start time, Days | At that time, on each chosen day of the month. |
| Custom (cron expression) | Cron expression | Whenever the expression matches. |

Dates and times are those of your browser; Hangar turns them into the time of the server.

### Days of the month {#task-frequency-days}

Choose one or more days from 1 to 31, and **Last day** for the last day of every month. With 1, 15 and Last day, the task
runs on the 1st, the 15th and the last day. A month without the chosen day (the 31st in April) is skipped.

### Cron expression {#task-frequency-cron}

Six or seven fields separated by spaces: seconds, minutes, hours, day of month, month, day of week, then an optional year.
For example `0 30 2 ? * MON-FRI` starts the task at 2:30 every weekday. Use `?` in one of the two "day" fields.

### Errors you may see {#task-errors}

| Message | Meaning |
|---|---|
| Start date is required. | Every frequency but On demand and Custom needs a start. |
| The start must be in the future. | For One time. |
| Choose at least one day. | For Every week and Every month. |
| Day {day} is not a valid day of the month. | Only 1 to 31. |
| Enter a cron expression. / This cron expression is not valid: {expression}. | Check the number of fields and their values. |
| A task of kind '{kind}' with the same settings and frequency already exists. | Change one of them, or use the existing task. |
| This kind of task cannot be created by hand. | Some kinds are only started by Hangar. |

Nothing is saved when one of these appears.

**Who can use it**: `tasks:create` and `tasks:read`.

## Task page {#task}

Click a task in the list. The page has two tabs.

![The page of a task: Overview and Settings tabs, with Start now and Remove task.](../images/system/tasks/task.png)

**Overview**: Identifier, Name, Kind, State, Frequency, Next start, Last start, Last outcome.

**Settings**: the same form as for a new task, filled in. Select **Save** ("Task {name} has been saved."). A task cannot
be changed while it is running or waiting to run. "You cannot change this task: missing privilege or read-only task."
means you lack `tasks:update`, or the task is one that Hangar manages itself.

### Start now {#task-start}

Starts one run at once, after "Start task {name} now?"; the frequency does not change. "Task {name} has been started."
Refused when the task is off, already running ("Task {name} is already running."), or when the scheduler is paused
("Tasks cannot start while the scheduler is paused.").

### Stop {#task-stop}

Shown while the task runs. After "Stop task {name}?", the task is asked to stop and stops at its own pace: the state
goes to Stopping, then Stopped. Some kinds cannot be stopped half-way: "Task {name} could not be stopped."

### Remove task {#task-remove}

Removes the task and its settings, after confirmation. A running task is asked to stop first; if it cannot be stopped,
it is not removed ("… is running and cannot be stopped; it was not removed.").

**Who can use it**: `tasks:read` to look; `tasks:update` to save; `tasks:start`, `tasks:stop`, `tasks:delete` for the
three actions.

## States {#states}

| State | Meaning |
|---|---|
| Scheduled | Waiting for its next start. |
| Starting | Being started. |
| Waiting for another task | A task of the same kind is running; this one starts when it ends. |
| Running, Running: {progress} | Working; some kinds say how far they are. |
| Stopping | Asked to stop, finishing its current step. |
| Finished, Failed, Stopped | How the last run ended, for a task with no next start. |
| Interrupted | The instance that ran it stopped during the run. Some kinds are started again once on another instance. |
| Off | Not active. |

The outcome of a run is Succeeded, Failed, Stopped or Interrupted. A failed run writes its error to its task log.

## Task logs {#task-logs}

Every run writes its own log file, `tasks/<kind>-<date and time>.log`, on the instance that ran it. Read it in
Operations > Logs > [Log files](../support/logs.md#log-files) after choosing that instance. Task logs older than 30 days
are removed every night, on each instance. The support ZIP can include the task logs of the last 24 hours.

## Repair plans {#repair-plans}

When files and database records no longer match (after restoring a backup, for example), use two tasks:

1. **Prepare repair plan** lists the differences and changes nothing. Its settings: an optional **Blob store** and
   **Target repository** to limit the check, and **Period**: "Recent period" (Days, Hours, Minutes; 30 minutes by default) or
   "Between two dates". "Use this task to list the differences between the stored files and the database." Only one such
   task can exist ("A repair plan task already exists."). Its frequency is always On demand.
2. **Apply repair plans** carries out the prepared plans. Its page shows a **Repair plan** block: number of Plans,
   Stores and Repositories they cover, From and To dates ("None" when nothing is prepared), and the settings the plans
   were "Prepared with". These settings come from the preparation and cannot be changed here.

A successful preparation ends with "Succeeded – plan ready to apply".

## The task scheduler {#scheduler}

The **Task scheduler** capability (Operations > Server settings > [Capabilities](capabilities.md)) starts the tasks of
the whole cluster. Its status is "Running", "Running (paused)" or "Stopped". Turned off, no scheduled task starts on any
instance until it is turned on again, and Start now is refused.

Tasks are also paused while Hangar is in [read-only mode](read-only-mode.md): running tasks are asked to stop, and their
state is still recorded.

## Through the API {#api}

| Operation | Use |
|---|---|
| `GET /api/v1/tasks` | List the tasks; `kind=<kind>` keeps one kind (`tasks:read`). |
| `GET /api/v1/tasks/{id}` | Read one task, with its state and last outcome. |
| `POST /api/v1/tasks`, `PUT`, `DELETE /api/v1/tasks/{id}` | Create, change, remove (`tasks:create`, `tasks:update`, `tasks:delete`). |
| `POST /api/v1/tasks/{id}/run` | Start now (`tasks:start`). |
| `POST /api/v1/tasks/{id}/stop` | Ask a running task to stop (`tasks:stop`). |
| `GET /api/v1/task-kinds` | The kinds that can be created, with their settings. |

```sh
curl -u ops-jdoe -X POST https://hangar.example.org/api/v1/tasks/$TASK_ID/run
```

## Health checks about tasks {#health-checks}

Operations > [Status](../support/status.md) shows two checks:

- **Scheduler**: tasks whose frequency could not be read again and must be set again: "{count} task(s) lost their
  frequency and must be set again: {names}."
- **Pending upgrade tasks**: work left by an upgrade of Hangar that has not finished.
