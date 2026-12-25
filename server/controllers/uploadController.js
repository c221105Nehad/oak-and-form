import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { str } from '../utils/helpers.js';
import { uploadImageBuffer, deleteImage } from '../services/uploadService.js';

const FOLDERS = ['products', 'categories'];

export const uploadImage = async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image received (multipart field name: "image").');
  const folder = FOLDERS.includes(str(req.query.folder)) ? str(req.query.folder) : 'products';
  const image = await uploadImageBuffer(req.file.buffer, folder);
  sendSuccess(res, { status: 201, message: 'Image uploaded.', data: { image } });
};

export const removeImage = async (req, res) => {
  const publicId = str(req.body.publicId);
  if (!publicId.startsWith('oak-and-form/')) throw new ApiError(400, 'Invalid image id.');
  await deleteImage(publicId);
  sendSuccess(res, { message: 'Image removed.' });
};