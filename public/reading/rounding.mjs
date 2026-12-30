// Synthetic inputs only. Recheck in Node.js without packages or network access.
import assert from 'node:assert/strict'

const ratings = [[80,80,80,80], [80,80,80,80], [80.1,80.5,84,80]]
const parts = [30, 25, 25, 20]
const weights = [3333, 3333, 3333]

const score = ratings.map(row => row.reduce((sum,x,i) => sum + x * (parts[i]/100),0))
const total = score.reduce((s,n,i) => s + n * (weights[i]/10000),0)
const sum = weights.reduce((s,n) => s + n/10000,0)
console.log('Literal', (80.385).toPrecision(20), (80.385).toFixed(2))
console.log('Number', (total/sum).toPrecision(20), (total/sum).toFixed(2))

// Exact integer reference. Non-negative scores, at most two decimal places.
// Express the final mark as numerator/denominator in hundredths of a point.
const numerator = ratings.reduce((total,row,i) => total + BigInt(weights[i]) *
  row.reduce((sum,x,d) => sum + BigInt(Math.round(x*100)) * BigInt(parts[d]),0n),0n)
const denominator = 100n * weights.reduce((s,n) => s+BigInt(n),0n)
const cents = (2n*numerator + denominator)/(2n*denominator)
console.log('Round once', Number(cents)/100)
assert.equal((total/sum).toFixed(2),'80.38')
assert.equal(cents,8039n)


// A second fixture distinguishes rounding per judge from rounding the final mean.
// Work in thousandths. [80,80.1,80,80] -> 80025, [80,80.2,80,80] -> 80050.
const subtotal = [80025, 80025, 80050]
const roundOnce = Math.round(subtotal.reduce((a,b)=>a+b,0) / 30) / 100
const roundTwice = Math.round(subtotal.reduce((a,b)=>a + Math.round(b/10),0) / 3) / 100
assert.equal(roundOnce, 80.03)
assert.equal(roundTwice,80.04)
console.log('Final vs intermediate rounding',roundOnce,roundTwice)
