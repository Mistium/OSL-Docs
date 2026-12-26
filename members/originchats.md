```osl setup
import "std:originchats"

*originchats.Client client = originchats.new("wss://chats.example.com", {token: "your rotur token"})
client.start().unwrap()
...
client.stop()
```
## Client.isConnected, Client.isReady, Client.me, Client.userID, Client.url, Client.latency, Client.now
```osl norun
if client.isConnected() and client.isReady() (
  log "signed in as" client.userID() client.me()
  log client.url() "answers in" client.latency().unwrap() "ms"
  log "its clock says" client.now()
)
```
## Client.server, Client.details, Client.limits, Client.supports, Client.stats, Client.httpURL
```osl norun
log client.server()
log client.limits()
log client.supports("poll_create")
log client.stats().unwrap()
log client.httpURL().unwrap()
log client.details()
```
## Client.users, Client.usersOnline, Client.usersBanned, Client.userRoles
```osl norun
log client.users().unwrap().len "members," client.usersOnline().unwrap().len "online"
log client.usersBanned().unwrap()
log client.userRoles("ada").unwrap()
```
## Client.kickUser, Client.muteUser, Client.ban, Client.unban
```osl norun
client.muteUser("spammer", 10 * 60 * 1000, {reason: "slow down"}).unwrap()
client.kickUser("spammer", {reason: "you were warned"}).unwrap()
client.ban("spammer").unwrap()
client.unban("spammer").unwrap()
```
## Client.roles, Client.createRole, Client.updateRole, Client.deleteRole, Client.setRoles
```osl norun
client.createRole({name: "helper", color: "#22aa55"}).unwrap()
client.updateRole({name: "helper", color: "#2266aa"}).unwrap()
client.setRoles("ada", ["helper"]).unwrap()
log client.roles().unwrap()
client.deleteRole("helper").unwrap()
```
## Client.channels, Client.createChannel, Client.updateChannel, Client.deleteChannel
```osl norun
client.createChannel("news", {description: "What changed"}).unwrap()
client.updateChannel("news", {description: "Releases"}).unwrap()
for each in client.channels().unwrap() (
  log each
)
client.deleteChannel("news").unwrap()
```
## Client.setNickname, Client.status, Client.updateStatus
```osl norun
client.setNickname("ada", "Ada L.").unwrap()
log client.status("ada").unwrap()
client.updateStatus("online", {text: "Counting votes"}).unwrap()
```
## Client.poll, Client.vote, Client.endPoll
```osl norun
string id = "poll-1"
client.vote(id, "pizza").unwrap()
log client.poll(id).unwrap()
client.endPoll(id).unwrap()
```
## Client.uploadFile, Client.uploadBytes, Client.attachments
```osl norun
auto chart = client.uploadFile("chart.png").unwrap()
client.channel("general").send("Today's numbers", {attachments: [chart]}).unwrap()

log client.uploadBytes("note.txt", "hello".as<byte[]>, {mimeType: "text/plain"}).unwrap()
log client.attachments(0, 10).unwrap()
```
## Client.emojis, Client.stickers, Client.recentPings, Client.unreads
```osl norun
log client.emojis().unwrap()
log client.stickers().unwrap()
log client.recentPings({limit: 5}).unwrap()
log client.unreads().unwrap()
```
## Client.setSigning, Client.isSigning, Client.signingKeyID, Client.signingURL
```osl norun
client.setSigning(true)
log client.isSigning() client.signingKeyID() client.signingURL()
```
## Client.get
```osl norun
client.set("started", client.now())
log client.get("started")
```
## Client.off
```osl norun
auto hello = def(*originchats.Message msg) (
  msg.reply("hello").unwrap()
)
client.on("message", hello)
client.off("message", hello)
```
## Client.call
```osl norun
// Any server command the client has no method for.
log client.call({cmd: "ping"}, {wait: true}).unwrap()
```
## Client.slash
```osl norun
client.slash({name: "ping", description: "Is the bot there?"}, def(*originchats.Slash call) (
  call.respond("pong").unwrap()
))
```
## Client.thread, Client.deleteWebhook
```osl norun
client.thread("thread-id").send("Still going?").unwrap()
client.deleteWebhook("webhook-id").unwrap()
```
```osl setup
import "std:originchats"

*originchats.Client client = originchats.new("wss://chats.example.com", {token: "your rotur token"})
client.start().unwrap()
auto general = client.channel("general")
...
client.stop()
```
## Channel.name, Channel.info, Channel.client, Channel.markRead, Channel.typing
```osl norun
log general.name() general.info().unwrap()
general.typing().unwrap()
general.markRead().unwrap()
log general.client().username()
```
## Channel.get, Channel.pinned, Channel.search
```osl norun
auto found = general.search("release").unwrap()
log found.total
log general.pinned().unwrap().len "pinned"
log general.get("message-id").unwrap().content()
```
## Channel.messagesBefore, Channel.messagesAround, Channel.messagesBatch
```osl norun
log general.messagesBefore("message-id", 20).unwrap()
log general.messagesAround("message-id", 5, 5).unwrap()
log general.messagesBatch(["first-id", "second-id"]).unwrap()
```
## Channel.createThread, Channel.listThreads, Channel.isThread, Channel.threadID, Channel.rename, Channel.leave, Channel.remove
```osl norun
auto lunch = general.createThread("Lunch").unwrap()
lunch.send("Pizza?").unwrap()
lunch.rename("Lunch on Friday").unwrap()
log lunch.isThread() lunch.threadID()
log general.listThreads({limit: 10}).unwrap()

lunch.leave().unwrap()
lunch.remove().unwrap()
```
## Channel.createWebhook, Channel.webhooks
```osl norun
log general.createWebhook("Deploys").unwrap()
log general.webhooks().unwrap().len
```
```osl setup
import "std:originchats"

*originchats.Client client = originchats.new("wss://chats.example.com", {token: "your rotur token"})
client.on("message", def(*originchats.Message msg) (
  ...
))
client.run().unwrap()
```
## Message.arg
```osl norun
if msg.arg(1) == "!hello" (
  msg.reply("hello " ++ (msg.arg(2) ?? "there")).unwrap()
)
```
## Message.authorID, Message.sentAt, Message.target, Message.threadID, Message.isThread
```osl norun
log msg.authorID() "at" msg.sentAt() "in" msg.target().name()
if msg.isThread() (
  log "thread" msg.threadID()
)
```
## Message.edit
```osl norun
import "std:thread"

auto answer = msg.reply("Working on it").unwrap()
thread.sleep(2000)
answer.edit("Done").unwrap()
```
## Message.pin, Message.unpin, Message.isPinned
```osl norun
if !msg.isPinned() (
  msg.pin().unwrap()
) else (
  msg.unpin().unwrap()
)
```
## Message.unreact, Message.reactions
```osl norun
msg.react("👀").unwrap()
msg.unreact("👀").unwrap()
log msg.reactions()
```
## Message.isReply, Message.replyTo, Message.replies
```osl norun
if msg.isReply() (
  log "answers" msg.replyTo()
)
log msg.replies().unwrap()
```
## Message.mentions, Message.pings
```osl norun
if msg.mentions("ada") (
  log msg.pings()
)
```
## Message.attachments, Message.embeds, Message.poll, Message.verifyEmbeds
```osl norun
for file in msg.attachments() (
  log file
)
log msg.embeds() msg.poll()
log msg.verifyEmbeds().unwrap()
```
## Message.isSigned, Message.verify
```osl norun
if msg.isSigned() and msg.verify().unwrap() (
  log "it really was" msg.user()
)
```
## Message.isAutomated, Message.isEphemeral, Message.isEdited, Message.alias, Message.webhook, Message.interaction
```osl norun
// Bots answering bots never stop.
if msg.isAutomated() return
log msg.isEdited() msg.isEphemeral()
log msg.alias() msg.webhook() msg.interaction()
```
## Message.data, Message.raw, Message.client
```osl norun
log msg.data()
log msg.raw()
log msg.client().username()
```
```osl setup
import "std:originchats"

*originchats.Client client = originchats.new("wss://chats.example.com", {token: "your rotur token"})
client.slashCommand("remind").addString("what").addBoolean("loud").fn(def(*originchats.Slash call) (
  ...
))
client.run().unwrap()
```
## Slash.arg, Slash.argStr, Slash.argBool
```osl norun
string what = call.argStr("what")
if call.argBool("loud") (
  what = what.toUpper()
)
call.respond("Reminding you: " ++ what).unwrap()
log call.arg("what")
```
## Slash.invoker, Slash.target, Slash.threadID, Slash.client
```osl norun
log call.invoker() "called it in" call.target().name() call.threadID()
log call.client().username()
```
## Slash.isSigned, Slash.verify, Slash.isEphemeral, Slash.raw
```osl norun
if !call.isSigned() or !call.verify().unwrap() (
  call.respond("I can't tell who you are").unwrap()
  return
)
log call.isEphemeral() call.raw()
```
```osl setup
import "std:originchats"

*originchats.Client client = originchats.new("wss://chats.example.com", {token: "your rotur token"})
...
client.run().unwrap()
```
## SlashCommand.addString, SlashCommand.addNumber, SlashCommand.addBoolean, SlashCommand.addUser, SlashCommand.addChoices
```osl norun
client.slashCommand("order")
  .description("Order something")
  .addChoices("what", ["tea", "cake"], {required: true})
  .addNumber("weight", {description: "In grams"})
  .addUser("for", {description: "Who it's for"})
  .addString("note")
  .addBoolean("gift")
  .fn(def(*originchats.Slash call) (
    call.respond("One " ++ call.argStr("what")).unwrap()
  ))
```
## SlashCommand.whitelistRoles, SlashCommand.blacklistRoles, SlashCommand.ephemeral, SlashCommand.addOption
```osl norun
client.slashCommand("tidy")
  .whitelistRoles(["helper"])
  .blacklistRoles(["new"])
  .ephemeral(true)
  .addOption({name: "count", type: "int", description: "How many messages"})
  .fn(def(*originchats.Slash call) (
    call.respond("Only you can see this").unwrap()
  ))
```
```osl setup
import "std:originchats"

...
```
## Embed.color, Embed.url, Embed.withAuthor, Embed.thumbnail, Embed.timestamp, Embed.markdown
```osl
auto embed = originchats.newEmbed({title: "OSL 30"})
  .url("https://osl-lang.org")
  .color("#c299cf")
  .withAuthor("Releases", {url: "https://osl-lang.org"})
  .thumbnail("https://osl-lang.org/logo.png")
  .timestamp("2026-12-01T09:00:00Z")
  .markdown(true)
  .build()
log embed.title embed.url
```
## Embed.image, Embed.video, Embed.audio
```osl
auto embed = originchats.newEmbed({title: "The launch"})
  .image("https://example.com/launch.png")
  .video("https://example.com/launch.mp4")
  .audio("https://example.com/launch.mp3")
  .build()
log embed.title
```
## Embed.asPoll
```osl
auto embed = originchats.newEmbed({title: "Friday"})
  .asPoll("Lunch?", ["Pizza", "Sushi"], {multiselect: true})
  .build()
log embed.title
```
```osl setup
import "std:originchats"

*originchats.Client client = originchats.new("wss://chats.example.com", {token: "your rotur token"})
...
client.run().unwrap()
```
## Client.slashCommand, SlashCommand.description, SlashCommand.addInteger, SlashCommand.fn, Slash.args, Slash.user, Slash.command, Slash.channel, Slash.id
```osl norun
client.slashCommand("roll")
  .description("Roll a die")
  .addInteger("sides", {description: "How many sides"})
  .fn(def(*originchats.Slash call) (
    log call.user() "used" call.command() "in" call.channel() call.args() call.id()
    call.respond("You rolled a 4").unwrap()
  ))
```
## Client.set, Message.content, Message.channel, Message.id, Message.delete
```osl norun
client.set("removed", 0)
client.on("message", def(*originchats.Message msg) (
  if msg.content().contains("buy followers") (
    log "removed" msg.id() "from" msg.channel()
    msg.delete().unwrap()
    client.set("removed", client.get("removed").as<int> + 1)
  )
))
```
## Channel.join
```osl norun
client.on("ready", def(any c, any packet) (
  client.thread("thread-id").join().unwrap()
))
```
```osl setup
import "std:originchats"

...
```
## Embed.title, Embed.description
```osl
auto embed = originchats.newEmbed({}).title("Build finished").description("All checks passed").build()
log embed.title embed.description
```
```osl setup
import "std:originchats"

*originchats.Client client = originchats.new("wss://chats.example.com", {token: "your rotur token"})
client.start().unwrap()
...
client.stop()
```
## Channel.pinThread, Channel.unpinThread, Channel.lock, Channel.archive
```osl norun
auto lunch = client.thread("thread-id")
lunch.pinThread().unwrap()
lunch.unpinThread().unwrap()
lunch.lock(true).unwrap()
lunch.archive(true).unwrap()
```
## Client.help, Client.slashes, Client.user, Client.rotur, Client.sign, Client.signingKind
```osl norun
log client.help()
log client.slashes().unwrap()
log client.user("ada").unwrap()
if client.isSigning() (
  log client.signingKind()
  auto proof = client.sign("hello").unwrap()
  log client.rotur().signing().identify(proof, "hello").unwrap()
)
```
## Client.attachment, Client.deleteAttachment
```osl norun
log client.attachment("attachment-id").unwrap()
client.deleteAttachment("attachment-id").unwrap()
```
## Client.joinRole, Client.orderOwnRoles, Client.leaveRole
```osl norun
client.joinRole("reader").unwrap()
client.orderOwnRoles(["reader", "member"]).unwrap()
client.leaveRole("reader").unwrap()
```
## Client.moveChannel, Client.orderRoles, Client.setUsername
```osl norun
client.moveChannel("news", 1).unwrap()
client.orderRoles(["moderator", "member"]).unwrap()
client.setUsername("ada", "Ada").unwrap()
```
## Client.leaveServer, Client.unvote
```osl norun
client.unvote("poll-id").unwrap()
client.leaveServer({deleteMessages: false}).unwrap()
```
## Client.webhook, Client.updateWebhook, Client.resetWebhook
```osl norun
auto hook = client.webhook("hook-id").unwrap()
log hook.name
client.updateWebhook("hook-id", {name: "News"}).unwrap()
// Rotate the token and keep the returned webhook private.
auto _updated = client.resetWebhook("hook-id").unwrap()
```
## Channel.message, Channel.waitForMessage, Message.waitForReply, Message.author, Message.authorRoles
```osl norun
auto general = client.channel("general")
auto recent = general.messages(1).unwrap()
if recent.len > 0 (
  auto latest = general.message(recent[1].assert(object))
  log latest.author().unwrap() latest.authorRoles().unwrap()
)
auto incoming = general.waitForMessage({from: "ada", timeout: 5000})
if incoming.isOk() (
  auto followUp = incoming.unwrap().waitForReply({timeout: 5000})
  if followUp.isOk() (
    log followUp.unwrap().content()
  )
)
```
## Channel.setTags, Channel.threads
```osl norun
auto forum = client.channel("ideas")
forum.setTags(["new", "planned"]).unwrap()
log forum.threads({limit: 10}).unwrap()
```
## Channel.useSlash
```osl norun
auto answer = client.channel("general").useSlash("ping", {}).unwrap()
if answer != null (
  log answer.content()
)
```
## Message.signedContent, Message.signer
```osl norun
client.command("!who", def(*originchats.Message msg) (
  log msg.signedContent() msg.signer().unwrap()
))
```
## Slash.caller, Slash.callerRoles, Slash.signedContent, Slash.signer
```osl norun
client.slash({name: "who", description: "Check the caller"}, def(*originchats.Slash call) (
  log call.caller().unwrap() call.callerRoles().unwrap()
  log call.signedContent() call.signer().unwrap()
))
```
## Reaction.client, Reaction.emoji, Reaction.message, Reaction.messageID, Reaction.raw, Reaction.target, Reaction.total, Reaction.user, Reaction.userID
```osl norun
client.on("reaction", def(*originchats.Reaction reaction) (
  log reaction.client().url() reaction.target().name()
  log reaction.user() reaction.userID() reaction.emoji() reaction.total()
  log reaction.messageID() reaction.message().unwrap().content()
  log reaction.raw()
))
```
## Client.access, Access.info, Access.allow, Access.whitelist, Access.disallow
```osl norun
auto access = client.access()
log access.info().unwrap()
access.allow("ada").unwrap()
log access.whitelist().unwrap()
access.disallow("ada").unwrap()
```
## Access.applications, Access.review, Access.deleteApplication
```osl norun
auto access = client.access()
log access.applications().unwrap()
access.review("application-id", true).unwrap()
access.deleteApplication("old-application-id").unwrap()
```
## Access.invites, Access.createInvite, Access.deleteInvite
```osl norun
auto access = client.access()
auto invite = access.createInvite({maxUses: 1}).unwrap()
log access.invites().unwrap().len
access.deleteInvite(invite.code.toStr()).unwrap()
```
## Access.setMode, Access.setPassword
```osl norun
auto access = client.access()
access.setPassword("replace-with-a-private-password").unwrap()
access.setMode("password").unwrap()
```
## Client.admin, Admin.auditLog, Admin.auditSummary, Admin.maintenance
```osl norun
auto admin = client.admin()
log admin.auditSummary().unwrap()
log admin.auditLog({limit: 10}).unwrap()
log admin.maintenance().unwrap()
```
## Admin.config, Admin.updateConfig, Admin.updateServer
```osl norun
auto admin = client.admin()
auto settings = admin.config().unwrap()
log settings.name
admin.updateConfig({name: "Reading club"}).unwrap()
admin.updateServer({description: "Books and reviews"}).unwrap()
```
## Admin.federation, Admin.updateFederation
```osl norun
auto admin = client.admin()
log admin.federation().unwrap()
admin.updateFederation({add: "wss://chats.example.com"}).unwrap()
```
## Admin.update, Admin.restart
```osl norun
// Run during a planned maintenance window.
auto admin = client.admin()
log admin.update().unwrap()
log admin.restart().unwrap()
```
## Client.assets, Assets.create, Assets.get, Assets.update, Assets.setImage, Assets.remove
```osl norun
import "std:fs"

auto assets = client.assets()
auto image = fs.readFileBytes("wave.png").unwrap()
auto wave = assets.create("emoji", "wave", image).unwrap()
string id = wave.id.toStr()
log assets.get("emoji", id).unwrap()
assets.update("emoji", id, {description: "Hello!"}).unwrap()
assets.setImage("emoji", id, fs.readFileBytes("new-wave.png").unwrap()).unwrap()
assets.remove("emoji", id).unwrap()
```
## Client.reports, Reports.create, Reports.list, Reports.resolve, Reports.dismiss
```osl norun
auto reports = client.reports()
reports.create("message", "message-id", {channel: "general", reason: "Spam"}).unwrap()
log reports.list().unwrap()
reports.resolve("report-id").unwrap()
reports.dismiss("duplicate-id").unwrap()
```
