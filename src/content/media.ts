/**
 * Swappable 3D model and video slots.
 * Leave a value empty ("") to use the built-in low-poly placeholder.
 * Paths are relative to /public, e.g. "models/ranakpur.glb" or "videos/arrival.mp4".
 */
export const media = {
  models: {
    /** Replaces the placeholder Jain shikhar (arrival, ascent and threshold). GLB/GLTF, ~1 unit = 1 m, base at y=0, facing +Z. */
    shikhar: "",
    /** Optional uniform scale and vertical offset for the supplied shikhar model. */
    shikharScale: 1,
    shikharYOffset: 0,
    /** Replaces the venue diorama centrepiece. */
    venue: "",
  },
  videos: {
    /** Plays as a soft backdrop behind the opening sky. MP4/WebM, muted, looping. */
    opening: "",
    /** Plays on a framed screen behind the shikhar on arrival. */
    arrival: "",
  },
};
