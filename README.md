# VEX Assets

Search a compact index, then fetch just the needed model, sound, material or cutout. Use Node.js 20 or later. No package installation or API key is needed.

    node fetch.mjs search car
    node fetch.mjs search tree model
    node fetch.mjs get car project
    node fetch.mjs get autumn-tree project
    node fetch.mjs get 001-C340-01 project
    node fetch.mjs get rock project
    node fetch.mjs get asphalt project

Download [fetch.mjs](fetch.mjs) and [index.json](index.json) into one directory. The command retrieves only matching compressed blocks and verifies the output SHA-256. A full checkout also works offline. Run `node fetch.mjs verify` only in a full checkout to test every entry.

| Collection | Files | Notes |
|---|---:|---|
| Inkframe | 325 | Static GLB models. Inspect dimensions and rig moving parts. |
| SceneAssets | 596 | Transparent PNG study layers, including partial crops, textures and overlays. Inspect edges and source rights. |
| Footsteps | 12 | Ogg audio |
| Asphalt | 6 | Material maps |
| Rock 07 | 5 | glTF, binary and textures. Fetch together. |

## Attribution and file format

Read [model credits](catalog.csv), [license notices](licenses/) and [extra sources](extras/catalog.csv). Retain the applicable MIT and CC BY notices, author, source and changes. Scene layers are creator-supplied studies with individual source links. No blanket license for third-party footage, subjects or commercial material is implied. Source videos and research archives are excluded.

Each index record has an ID, output path, bytes, SHA-256 and an ordered parts list. Each tuple gives pack number, byte offset and length. Read those spans from packs/NNN.bin, concatenate, inflate once with zlib and verify the digest. Never execute downloaded assets.
