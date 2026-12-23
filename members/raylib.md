```osl setup
import "std:raylib"

raylib.runWindow(def(ms) (
  ...
), {width: 800, height: 450}).unwrap()
```
## blend
```osl norun
raylib.blend("additive", def() (
  raylib.circle({x: 200, y: 200}, 80, "red")
  raylib.circle({x: 260, y: 200}, 80, "blue")
))
```
## isKeyPressed, isKeyReleased
```osl norun
if raylib.isKeyPressed("space") (
  log "jump"
)
if raylib.isKeyReleased("space") (
  log "let go"
)
```
## isMouseDown, isMouseReleased
```osl norun
if raylib.isMouseDown("left") (
  raylib.circle(raylib.mousePosition(), 12, "orange")
)
if raylib.isMouseReleased("left") (
  log "dropped"
)
```
## setMousePosition, disableCursor, enableCursor, isCursorHidden
```osl norun
if raylib.isKeyPressed("tab") (
  if raylib.isCursorHidden() (
    raylib.enableCursor()
    raylib.setMousePosition(400, 225)
  ) else (
    raylib.disableCursor()
  )
)
```
## fps, elapsed, frameDuration, setTargetFPS
```osl norun
raylib.setTargetFPS(60)
raylib.text(raylib.fps().toStr() ++ " fps", {x: 10, y: 10}, {size: 20, color: "white"})
log raylib.elapsed() raylib.frameDuration()
```
## screenSize, dpiScale, isWindowReady
```osl norun
auto size = raylib.screenSize()
raylib.circle({x: size.width / 2, y: size.height / 2}, 40, "orange")
log raylib.dpiScale() raylib.isWindowReady()
```
## setWindowSize, setWindowTitle
```osl norun
raylib.setWindowTitle("Level 2")
raylib.setWindowSize(1024, 576)
```
## screenshot, takeScreenshot
```osl norun
if raylib.isKeyPressed("p") (
  raylib.takeScreenshot("shot.png").unwrap()
  // Or keep it in memory and work on it with std:img.
  auto small = raylib.screenshot().unwrap().grayscale()
  small.save("grey.png").unwrap()
)
```
## measureText, textHeight
```osl norun
string title = "Game over"
number left = (800 - raylib.measureText(title, 48)) / 2
raylib.text(title, {x: left, y: 120}, {size: 48, color: "white"})
raylib.text("Space to retry", {x: left, y: 120 + raylib.textHeight(48)}, {size: 24, color: "gray"})
```
## pixel, smoothLine, smoothLines
```osl norun
raylib.pixel({x: 10, y: 10}, "white")
raylib.smoothLines(def() (
  raylib.smoothLine({x: 40, y: 40}, {x: 300, y: 180}, "orange", {thickness: 4})
)).unwrap()
```
```osl setup
import "std:raylib"

...
```
## isPointInCircle
```osl
auto button = {x: 100, y: 100, radius: 30}
log raylib.isPointInCircle(raylib.vec(110, 90), button)
log raylib.isPointInCircle(raylib.vec(10, 10), button)
```
## on, off
```osl norun
auto resized = def() (
  log raylib.screenSize()
)
raylib.on("resize", resized)
raylib.off("resize", resized)
```
## setGPUPreference, gpuPreference
```osl norun
// Before the window opens.
raylib.setGPUPreference("discrete")
log raylib.gpuPreference()
```
```osl setup
import "std:raylib"

raylib.initWindow(800, 450, "Demo", {fps: 60}).unwrap()
...
raylib.closeWindow()
```
## useFont
```osl norun
raylib.useFont("Poppins-Bold.ttf", 48).unwrap()
```
## loadSVG, loadSVGCanvas, Image.toTexture, Image.close, Image.isClosed
```osl norun
auto drawing = raylib.loadSVG("logo.svg", 2).unwrap()
auto logo = drawing.toTexture().unwrap()
drawing.close()
log drawing.isClosed() logo.width()

// Drawn the way a web page's canvas would.
auto exact = raylib.loadSVGCanvas("logo.svg", 2).unwrap()
log exact.width()
```
## Image.pixels
```osl norun
auto drawing = raylib.loadSVG("logo.svg", 2).unwrap()
// One number for each pixel, such as 0xff8800ff.
log drawing.pixels()[1]
```
## textureFromImage
```osl norun
import "std:img"

auto tile = img.new(16, 16, {fill: "orange"})
auto texture = raylib.textureFromImage(tile).unwrap()
log texture.width()
```
## Texture.setWrap, Texture.close, Texture.isClosed
```osl norun
auto grass = raylib.loadTexture("grass.png").unwrap()
grass.setWrap("repeat").unwrap()
grass.close()
log grass.isClosed()
```
## renderTexture, RenderTexture.texture, RenderTexture.close, RenderTexture.isClosed
```osl norun
auto radar = raylib.renderTexture(200, 200).unwrap()
radar.use(def() (
  raylib.clear("#181825")
  raylib.circle({x: 100, y: 100}, 60, "orange")
))
log radar.texture().isClosed()
radar.close()
log radar.isClosed()
```
## compileShader
```osl norun
auto tint = raylib.compileShader(`
#version 330
out vec4 colour;
void main() { colour = vec4(1.0, 0.6, 0.2, 1.0); }
`).unwrap()
raylib.draw(def() (
  tint.drawFullscreen().unwrap()
))
```
## compileShaderFile, Shader.setUniform, Shader.hasUniform, Shader.drawRect, Shader.drawFullscreen, Shader.close, Shader.isClosed
```osl norun
auto glow = raylib.compileShaderFile("glow.fs").unwrap()
if glow.hasUniform("time") (
  glow.setUniform("time", raylib.elapsed() / 1000).unwrap()
)
raylib.draw(def() (
  glow.drawFullscreen().unwrap()
  glow.drawRect({x: 20, y: 20, width: 200, height: 100})
))
glow.close()
log glow.isClosed()
```
## Camera2D.target, Camera2D.setTarget, Camera2D.offset, Camera2D.setOffset, Camera2D.rotation, Camera2D.setRotation
```osl norun
auto view = raylib.camera2D()
// Keep the player in the middle of the window.
view.setTarget({x: 1200, y: 340})
view.setOffset({x: 400, y: 225})
view.setRotation(5)
log view.target() view.offset() view.rotation()
```
## Camera.position, Camera.setPosition, Camera.target, Camera.setTarget, Camera.centerRay, Camera.screenRay
```osl norun
auto eye = raylib.camera()
eye.setPosition({x: 0, y: 4, z: 10}).unwrap()
eye.setTarget({x: 0, y: 0, z: 0}).unwrap()
log eye.position() eye.target()

log eye.centerRay()
log eye.screenRay(raylib.mousePosition())
```
## cylinder, line3D, plane, Texture.drawBillboard
```osl norun
auto eye = raylib.camera({position: {x: 0, y: 6, z: 12}, target: {x: 0, y: 0, z: 0}})
auto tree = raylib.loadTexture("tree.png").unwrap()
raylib.draw(def() (
  eye.use(def() (
    raylib.plane({x: 0, y: 0, z: 0}, {x: 20, z: 20}, "darkgreen")
    raylib.cylinder({x: 0, y: 0, z: 0}, {x: 0, y: 3, z: 0}, "brown", {radius: 0.5})
    raylib.line3D({x: 0, y: 3, z: 0}, {x: 4, y: 0, z: 0}, "white")
    tree.drawBillboard(eye, {x: 3, y: 1, z: 0}, {size: 2})
  ))
))
```
## Texture.width, Texture.height
```osl norun
auto logo = raylib.loadTexture("logo.png").unwrap()
log logo.width() logo.height()
```
## Image.save
```osl norun
raylib.loadSVG("logo.svg", 4).unwrap().save("logo.png").unwrap()
```
## Shader.use
```osl norun
auto wave = raylib.compileShaderFile("wave.fs").unwrap()
raylib.draw(def() (
  wave.use(def() (
    raylib.rectangle({x: 20, y: 20, width: 300, height: 200}, "white")
  ))
))
```
## RenderTexture.use, RenderTexture.drawAt, RenderTexture.width, RenderTexture.height
```osl norun
auto radar = raylib.renderTexture(200, 200).unwrap()
raylib.draw(def() (
  radar.use(def() (
    raylib.circle({x: 100, y: 100}, 60, "orange")
  ))
  radar.drawAt({x: 580, y: 20})
))
log radar.width() radar.height()
```
## RenderTexture.save, RenderTexture.toImage
```osl norun
auto radar = raylib.renderTexture(200, 200).unwrap()
radar.save("radar.png").unwrap()
radar.toImage().resize(50, 50).save("small.png").unwrap()
```
```osl setup
import "std:raylib"
```
## mouseDelta, mouseWheel
```osl norun
number zoom = 1

raylib.runWindow(def(ms) (
  zoom += raylib.mouseWheel() * 0.1
  auto moved = raylib.mouseDelta()
  log moved.x moved.y zoom
), {width: 800, height: 450}).unwrap()
```
## nextChar, nextKey
```osl norun
string typed = ""

raylib.runWindow(def(ms) (
  string? letter = raylib.nextChar()
  while letter != null (
    typed ++= letter
    letter = raylib.nextChar()
  )
  if raylib.nextKey() == "enter" (
    log typed
  )
), {width: 800, height: 450}).unwrap()
```
