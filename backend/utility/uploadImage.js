import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

export async function uploadImageBuffer(file) {
  if (!file || !file.buffer) {
    return { imageUrl: '', imagePublicId: '' };
  }

  if (!isCloudinaryConfigured) {
    const base64 = file.buffer.toString('base64');
    return {
      imageUrl: `data:${file.mimetype};base64,${base64}`,
      imagePublicId: '',
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'saylani-campus-portal/lost-found',
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          imageUrl: result?.secure_url || '',
          imagePublicId: result?.public_id || '',
        });
      }
    );

    stream.end(file.buffer);
  });
}

export async function deleteCloudinaryImage(publicId) {
  if (!publicId || !isCloudinaryConfigured) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error(`Cloudinary cleanup warning: ${error.message}`);
  }
}
