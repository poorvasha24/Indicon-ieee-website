# Botanical Foliage & High-Contrast Book Typography Upgrade

This plan introduces two focused visual upgrades to the existing 3D IEEE Education Society Library Alcove while keeping the carved oak bookshelf, stone abbey architecture, camera framing, volumetric lighting, interactive book selection/opening transitions, and book positions completely unchanged.

## User Review & Critical Decisions

> [!IMPORTANT]
> All core parameters from your brief are locked into this plan with no changes to scene layout, camera framing, or interactive flows. Review the material and texture choices below before approving execution.

- **Scope Preservation**: Keep the exact carved oak cabinet, stone vaulted abbey, god-rays, dust motes, lighting rig, interactive click-to-focus/open sequences, and six book placements (`2021`–`2026`) untouched.
- **Botanical Cutout & Shadow Strategy**: Use custom Canvas2D RGBA textures (`alphaTest: 0.5`, `DoubleSide`) paired with curved 3D card/frond geometries and custom depth shadow materials so every ivy leaf, serrated fern frond, and woodland blossom casts realistic leaf-shaped shadows onto the oak shelves and stone pillars.
- **Gold Foil Legibility & Glare Control**: Apply a thick `#0B0908` outline and soft black drop shadow beneath bright `#FFD700` / `#F5C84C` metallic gold lettering on both spines and front covers, paired with calibrated satin-gold roughness and non-metallic dark outline masks so light glare never washes out the years.

---

## 1. Overview & Core Concept

- **What It Does**: Replaces the simplified geometric leaf and flower shapes around the bookshelf and pillars with lush, three-dimensional botanical ivy vines, clustered dark-forest-green ferns, and delicate white woodland flowers, while upgrading the gold year embossing on every volume (`2021`–`2026`) for immediate readability at both shelf and close-up distances.
- **Target Audience / Context**: Visitors exploring the interactive IEEE Education Society archive library who expect museum-grade material realism and clear visual identification of every volume regardless of leather color or lighting angle.
- **Key Value**: Eliminates flat pale-green foliage artifacts and low-contrast gold numerals against mid-tone green (`2022`), warm brown (`2024`), and teal (`2026`) leather bindings without altering spatial balance or performance.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. On initial load, visitors see the identical abbey alcove framing and warm god-ray beams, now framed by textured climbing ivy hugging the left and right stone pillars, dense arched fern clusters tucked into the four shelf corners, and draping ivy vines with tiny white blossoms along the oak shelf edges.
  2. Scanning the upper (`2021`, `2022`, `2023`) and lower (`2024`, `2025`, `2026`) shelves immediately reveals bold, high-contrast gold spine numerals sharply separated from every leather tone by crisp dark charcoal outlines.
  3. Clicking any volume brings it forward with its enlarged, dark-outlined metallic gold front-cover year clearly legible under the warm spotlight, followed seamlessly by the existing cover-hinge, golden burst, and archival digest overlay.
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Tactile antique library realism — deep woodland botanicals against weathered oak and stone, paired with high-relief gilded bookbinding.
  - *Color Palette & Mood*: Deep forest greens (`HSL 0.29–0.36`, low-to-medium lightness `0.09–0.21`) for ivy and fern fronds, warm ivory-white petals (`#FAF6E8`) with soft golden centers for woodland blossoms, dark charcoal outlines (`#0B0908`), and satin-bright gold leaf (`#FFD700` / `#F5C84C`) over the six crimson, sage-green, navy, chestnut-brown, plum, and teal bindings.
  - *Typography & Hierarchy*: Retain the established `Cinzel` classical serif for spine and cover year embossing, increasing size and weight slightly (`800` bold) with a clean `8px` dark stroke (`lineJoin: 'round'`) and `10px` dark drop shadow prior to the gold leaf gradient fill.
- **Botanical Detail & Spatial Placement**:
  - Individual veined ivy leaves rendered with curved midrib geometry (arched tip and folded V-camber) along trailing shelf-edge stems and thin helical stems clinging tightly (`0.02–0.04` offset) to the cylindrical stone pillars.
  - Multi-frond small ferns assembled from arching serrated fronds in radial rosettes around the left and right corners of both shelf tiers.
  - Delicate 5-petal white woodland flowers with subtly cupped geometry scattered sparingly along trailing vines.

---

## 3. Key Product Decisions & Trade-Offs

- **Alpha-Cutout Curved Meshes vs. Flat `ShapeGeometry`**:
  - *Chosen Approach*: Procedural high-resolution Canvas2D textures (`alphaTest: 0.5`, `DoubleSide`, `SRGBColorSpace` color + linear roughness/bump maps) mapped onto subtly curved, subdivided 3D leaf and fern frond geometries, paired with `InstancedMesh` and cutout `customDepthMaterial`.
  - *Why*: Captures fine serrations, midribs, and leaf venation impossible with low-poly extruded shapes while keeping GPU draw calls minimal and preserving leaf-shaped shadows.
  - *Alternatives Considered*: High-polygon individual leaflet meshes per frond, which would multiply triangle count without capturing fine vein/surface sheen textures.
- **Satin-Calibrated Gold Foil & Outlined Masking**:
  - *Chosen Approach*: Draw the `#0B0908` outline and dark shadow in the color map while keeping the outline zero-metalness and matte-rough in the PBR data maps, and raise the gold fill's roughness (`~0.35–0.42`) with slightly moderated metalness (`~0.78–0.82`).
  - *Why*: Prevents specular highlight clipping under the overhead spotlight and focus light, ensuring the bright `#FFD700` / `#F5C84C` numerals stay legible from every viewing angle—especially on green (`2022`), brown (`2024`), and teal (`2026`) covers.
  - *Alternatives Considered*: Simply boosting emissive brightness on the text, which would look unnaturally self-lit on the closed shelf instead of behaving like genuine metallic gold leaf.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

```
┌────────────────────────────────────────────────────────────────────┐
│                     Procedural Texture Generator                   │
│  ┌──────────────────────────────┐  ┌────────────────────────────┐  │
│  │ Botanical Texture Maps       │  │ Book Binding Texture Sets  │  │
│  │ • Ivy Leaf (RGBA + Rough/Bmp)│  │ • Cover & Spine Color Maps │  │
│  │ • Fern Frond (RGBA + Rgh/Bmp)│  │   (#0B0908 stroke + shadow │  │
│  │ • Woodland Flower (RGBA)     │  │    + #FFD700/#F5C84C gold) │  │
│  └──────────────┬───────────────┘  │ • Calibrated Metal/Rough   │  │
│                 │                  └──────────────┬─────────────┘  │
└─────────────────┼─────────────────────────────────┼────────────────┘
                  ▼                                 ▼
┌────────────────────────────────────────────────────────────────────┐
│                        3D Library Alcove Scene                     │
│  ┌──────────────────────────────┐  ┌────────────────────────────┐  │
│  │ Instanced Botanical Rig      │  │ Six Interactive Volumes    │  │
│  │ • Curved Leaf & Frond Geo    │  │ • Balanced Gold PBR Mats   │  │
│  │ • AlphaTest 0.5 + DepthMat   │  │ • Unchanged Shelf Poses &  │  │
│  │ • Pillar Stems & Shelf Ferns │  │   Click/Open Animations    │  │
│  └──────────────────────────────┘  └────────────────────────────┘  │
│           (Abbey Stone, Oak Cabinet, Lighting & Camera Fixed)      │
└────────────────────────────────────────────────────────────────────┘
```

- **Botanical Geometry & Instancing**: Replace the single flat `ShapeGeometry` with three dedicated procedural geometries—a gently folded, tip-drooping ivy leaf blade, a segmented arched fern frond, and a slightly cupped flower blossom—driven by three `InstancedMesh` pools with `instanceColor` variation in deep forest greens and subtle scale jitter.
- **Pillar-Hugging Stems & Cutout Shadows**: Refine the left and right stone pillar vine curves so stems wrap tightly around each cylinder's front-facing radius, enabling `castShadow` and `receiveShadow` on foliage with alpha-tested `MeshDepthMaterial` so leaves cast crisp dappled shadows on GPU renderers without changing `isSoftwareGl` scene contents.
- **Book Typography & PBR Calibration**: Update both front-cover center embossing and spine typography routines to stroke `#0B0908` (`lineWidth: 8–10`, `lineJoin: 'round'`) with `shadowBlur: 10` (`rgba(0,0,0,0.9)`) before rendering the metallic `#FFD700`–`#F5C84C` fill, while keeping outline pixels matte (`roughness ~0.82`, `metalness 0`) and gold leaf satin-metallic (`roughness ~0.36`, `metalness ~0.80`).
