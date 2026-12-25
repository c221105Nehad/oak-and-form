import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { pick } from '../utils/helpers.js';
import { uploadImageBuffer, deleteImage } from '../services/uploadService.js';

const ADDRESS_FIELDS = ['label', 'fullName', 'phone', 'address', 'city', 'area', 'postalCode', 'isDefault'];

export const updateProfile = async (req, res) => {
  Object.assign(req.user, pick(req.body, ['name', 'phone']));
  await req.user.save();
  sendSuccess(res, { message: 'Profile updated.', data: { user: req.user } });
};

export const uploadAvatar = async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please choose an image to upload (field name: "image").');
  const uploaded = await uploadImageBuffer(req.file.buffer, 'avatars');
  const oldId = req.user.avatar?.publicId;
  req.user.avatar = uploaded;
  await req.user.save();
  await deleteImage(oldId);
  sendSuccess(res, { message: 'Profile image updated.', data: { user: req.user } });
};

export const listAddresses = (req, res) => sendSuccess(res, { data: { addresses: req.user.addresses } });

export const addAddress = async (req, res) => {
  if (req.user.addresses.length >= 10) throw new ApiError(400, 'You can save up to 10 addresses.');
  const data = pick(req.body, ADDRESS_FIELDS);
  if (data.isDefault || req.user.addresses.length === 0) {
    req.user.addresses.forEach((a) => { a.isDefault = false; });
    data.isDefault = true;
  }
  req.user.addresses.push(data);
  await req.user.save();
  sendSuccess(res, { status: 201, message: 'Address added.', data: { addresses: req.user.addresses } });
};

export const updateAddress = async (req, res) => {
  const address = req.user.addresses.id(req.params.id);
  if (!address) throw new ApiError(404, 'Address not found.');
  const data = pick(req.body, ADDRESS_FIELDS);
  if (data.isDefault) req.user.addresses.forEach((a) => { a.isDefault = false; });
  address.set(data);
  await req.user.save();
  sendSuccess(res, { message: 'Address updated.', data: { addresses: req.user.addresses } });
};

export const deleteAddress = async (req, res) => {
  const address = req.user.addresses.id(req.params.id);
  if (!address) throw new ApiError(404, 'Address not found.');
  const wasDefault = address.isDefault;
  req.user.addresses.pull(address._id);
  if (wasDefault && req.user.addresses.length > 0) req.user.addresses[0].isDefault = true;
  await req.user.save();
  sendSuccess(res, { message: 'Address removed.', data: { addresses: req.user.addresses } });
};