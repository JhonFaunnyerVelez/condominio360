import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../lib/firebase';

const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const uploadProductImages = async (
  productId: string,
  files: File[]
): Promise<Array<{ url: string; path: string; isPrimary: boolean; order: number }>> => {
  try {
    const uploadPromises = files.map(async (file, index) => {
      const fileExtension = file.name.split('.').pop() || 'jpg';
      const fileName = `${generateUUID()}.${fileExtension}`;
      const imagePath = `products/${productId}/${fileName}`;
      const storageRef = ref(storage, imagePath);
      
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      
      return { 
        url, 
        path: imagePath,
        isPrimary: index === 0,
        order: index
      };
    });
    
    return await Promise.all(uploadPromises);
  } catch (error) {
    console.error('Error uploading product images:', error);
    throw error;
  }
};

export const deleteProductImages = async (imagePaths: string[]): Promise<void> => {
  try {
    await Promise.all(
      imagePaths.map(async (path) => {
        const imageRef = ref(storage, path);
        await deleteObject(imageRef);
      })
    );
  } catch (error) {
    console.error('Error deleting product images:', error);
    throw error;
  }
};

export const deleteProductImage = async (imagePath: string): Promise<void> => {
  try {
    const imageRef = ref(storage, imagePath);
    await deleteObject(imageRef);
  } catch (error) {
    console.error('Error deleting product image:', error);
    throw error;
  }
};
