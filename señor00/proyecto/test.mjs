import validator from 'gltf-validator'
import fs from 'node:fs'
const f = fs.readFileSync(process.argv[2] || '../Senor00.glb')
const obj = JSON.parse(f.toString('utf8', 20, 20 + f.readUInt32LE(12)))
const { info, issues } = await validator.validateBytes(new Uint8Array(f))
console.log({
  errors: issues.numErrors,
  warnings: issues.numWarnings,
  triangles: info.totalTriangleCount,
  materials: info.materialCount,
  clips: obj.animations.map((a) => a.name),
})
if (issues.numErrors || issues.numWarnings || obj.animations.length !== 17) process.exitCode = 1
