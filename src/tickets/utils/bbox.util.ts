export function parseBbox(bbox: string) {
  if (!bbox) {
    throw new Error('bbox is required');
  }

  const parts = bbox.split(',');

  if (parts.length !== 4) {
    throw new Error(
      'Invalid bbox format. Expected: minLng,minLat,maxLng,maxLat',
    );
  }

  const minLng = Number(parts[0]);
  const minLat = Number(parts[1]);
  const maxLng = Number(parts[2]);
  const maxLat = Number(parts[3]);

  // Validate numeric values
  if ([minLng, minLat, maxLng, maxLat].some((v) => isNaN(v))) {
    throw new Error('bbox values must be valid numbers');
  }

  // Validate logical correctness
  if (minLng >= maxLng) {
    throw new Error('minLng must be less than maxLng');
  }

  if (minLat >= maxLat) {
    throw new Error('minLat must be less than maxLat');
  }

  return { minLng, minLat, maxLng, maxLat };
}