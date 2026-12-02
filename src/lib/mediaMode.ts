// The build configuration detects whether the optional sprite files are present.
// The source-only distribution uses the existing geometric canvas renderers.
export const MEDIA_ENABLED = process.env.NEXT_PUBLIC_MEDIA_ENABLED !== 'false';
