export function getCloudinaryImageUrl(publicId: string) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloudName) return publicId;
  return `https://res.cloudinary.com/${cloudName}/image/upload/${publicId}`;
}
