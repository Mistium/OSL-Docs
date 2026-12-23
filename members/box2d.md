```osl setup
import "std:box2d"

auto world = box2d.new()
```
## World.setGravity
```osl
world.setGravity({x: 0, y: 1.6}).unwrap()
log world.gravity()
```
## Body.addPolygon
```osl
auto ramp = world.createBody({position: {x: 0, y: 5}})
ramp.addPolygon([{x: 0, y: 0}, {x: 6, y: 0}, {x: 6, y: -3}], {friction: 0.2}).unwrap()
```
## Body.applyForce
```osl
auto rocket = world.createBody({type: "dynamic"})
rocket.addBox(1, 2).unwrap()
rocket.applyForce({x: 0, y: -200}).unwrap()
world.advance(1000 / 60).unwrap()
log rocket.linearVelocity().y < 0
```
## Body.destroy
```osl
auto crate = world.createBody({type: "dynamic"})
log world.bodyCount()
crate.destroy()
log world.bodyCount()
```
