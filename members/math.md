## abs
```osl
log math.abs(-4.5)
```
## acos, asin, atan
```osl
// They give radians; math.degrees turns them into degrees.
log math.degrees(math.acos(0))
log math.degrees(math.asin(1))
log math.degrees(math.atan(1))
```
## bits, fromBits
```osl
int bits = math.bits(1.5)
log bits
log math.fromBits(bits)
```
## correlation
```osl
number[] hours = [1, 2, 3, 4]
number[] marks = [52, 60, 71, 80]
log math.correlation(hours, marks).unwrap()
```
## covariance
```osl
log math.covariance([1, 2, 3, 4], [2, 4, 6, 8]).unwrap()
```
## exp
```osl
log math.exp(1)
```
## fma
```osl
log math.fma(2, 3, 4)
```
## fround
```osl
log math.fround(0.1)
```
## geometricMean
```osl
// Average growth over three years: 10%, 50%, then 20%.
log math.geometricMean([1.1, 1.5, 1.2]).unwrap()
```
## harmonicMean
```osl
// Average speed there at 60 and back at 40.
log math.harmonicMean([60, 40]).unwrap()
```
## isInfinite
```osl
log math.isInfinite(math.log(0))
log math.isInfinite(12)
```
## ldexp
```osl
log math.ldexp(3, 4)
```
## log, log2, log10
```osl
log math.log(10)
log math.log2(1024)
log math.log10(1000)
```
## min, max
```osl
log math.min(3, 8) math.max(3, 8)
```
## quantile
```osl
log math.quantile([10, 20, 30, 40, 50], 0.9).unwrap()
```
## tan
```osl
log math.tan(math.radians(45))
```
## sinh, cosh, tanh
```osl
log math.sinh(1)
log math.cosh(1)
log math.tanh(1)
```
