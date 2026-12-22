## fetch
```osl norun
auto chime = sound.fetch("https://example.com/chime.ogg").unwrap()
chime.play().unwrap()
```
## isReady, setGlobalVolume, close
```osl norun
if !sound.isReady() (
  log "no speakers here"
)
sound.setGlobalVolume(0.3)
// When the program has finished with sound altogether.
sound.close()
```
## globalVolume
```osl norun
sound.setGlobalVolume(0.3)
log sound.globalVolume()
```
```osl setup
import "std:sound"

*sound.Sound song = sound.decodeFile("song.mp3").unwrap()
```
## Sound.pause, Sound.resume
```osl norun
import "std:thread"

song.play().unwrap()
thread.sleep(2000)
song.pause()
thread.sleep(1000)
song.resume()
```
## Sound.close, Sound.isClosed
```osl norun
song.close()
log song.isClosed()
```
