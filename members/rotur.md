## avatarURL, bannerURL, backgroundURL, overlayURL
```osl
log rotur.avatarURL("ada")
log rotur.bannerURL("ada")
log rotur.backgroundURL("ada")
log rotur.overlayURL("ada")
```
## configPath, loadToken, logout
```osl norun
log "saved in" rotur.configPath().unwrap()
if rotur.loadToken().unwrap() != null (
  rotur.logout().unwrap()
)
```
## signWith, verifyWith
```osl
auto pair = rotur.generateKey().unwrap()
string seed = pair.private_key_jwk.d.toStr()
string publicKey = pair.public_key_jwk.x.toStr()
object order = {item: "tea", count: 2}
string proof = rotur.signWith(seed, order).unwrap()
log rotur.verifyWith(publicKey, order, proof).unwrap()
log rotur.verifyWith(publicKey, {item: "tea", count: 200}, proof).unwrap()
```
```osl setup
import "std:rotur"

*rotur.Client client = rotur.load().unwrap()
```
## Client.saveToken, Client.useToken, Client.useBaseURL
```osl norun
client.useToken("your rotur token")
client.saveToken({username: "ada"}).unwrap()
// Your own copy of the API, while testing.
client.useBaseURL("http://localhost:8080")
```
## Client.me, Me.get, Me.update, Me.deleteKey
```osl norun
auto me = client.me().get().unwrap()
log me.username
client.me().update("bio", "I write OSL").unwrap()
client.me().deleteKey("bio").unwrap()
```
## Me.abilities, Me.benefits, Me.badges, Me.subscription, Me.acceptTOS, Me.resendVerification
```osl norun
log client.me().abilities().unwrap()
log client.me().subscription().unwrap().tier
log client.me().benefits().unwrap()
log client.me().badges().unwrap()
client.me().resendVerification().unwrap()
client.me().acceptTOS().unwrap()
```
## Me.badgePreferences, Me.updateBadgePreferences
```osl norun
auto shown = client.me().badgePreferences().unwrap()
client.me().updateBadgePreferences(shown.preferences).unwrap()
```
## Me.billing, Me.billingPortal, Me.checkout
```osl norun
log client.me().billing().unwrap()
log client.me().checkout("lite_monthly").unwrap()
log client.me().billingPortal().unwrap()
```
## Me.block, Me.unblock, Me.blocked
```osl norun
client.me().block("spammer").unwrap()
log client.me().blocked().unwrap()
client.me().unblock("spammer").unwrap()
```
## Me.note, Me.notes, Me.deleteNote
```osl norun
client.me().note("grace", "met at the conference").unwrap()
log client.me().notes().unwrap()
client.me().deleteNote("grace").unwrap()
```
## Me.pay, Me.transactions
```osl norun
client.me().pay("grace", 5, {note: "for lunch"}).unwrap()
for line in client.me().transactions().unwrap() (
  log line
)
```
## Me.claimDaily, Me.claimTime
```osl norun
auto claim = client.me().claimDaily()
if claim.isErr() (
  log "not yet:" client.me().claimTime().unwrap().wait_time
)
```
## Me.changePassword, Me.refreshToken
```osl norun
client.me().changePassword("old password", "new password").unwrap()
auto fresh = client.me().refreshToken("new password").unwrap()
client.useToken(fresh.token)
```
## Posts.get, Posts.find, Posts.popular, Posts.view, Posts.viewMany, Posts.limits
```osl norun
for post in client.posts().popular({limit: 5}).unwrap() (
  log post
)
log client.posts().find("osl", {limit: 10}).unwrap().len
log client.posts().get("post-id").unwrap()
client.posts().view("post-id").unwrap()
client.posts().viewMany(["first-id", "second-id"]).unwrap()
log client.posts().limits().unwrap()
```
## Posts.edit, Posts.pin, Posts.unpin, Posts.repost, Posts.unlike, Posts.scheduled
```osl norun
client.posts().edit("post-id", "Fixed a typo").unwrap()
client.posts().pin("post-id").unwrap()
client.posts().unpin("post-id").unwrap()
client.posts().repost("post-id").unwrap()
client.posts().unlike("post-id").unwrap()
log client.posts().scheduled().unwrap()
```
## Posts.bookmark, Posts.unbookmark, Posts.bookmarks
```osl norun
client.posts().bookmark("post-id").unwrap()
log client.posts().bookmarks().unwrap().len
client.posts().unbookmark("post-id").unwrap()
```
## Posts.castVote
```osl norun
// The first option in the post's poll.
client.posts().castVote("post-id", 1).unwrap()
```
## Client.friends, Friends.requests, Friends.outgoing, Friends.accept, Friends.reject, Friends.cancel, Friends.remove
```osl norun
auto friends = client.friends()
for name in friends.requests().unwrap().requests.assert(array) (
  friends.accept(name.toStr()).unwrap()
)
friends.reject("spammer").unwrap()
log friends.outgoing().unwrap()
friends.cancel("grace").unwrap()
friends.remove("linus").unwrap()
```
## Following.followers, Following.unfollow
```osl norun
log client.following().followers("ada").unwrap()
client.following().unfollow("ada").unwrap()
```
## Client.notifications, Notifications.recent, Notifications.read, Notifications.readMany, Notifications.readAll, Notifications.clear
```osl norun
auto bell = client.notifications()
for item in bell.recent().unwrap() (
  log item
)
bell.read("notification-id").unwrap()
bell.readMany(["first-id", "second-id"]).unwrap()
bell.readAll().unwrap()
bell.clear().unwrap()
```
## Client.groups, Groups.get, Groups.mine, Groups.popular, Groups.search, Groups.update, Groups.report
```osl norun
auto groups = client.groups()
log groups.popular({limit: 5}).unwrap()
log groups.search("games").unwrap()
log groups.mine().unwrap()
log groups.get("osl").unwrap()
groups.update("osl", {description: "People who write OSL"}).unwrap()
groups.report("spam").unwrap()
```
## Groups.askToJoin, Groups.joinRequests, Groups.acceptJoinRequest, Groups.declineJoinRequest, Groups.leave
```osl norun
auto groups = client.groups()
groups.askToJoin("osl", {message: "I'd like to help"}).unwrap()

// And on the other side:
log groups.joinRequests("osl").unwrap()
groups.acceptJoinRequest("osl", "request-id").unwrap()
groups.declineJoinRequest("osl", "other-request-id").unwrap()
groups.leave("osl").unwrap()
```
## Groups.invite, Groups.invites, Groups.revokeInvite, Groups.myInvites, Groups.acceptInvite, Groups.declineInvite
```osl norun
auto groups = client.groups()
groups.invite("osl", "grace").unwrap()
log groups.invites("osl").unwrap()
groups.revokeInvite("osl", "invite-id").unwrap()

log groups.myInvites().unwrap()
groups.acceptInvite("games", "invite-id").unwrap()
groups.declineInvite("spam", "invite-id").unwrap()
```
## Groups.members, Groups.memberInfo, Groups.kick, Groups.transferOwnership
```osl norun
auto groups = client.groups()
log groups.members("osl", {page: 1, search: "ada"}).unwrap()
log groups.memberInfo("osl", "user-id").unwrap()
groups.kick("osl", "user-id").unwrap()
groups.transferOwnership("osl", "user-id").unwrap()
```
## Groups.banMember, Groups.bans, Groups.checkBan, Groups.unban
```osl norun
auto groups = client.groups()
groups.banMember("osl", "user-id", {reason: "spam"}).unwrap()
log groups.bans("osl").unwrap()
log groups.checkBan("osl", "user-id").unwrap()
groups.unban("osl", "user-id").unwrap()
```
## Groups.roles, Groups.createRole, Groups.updateRole, Groups.deleteRole, Groups.assignRole, Groups.removeRole
```osl norun
auto groups = client.groups()
auto role = groups.createRole("osl", {name: "Helper"}).unwrap()
groups.updateRole("osl", role.id, {name: "Helpers"}).unwrap()
groups.assignRole("osl", "user-id", role.id).unwrap()
groups.removeRole("osl", "user-id", role.id).unwrap()
log groups.roles("osl").unwrap()
groups.deleteRole("osl", role.id).unwrap()
```
## Groups.userRoles, Groups.userPermissions, Groups.userBenefits
```osl norun
auto groups = client.groups()
log groups.userRoles("osl", "user-id").unwrap()
log groups.userPermissions("osl", "user-id").unwrap()
log groups.userBenefits("osl", "user-id").unwrap()
```
## Groups.announce, Groups.announcements, Groups.deleteAnnouncement, Groups.muteAnnouncements
```osl norun
auto groups = client.groups()
groups.announce("osl", "OSL 30", "It's out", {pingMembers: true}).unwrap()
log groups.announcements("osl").unwrap()
groups.deleteAnnouncement("osl", "announcement-id").unwrap()
groups.muteAnnouncements("osl").unwrap()
```
## Groups.createEvent, Groups.events, Groups.updateEvent, Groups.deleteEvent
```osl norun
auto groups = client.groups()
auto event = groups.createEvent("osl", {title: "Game jam"}).unwrap()
groups.updateEvent("osl", event.id, {title: "Winter game jam"}).unwrap()
log groups.events("osl").unwrap()
groups.deleteEvent("osl", event.id).unwrap()
```
## Groups.products, Groups.createProduct, Groups.deleteProduct, Groups.purchaseProduct, Groups.productOwnership, Groups.myProductSubscriptions, Groups.cancelProductSubscription
```osl norun
auto groups = client.groups()
auto product = groups.createProduct("osl", {name: "Stickers", price: 5}).unwrap()
log groups.products("osl").unwrap()

groups.purchaseProduct("osl", product.id).unwrap()
log groups.productOwnership("osl", product.id, "grace").unwrap()
log groups.myProductSubscriptions().unwrap()
groups.cancelProductSubscription("osl", product.id).unwrap()
groups.deleteProduct("osl", product.id).unwrap()
```
## Groups.tip, Groups.tips, Groups.withdrawTip, Groups.tipWithdrawals
```osl norun
auto groups = client.groups()
groups.tip("osl", 10, {note: "thank you"}).unwrap()
log groups.tips("osl").unwrap()
groups.withdrawTip("osl", 10).unwrap()
log groups.tipWithdrawals("osl", {limit: 5}).unwrap()
```
## Groups.represent, Groups.disrepresent
```osl norun
client.groups().represent("osl").unwrap()
client.groups().disrepresent("osl").unwrap()
```
## Client.keys, Keys.get, Keys.mine, Keys.buy, Keys.check, Keys.cancel
```osl norun
auto keys = client.keys()
log keys.get("key-id").unwrap()
keys.buy("key-id").unwrap()
log keys.mine().unwrap()
log keys.check("grace", "key-id").unwrap()
keys.cancel("key-id").unwrap()
```
## Keys.addUser, Keys.removeUser, Keys.revoke, Keys.rename, Keys.update
```osl norun
auto keys = client.keys()
keys.addUser("key-id", "grace").unwrap()
keys.removeUser("key-id", "grace").unwrap()
keys.revoke("key-id", "linus").unwrap()
keys.rename("key-id", "Beta access").unwrap()
keys.update("key-id", "price", 20).unwrap()
```
## Client.items, Items.get, Items.buy, Items.sell, Items.setPrice, Items.stopSelling, Items.forSale, Items.transfer, Items.update
```osl norun
auto items = client.items()
log items.forSale({limit: 10}).unwrap()
log items.get("lamp").unwrap()
items.buy("lamp").unwrap()
items.setPrice("lamp", 12).unwrap()
items.sell("lamp").unwrap()
items.stopSelling("lamp").unwrap()
items.update("lamp", {lit: true}).unwrap()
items.transfer("lamp", "grace").unwrap()
```
## Client.gifts, Gifts.get, Gifts.claim, Gifts.mine, Gifts.cancel
```osl norun
auto gifts = client.gifts()
log gifts.get("gift-code").unwrap()
gifts.claim("gift-code").unwrap()
log gifts.mine().unwrap().count
gifts.cancel("gift-id").unwrap()
```
## Client.tokens, Tokens.permissions, Tokens.active, Tokens.get, Tokens.activity, Tokens.rename, Tokens.update, Tokens.revoke
```osl norun
auto tokens = client.tokens()
log tokens.permissions().unwrap()
log tokens.active().unwrap().total
log tokens.get("token-id").unwrap()
log tokens.activity("token-id").unwrap()
tokens.rename("token-id", "My bot").unwrap()
tokens.update("token-id", {name: "My other bot"}).unwrap()
tokens.revoke("token-id").unwrap()
```
## Client.stats, Stats.users, Stats.economy, Stats.systems, Stats.topEarners, Stats.topFollowed, Stats.postActivity
```osl norun
auto stats = client.stats()
log stats.users().unwrap()
log stats.economy().unwrap()
log stats.systems().unwrap()
log stats.topEarners({limit: 3}).unwrap()
log stats.topFollowed({limit: 3}).unwrap()
log stats.postActivity().unwrap().total
```
## Client.status, Status.get, Status.setLive
```osl norun
client.status().setLive({content: "Writing docs"}).unwrap()
log client.status().get("ada").unwrap()
```
## Client.validators, Validators.generate, Validators.validate
```osl norun
// On the player's machine: proof of who they are, for your service only.
auto proof = client.validators().generate("my-game").unwrap()

// On your server, which never sees their token:
log client.validators().validate(proof.validator, "my-game").unwrap()
```
## Client.link, Link.code, Link.url, Link.status, Link.waitForToken, Link.linkCode, Link.linkedUser
```osl norun
auto link = client.link()
string code = link.code().unwrap()
log "approve this at" link.url(code)
client.useToken(link.waitForToken(code, {timeout: 120000}).unwrap())

// Or step by step, and from the side that approves:
log link.status(code).unwrap()
log link.linkedUser(code).unwrap()
link.linkCode(code).unwrap()
```
## Client.cosmetics, Cosmetics.shop, Cosmetics.get, Cosmetics.purchase, Cosmetics.mine, Cosmetics.equip, Cosmetics.unequip
```osl norun
auto wardrobe = client.cosmetics()
log wardrobe.shop({featured: true}).unwrap()
log wardrobe.get("cosmetic-id").unwrap()
wardrobe.purchase("cosmetic-id").unwrap()
wardrobe.equip("cosmetic-id").unwrap()
wardrobe.unequip("overlay").unwrap()
log wardrobe.mine().unwrap()
```
## Cosmetics.give, Cosmetics.gifts, Cosmetics.forUser, Cosmetics.forUsers, Cosmetics.overlayURL, Cosmetics.backgroundURL
```osl norun
auto wardrobe = client.cosmetics()
wardrobe.give("cosmetic-id", "grace", {note: "happy birthday"}).unwrap()
log wardrobe.gifts().unwrap()
log wardrobe.forUser("grace").unwrap()
log wardrobe.forUsers(["ada", "grace"]).unwrap()
log wardrobe.overlayURL("cosmetic-id") wardrobe.backgroundURL("cosmetic-id")
```
## Client.push, Push.vapidKeys, Push.addDevice, Push.endpoints, Push.check, Push.deleteDevice
```osl norun
auto push = client.push()
log push.vapidKeys().unwrap().public_key
push.addDevice({endpoint: "https://push.example.com/1", p256dh: "…", auth: "…"}).unwrap()
log push.endpoints().unwrap().count
log push.check("my-app", "fingerprint").unwrap()
push.deleteDevice("device-id").unwrap()
```
## Push.allowSender, Push.allowedSenders, Push.removeSender, Push.notifiableUsers, Push.sendMany, Push.log
```osl norun
auto push = client.push()
push.allowSender("grace", "my-app").unwrap()
log push.allowedSenders().unwrap()
push.removeSender("grace", "my-app").unwrap()

log push.notifiableUsers("my-app").unwrap().users
push.sendMany(["ada", "grace"], "my-app", {title: "Your turn"}).unwrap()
log push.log().unwrap().count
```
## Client.files, Files.byPath, Files.byUUID, Files.byUUIDs, Files.index, Files.pathIndex, Files.all, Files.stats, Files.usage
```osl norun
auto files = client.files()
log files.usage().unwrap()
log files.byPath("origin/notes.txt").unwrap()
log files.index().unwrap().len
log files.pathIndex().unwrap()
log files.byUUID("file-uuid").unwrap()
log files.byUUIDs(["file-uuid"]).unwrap()
log files.stats(["file-uuid"]).unwrap()
log files.all().unwrap().len
```
## Files.upload, Files.deleteAll
```osl norun
client.files().upload({updates: []}).unwrap()
// Everything, with no way back.
client.files().deleteAll().unwrap()
```
## Profiles.lookup, Profiles.supporters
```osl norun
log client.profiles().lookup("ada", {includePosts: true}).unwrap()
log client.profiles().supporters().unwrap().len
```
## Storage.get, Storage.usage, Storage.clear, Storage.clearAll
```osl norun
auto store = client.storage()
log store.get("my-app").unwrap().data
log store.usage().unwrap()
log store.clear("my-app").unwrap().cleared
store.clearAll().unwrap()
```
## Client.signing, Signing.sign, Signing.verify, Signing.identity, Signing.currentKey, Signing.lookupKey, Signing.rotate
```osl norun
auto signing = client.signing()
auto proof = signing.sign({score: 9001}).unwrap()
log signing.verify(proof, {score: 9001}).unwrap()

log signing.identity().unwrap().key_id
log signing.currentKey("ada").unwrap()
log signing.lookupKey("user-id", "key-id").unwrap()
signing.rotate().unwrap()
```
## Signing.encryptFor, Signing.encrypt, Signing.compact, Signing.decrypt
```osl norun
auto signing = client.signing()
auto sealed = signing.encryptFor("grace", {secret: "meet at noon"}).unwrap()
string text = signing.compact(sealed).unwrap()

// Only Grace's account can open it.
log signing.decrypt(text).unwrap()

// With a public key record you already have.
auto key = signing.currentKey("grace").unwrap()
log signing.encrypt(key, "hello").unwrap()
```
## Client.avatars, Avatars.uploadAvatar, Avatars.uploadBanner, Avatars.removeBanner, Avatars.removeBackground, Avatars.removeOverlay
```osl norun
auto looks = client.avatars()
looks.uploadAvatar("data:image/png;base64,…").unwrap()
looks.uploadBanner("data:image/png;base64,…").unwrap()
looks.removeBanner().unwrap()
looks.removeBackground().unwrap()
looks.removeOverlay().unwrap()
```
## Client.emojis, Emojis.mine, Emojis.upload, Emojis.add, Emojis.unsave, Emojis.url
```osl norun
auto emojis = client.emojis()
emojis.upload("party", "data:image/png;base64,…").unwrap()
emojis.add("emoji-id", "wave").unwrap()
log emojis.mine().unwrap()
log emojis.url("emoji-id")
emojis.unsave("emoji-id").unwrap()
```
## Client.trust, Trust.score, Trust.verify
```osl norun
log client.trust().score("ada").unwrap()
log client.trust().verify({username: "ada"}).unwrap()
```
## Client.accounts, Accounts.register, Accounts.verifyEmail, Accounts.requestPasswordReset, Accounts.resetPassword, Accounts.bannedCheck, Accounts.deletedCheck
```osl norun
auto accounts = client.accounts()
accounts.register({username: "ada", password: "…", email: "ada@example.com"}).unwrap()
accounts.verifyEmail("token from the email").unwrap()

accounts.requestPasswordReset("ada@example.com").unwrap()
accounts.resetPassword("token from the email", "new password").unwrap()

log accounts.bannedCheck(["ada", "spammer"]).unwrap().banned
log accounts.deletedCheck(["user-id"]).unwrap()
```
## Client.sessions, Sessions.current, Sessions.end
```osl norun
log client.sessions().current().unwrap()
client.sessions().end().unwrap()
```
## Client.ai, Ai.ask, Ai.chat
```osl norun
log client.ai().ask("Name a good first OSL project").unwrap()
log client.ai().chat([
  {role: "user", content: "My name is Ada"},
  {role: "user", content: "What's my name?"}
]).unwrap()
```
## Client.pets, Pets.catalog, Pets.purchase, Pets.mine, Pets.equip, Pets.unequip, Pets.profile
```osl norun
auto pets = client.pets()
log pets.catalog().unwrap().pets
pets.purchase("cat").unwrap()
pets.equip("cat").unwrap()
log pets.mine().unwrap()
log pets.profile("ada").unwrap()
pets.unequip().unwrap()
```
## Client.systems, Systems.users, Systems.update, Systems.badges, Systems.createBadge, Systems.updateBadge, Systems.deleteBadge, Systems.revokeBadge, Systems.updateBadgeProgress
```osl norun
auto systems = client.systems()
log systems.users("my-system").unwrap().len
systems.update("my-system", "website", "https://example.com").unwrap()

systems.createBadge("my-system", {name: "explorer", description: "Opened every app"}).unwrap()
systems.updateBadge("my-system", "explorer", {description: "Opened all ten apps"}).unwrap()
systems.updateBadgeProgress("my-system", "explorer", {ada: 7}).unwrap()
log systems.badges("my-system").unwrap()
systems.revokeBadge("my-system", "explorer", "grace").unwrap()
systems.deleteBadge("my-system", "explorer").unwrap()
```
```osl setup
import "std:rotur"

*rotur.Client client = rotur.load().unwrap()
auto socket = client.socket()
...
socket.start().unwrap()
```
## Socket.isConnected, Socket.userID, Socket.url, Socket.setURL
```osl norun
log socket.isConnected() socket.userID() socket.url()
// Your own server, while testing.
socket.setURL("ws://localhost:8080")
```
## Socket.key, Socket.keys
```osl norun
socket.on("ready", def(any message) (
  log socket.key("sys.currency")
  log socket.keys()
))
```
## Socket.rooms, Socket.listRooms, Socket.roomState, Socket.leave, Socket.sendPrivate
```osl norun
socket.on("ready", def(any message) (
  socket.join("lobby").unwrap()
  log socket.rooms()
  socket.sendPrivate("lobby", "member-id", {move: "e4"}).unwrap()
  socket.roomState("lobby").unwrap()
  socket.listRooms().unwrap()
  socket.leave("lobby").unwrap()
))
```
## Socket.setPlaying, Socket.setListening, Socket.updateStatus, Socket.addActivity, Socket.removeActivity
```osl norun
socket.on("ready", def(any message) (
  socket.updateStatus("Writing docs", {presence: "online"}).unwrap()
  socket.setPlaying("Chess").unwrap()
  socket.setListening("Music", {title: "Clair de lune", artist: "Debussy"}).unwrap()
  socket.addActivity({id: "docs", name: "OSL docs"}).unwrap()
  socket.removeActivity("docs").unwrap()
))
```
## Socket.off
```osl norun
auto hello = def(object message) (
  log message
)
socket.on("ready", hello)
socket.off("ready", hello)
```
## Socket.send, Socket.username
```osl norun
socket.on("ready", def(any message) (
  log "connected as" socket.username()
  // Any message the socket has no method for.
  socket.send({cmd: "ping"}).unwrap()
))
```
```osl setup
import "std:rotur"

*rotur.Client client = rotur.load().unwrap()
```
## Posts.following, Posts.delete
```osl norun
log client.posts().following({limit: 10}).unwrap()
client.posts().delete("post-id").unwrap()
```
## Friends.list, Friends.request
```osl norun
log client.friends().list().unwrap().friends
client.friends().request("grace").unwrap()
```
## Following.following
```osl norun
log client.following().following("ada").unwrap()
```
## Notifications.create, Notifications.delete
```osl norun
client.notifications().create("grace", "my_app_turn", {data: {game: "chess"}}).unwrap()
client.notifications().delete("notification-id").unwrap()
```
## Keys.create, Keys.delete
```osl norun
auto key = client.keys().create("Beta access", {price: 10, description: "Try it early"}).unwrap()
log key
client.keys().delete("key-id").unwrap()
```
## Items.create, Items.list, Items.delete
```osl norun
client.items().create({name: "lamp", description: "It glows", price: 5}).unwrap()
log client.items().list("ada").unwrap()
client.items().delete("lamp").unwrap()
```
## Gifts.create
```osl norun
auto gift = client.gifts().create(5, {note: "Enjoy", expiresIn: 7 * 24 * 60 * 60 * 1000}).unwrap()
log gift
```
## Tokens.create, Tokens.list, Tokens.delete
```osl norun
// A token that can only do what your bot needs.
log client.tokens().create("My bot", ["posts:create"]).unwrap()
log client.tokens().list().unwrap().total
client.tokens().delete("token-id").unwrap()
```
## Groups.create, Groups.join, Groups.delete
```osl norun
client.groups().create("osl", "OSL", {description: "People who write OSL", public: true}).unwrap()
client.groups().join("games").unwrap()
client.groups().delete("osl").unwrap()
```
## Push.send
```osl norun
client.push().send("grace", "my-app", {title: "Your turn", body: "Ada moved a knight"}).unwrap()
```
## Profiles.delete
```osl norun
// Your own account, for good.
client.profiles().delete("ada").unwrap()
```
## Storage.list
```osl norun
log client.storage().list().unwrap().ids
```
## Emojis.delete
```osl norun
client.emojis().delete("emoji-id").unwrap()
```
## Sessions.start
```osl norun
client.sessions().start().unwrap()
```
## Systems.list
```osl norun
log client.systems().list().unwrap()
```
## Signing.certificate, Signing.certify, Signing.identify
```osl norun
auto signing = client.signing()
log signing.certificate().unwrap().expires_at
auto proof = signing.certify("hello").unwrap()
log signing.identify(proof, "hello").unwrap()
```
