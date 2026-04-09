export type CloudinaryUploadResult = {
  secureUrl: string;
  publicId: string;
};

const getCloudinaryConfig = () => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary env keys are missing. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.');
  }

  return { cloudName, uploadPreset };
};

export const uploadImageToCloudinary = async (file: File): Promise<CloudinaryUploadResult> => {
  const { cloudName, uploadPreset } = getCloudinaryConfig();
  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(url, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Cloudinary upload failed.');
  }

  const json = (await response.json()) as { secure_url?: string; public_id?: string };
  if (!json.secure_url || !json.public_id) {
    throw new Error('Cloudinary response missing secure_url/public_id.');
  }

  return {
    secureUrl: json.secure_url,
    publicId: json.public_id,
  };
};

export const uploadMultipleImagesToCloudinary = async (files: File[]): Promise<string[]> => {
  const uploadedUrls: string[] = [];
  for (const file of files) {
    const result = await uploadImageToCloudinary(file);
    uploadedUrls.push(result.secureUrl);
  }
  return uploadedUrls;
};
