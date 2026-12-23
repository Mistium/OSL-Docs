```osl setup
import "std:img"

*img.Image pic = img.new(40, 30, {fill: "#2f6feb"})
```
## Image.blur, Image.sharpen, Image.pixelate
```osl
auto soft = pic.blur(4)
auto crisp = pic.sharpen(0.8)
auto blocky = pic.pixelate(8)
log soft.width() crisp.width() blocky.width()
```
## Image.contrast, Image.saturate, Image.hueRotate, Image.grayscale
```osl
log pic.contrast(1.5).pixel(1, 1)
log pic.saturate(2).pixel(1, 1)
log pic.hueRotate(120).pixel(1, 1)
log pic.grayscale().pixel(1, 1)
```
## Image.opacity
```osl
log pic.opacity(0.5).pixel(1, 1)
```
## Image.clone
```osl
auto copy = pic.clone()
copy.fill("red")
log pic.pixel(1, 1) copy.pixel(1, 1)
```
## Image.fill
```osl
pic.fill("orange")
log pic.pixel(20, 15)
```
## Image.size
```osl
auto size = pic.size()
log size.width size.height
```
## Image.flipY
```osl
pic.setPixel(1, 1, "red")
log pic.flipY().pixel(1, 30)
```
## Image.orient
```osl
// Orientation 6 is a phone held upright, so width and height swap.
auto upright = pic.orient(6)
log upright.width() upright.height()
```
## Image.ellipse
```osl
pic.ellipse({x: 20, y: 15}, {x: 18, y: 8}, {fill: "white"})
log pic.pixel(20, 15)
```
## Image.polyline
```osl
pic.polyline([{x: 1, y: 30}, {x: 20, y: 5}, {x: 40, y: 30}], {color: "white", lineWidth: 3})
```
## pattern
```osl
auto tile = img.new(4, 4, {fill: "white"})
tile.setPixel(1, 1, "black")
pic.rectangle({x: 1, y: 1, width: 40, height: 30}, {fill: img.pattern(tile)})
log pic.pixel(5, 5) pic.pixel(6, 6)
```
## radialGradient
```osl
auto glow = img.radialGradient({x: 20, y: 15}, 15, ["white", "black"])
pic.rectangle({x: 1, y: 1, width: 40, height: 30}, {fill: glow})
log glow.colorAt(0) glow.colorAt(1)
```
## decodeFont
```osl norun
import "std:fs"

// From bytes, such as a font that came from the web.
byte[] data = fs.readFileBytes("Poppins-Bold.ttf").unwrap()
auto font = img.decodeFont(data).unwrap()
pic.text("Hi", {x: 5, y: 5}, {font: font, size: 18, color: "white"})
```
## decodeFontFile, Font.name
```osl norun
auto font = img.decodeFontFile("Poppins-Bold.ttf").unwrap()
log font.name()
pic.text("Hi", {x: 5, y: 5}, {font: font, size: 18, color: "white"})
```
## Path.rect, Path.ellipse, Path.clone
```osl
auto badge = img.path()
  .rect({x: 2, y: 2, width: 36, height: 26}, {radius: 6})
  .ellipse({x: 20, y: 15}, {x: 6, y: 6})
pic.drawPath(badge.clone(), {fill: "white"})
log pic.pixel(4, 15)
```
## Path.arc, Path.arcTo
```osl
auto corner = img.path().moveTo({x: 5, y: 25}).arcTo({x: 5, y: 5}, {x: 25, y: 5}, 10)
corner.arc({x: 25, y: 15}, 10)
pic.drawPath(corner, {stroke: "white", lineWidth: 2})
```
## Path.quadTo, Path.cubicTo
```osl
auto wave = img.path().moveTo({x: 2, y: 15})
wave.quadTo({x: 11, y: 2}, {x: 20, y: 15})
wave.cubicTo({x: 26, y: 28}, {x: 32, y: 28}, {x: 38, y: 15})
pic.drawPath(wave, {stroke: "white", lineWidth: 2})
```
## Path.translate, Path.scale
```osl
auto mark = img.path().rect({x: 1, y: 1, width: 4, height: 4})
mark.scale(3, 3).translate(10, 5)
pic.drawPath(mark, {fill: "white"})
log pic.pixel(15, 10)
```
## Image.bounds
```osl
auto area = pic.bounds()
log area.x area.y area.width area.height
```
## Image.close
```osl
// Big images are worth freeing as soon as you've finished with them.
pic.close()
```
## Path.circle, Path.rotate
```osl
auto badge = img.path().circle({x: 20, y: 15}, 10)
pic.drawPath(badge, {fill: "white"})

auto diamond = img.path().rect({x: 16, y: 11, width: 9, height: 9})
diamond.rotate(45, {center: {x: 20, y: 15}})
pic.drawPath(diamond, {fill: "orange"})
log pic.pixel(20, 15)
```
```osl setup
import "std:img"
```
## Image.setPixels
```osl
auto tiny = img.new(2, 1)
tiny.setPixels([255, 0, 0, 255, 0, 0, 255, 255])
log tiny.pixel(1, 1) tiny.pixel(2, 1)
```
## Image.colorProfile, Image.setColorProfile
```osl norun
auto photo = img.decodeFile("photo.jpg").unwrap()
auto edited = img.new(photo.width(), photo.height())
// Keep the colours looking the way the camera meant.
edited.setColorProfile(photo.colorProfile() ?? [])
```
## frames
```osl norun
import "std:fs"

byte[] data = fs.readFileBytes("dance.gif").unwrap()
for frame in img.frames(data).unwrap() (
  log "frame" frame.index() frame.width() frame.height()
)
```
## framesFile, Image.delay, Image.index
```osl norun
for frame in img.framesFile("dance.gif").unwrap() (
  log "frame" frame.index() "for" frame.delay() "ms"
  frame.save("frame-" ++ frame.index().toStr() ++ ".png").unwrap()
)
```
## rgb, rgba, Color.withAlpha
```osl
auto red = img.rgb(255, 0, 0)
log red
log red.withAlpha(128)
log img.rgba(0, 0, 0, 0)
```
## Color.r, Color.g, Color.b, Color.a
```osl
auto teal = img.rgba(0, 128, 128, 200)
log teal.r() teal.g() teal.b() teal.a()
```
