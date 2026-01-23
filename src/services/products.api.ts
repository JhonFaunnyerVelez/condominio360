import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  updateDoc,
  serverTimestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product, ProductFormData, ProductImage } from '../modules/products/types';
import { uploadProductImages, deleteProductImages, deleteProductImage, uploadTechnicalSheet, deleteTechnicalSheet } from './storage.api';
import { logAction } from './logService';
import { LogAction, LogEntity } from '../types/log';

const PRODUCTS_COLLECTION = 'products';

export const createProduct = async (productData: ProductFormData): Promise<string> => {
  try {
    const productRef = doc(collection(db, 'products'));
    const productId = productRef.id;

    let images: ProductImage[] = [];

    if (productData.imageFiles && productData.imageFiles.length > 0) {
      const uploadedImages = await uploadProductImages(productId, productData.imageFiles);
      images = uploadedImages;
    }

    let technicalSheet = null;
    if (productData.technicalSheetFile) {
      const uploadedSheet = await uploadTechnicalSheet(productId, productData.technicalSheetFile);
      technicalSheet = uploadedSheet;
    }

    const newProduct: any = {
      id: productId,
      name: productData.name,
      description: productData.description,
      price: productData.price,
      active: productData.active,
      categoryIds: productData.categoryIds,
      images,
      technicalSheet,
      searchKeywords: productData.searchKeywords || [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      organizationId: productData.organizationId,
      createdBy: productData.createdBy,
    };

    await setDoc(productRef, newProduct);
    
    // Log de creación
    if (productData.organizationId) {
      await logAction(
        LogAction.CREATE,
        LogEntity.PRODUCTO,
        `Producto creado: ${productData.name}`,
        {
          userId: productData.createdBy || null,
          entityId: productId,
          organizationId: productData.organizationId,
          metadata: {
            name: productData.name,
            price: productData.price,
            active: productData.active,
          },
        }
      );
    }
    
    return productId;
  } catch (error) {
    console.error('Error creating product:', error);
    throw error;
  }
};

export const updateProduct = async (
  productId: string,
  productData: ProductFormData,
  currentProduct: Product,
  userId?: string
): Promise<void> => {
  try {
    console.log('=== updateProduct API ===');
    console.log('productId:', productId);
    console.log('productId type:', typeof productId);
    console.log('productData:', productData);
    console.log('currentProduct:', currentProduct);
    
    if (!productId || typeof productId !== 'string') {
      throw new Error(`Invalid productId: ${productId}`);
    }
    
    const productRef = doc(db, 'products', productId);

    let images = [...(currentProduct.images || [])];

    // Delete removed images from Firebase Storage
    if (productData.deletedImagePaths && productData.deletedImagePaths.length > 0) {
      try {
        await Promise.all(
          productData.deletedImagePaths.map(path => deleteProductImage(path))
        );
        // Remove deleted images from the images array
        images = images.filter(img => !productData.deletedImagePaths!.includes(img.path));
      } catch (error) {
        console.error('Error deleting images from storage:', error);
        // Continue with update even if deletion fails
      }
    }

    // Handle new image uploads
    if (productData.imageFiles && productData.imageFiles.length > 0) {
      const uploadedImages = await uploadProductImages(productId, productData.imageFiles);

      // Mark existing images as not primary if new ones are uploaded and no existing images
      if (uploadedImages.length > 0 && images.length === 0) {
        // First uploaded image becomes primary
      } else if (uploadedImages.length > 0) {
        // Keep existing primary status
        uploadedImages.forEach((img, idx) => {
          img.isPrimary = false;
          img.order = images.length + idx;
        });
      }

      // Add new images and maintain order
      images = [...images, ...uploadedImages];
    }

    // Ensure at least one image is marked as primary if images exist
    if (images.length > 0 && !images.some(img => img.isPrimary)) {
      images[0].isPrimary = true;
    }

    // Handle technical sheet
    let technicalSheet = currentProduct.technicalSheet || null;
    
    // Delete existing technical sheet if requested
    if (productData.deleteTechnicalSheet && currentProduct.technicalSheet) {
      try {
        await deleteTechnicalSheet(currentProduct.technicalSheet.path);
        technicalSheet = null;
      } catch (error) {
        console.error('Error deleting technical sheet from storage:', error);
        // Continue with update even if deletion fails
      }
    }
    
    // Upload new technical sheet if provided
    if (productData.technicalSheetFile) {
      try {
        const uploadedSheet = await uploadTechnicalSheet(productId, productData.technicalSheetFile);
        technicalSheet = uploadedSheet;
      } catch (error) {
        console.error('Error uploading technical sheet:', error);
        throw error;
      }
    }

    const updatedProduct: any = {
      id: productId,
      name: productData.name,
      description: productData.description,
      price: productData.price,
      active: productData.active,
      categoryIds: productData.categoryIds,
      images,
      technicalSheet,
      searchKeywords: productData.searchKeywords || [],
      updatedAt: serverTimestamp(),
      updatedBy: userId,
    };

    await updateDoc(productRef, updatedProduct);
    
    // Log de actualización
    if (currentProduct.organizationId) {
      await logAction(
        LogAction.UPDATE,
        LogEntity.PRODUCTO,
        `Producto actualizado: ${productData.name}`,
        {
          userId: currentProduct.updatedBy || currentProduct.createdBy || null,
          entityId: productId,
          organizationId: currentProduct.organizationId,
          metadata: {
            name: productData.name,
            price: productData.price,
            active: productData.active,
          },
        }
      );
    }
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

export const deleteProduct = async (productId: string, userId?: string): Promise<void> => {
  try {
    // First, get the product to delete its images and for logging
    const productDoc = await getDoc(doc(db, 'products', productId));
    
    let productData: Product | null = null;
    if (productDoc.exists()) {
      productData = productDoc.data() as Product;
      
      // Delete all product images if they exist
      if (productData.images && productData.images.length > 0) {
        try {
          const imagePaths = productData.images.map(img => img.path);
          await deleteProductImages(imagePaths);
        } catch (error) {
          console.error('Error deleting product images:', error);
        }
      }
    }

    // Delete the product document
    await deleteDoc(doc(db, 'products', productId));
    
    // Log de eliminación
    if (productData && productData.organizationId) {
      await logAction(
        LogAction.DELETE,
        LogEntity.PRODUCTO,
        `Producto eliminado: ${productData.name}`,
        {
          userId: userId || productData.updatedBy || productData.createdBy || null,
          entityId: productId,
          organizationId: productData.organizationId,
          metadata: {
            name: productData.name,
            price: productData.price,
          },
        }
      );
    }
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

export const getProduct = async (productId: string): Promise<Product | null> => {
  try {
    const productRef = doc(db, PRODUCTS_COLLECTION, productId);
    const productSnap = await getDoc(productRef);
    
    if (!productSnap.exists()) {
      return null;
    }
    
    return productSnap.data() as Product;
  } catch (error) {
    console.error('Error getting product:', error);
    throw new Error('Error al obtener el producto');
  }
};

export const getProducts = async (): Promise<Product[]> => {
  try {
    const productsRef = collection(db, PRODUCTS_COLLECTION);
    const q = query(productsRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Product));
  } catch (error) {
    console.error('Error getting products:', error);
    throw new Error('Error al obtener los productos');
  }
};

export const subscribeToProducts = (
  callback: (products: Product[]) => void,
  filters?: {
    active?: boolean | null;
    categoryIds?: string[];
  }
): (() => void) => {
  try {
    const productsRef = collection(db, PRODUCTS_COLLECTION);
    const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];
    
    if (filters?.active !== null && filters?.active !== undefined) {
      constraints.push(where('active', '==', filters.active));
    }
    
    const q = query(productsRef, ...constraints);
    
    return onSnapshot(
      q,
      (snapshot) => {
        let products = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Product));
        
        if (filters?.categoryIds && filters.categoryIds.length > 0) {
          products = products.filter(product =>
            product.categoryIds.some(catId => filters.categoryIds!.includes(catId))
          );
        }
        
        callback(products);
      },
      (error) => {
        console.error('Error in products subscription:', error);
        callback([]);
      }
    );
  } catch (error) {
    console.error('Error subscribing to products:', error);
    return () => {};
  }
};
