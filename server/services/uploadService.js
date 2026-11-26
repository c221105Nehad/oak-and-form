import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';

export const uploadImageBuffer = (buffer, folder) => {
  if (!isCloudinaryConfigured) {
    throw new ApiError(503, 'Image uploads are not configured. Set the CLOUDINARY_* environment variables.');
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `oak-and-form/${folder}`, resource_type: 'image' },
      (err, result) =>
        err ? reject(new ApiError(502, 'Image upload failed.')) : resolve({ url: result.secure_url, publicId: result.public_id })
    );
    stream.end(buffer);
  });
};

export const deleteImage = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error('Cloudinary delete failed:', err.message);
  }
};