## Scheduler.clear
```osl
auto jobs = cron.new()
jobs.add("backup", "0 3 * * *", def() ( log "backing up" ))
log jobs.jobs().len
jobs.clear()
log jobs.jobs().len
```
