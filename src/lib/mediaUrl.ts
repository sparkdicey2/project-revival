// Keep asset pointers immutable; external hosts do not serve Lovable's asset path.
export function mediaUrl(url: string): string {
  return url.startsWith('/__l5e/assets-v1/')
    ? `${import.meta.env['VITE_FITFLOW_MEDIA_ORIGIN'] || 'https://sparky-fitflow.lovable.app'}${url}`
    : url;
}