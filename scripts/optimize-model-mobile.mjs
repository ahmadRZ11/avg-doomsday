/**
 * Builds the phone-weight model, public/models/doctor-doom-mobile.glb, from the source GLB.
 *
 * Same geometry as the desktop file, but every texture is capped at 1024px and the clearcoat and
 * specular layers are dropped. That removes their textures and swaps the physical shader for the
 * cheaper standard one, which is what phones struggle with. Run: npm run optimize:model
 */
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, textureCompress } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

const SOURCE = "src/assets/victor_von_doom.glb";
const TARGET = "public/models/doctor-doom-mobile.glb";
const DROP = new Set(["KHR_materials_clearcoat", "KHR_materials_specular"]);

await MeshoptDecoder.ready;
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });

const doc = await io.read(SOURCE);
for (const extension of doc.getRoot().listExtensionsUsed()) {
  if (DROP.has(extension.extensionName)) extension.dispose();
}

await doc.transform(
  dedup(),
  prune(),
  textureCompress({ encoder: sharp, targetFormat: "webp", resize: [1024, 1024], quality: 75 }),
  meshopt({ encoder: MeshoptEncoder, level: "high" }),
);
await io.write(TARGET, doc);
console.log(`Wrote ${TARGET}`);
