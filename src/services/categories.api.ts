import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
  onSnapshot,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Category, CategoryFormData } from '../modules/categories/types';

const CATEGORIES_COLLECTION = 'categories';

const generateCategoryId = (): string => {
  return doc(collection(db, CATEGORIES_COLLECTION)).id;
};

export const createCategory = async (
  formData: CategoryFormData
): Promise<string> => {
  try {
    const categoryId = generateCategoryId();
    
    const category: Category = {
      id: categoryId,
      name: formData.name,
      description: formData.description,
      active: formData.active,
      order: formData.order || 0,
      color: formData.color,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    
    await setDoc(doc(db, CATEGORIES_COLLECTION, categoryId), category);
    
    return categoryId;
  } catch (error) {
    console.error('Error creating category:', error);
    throw new Error('Error al crear la categoría');
  }
};

export const updateCategory = async (
  categoryId: string,
  formData: CategoryFormData
): Promise<void> => {
  try {
    const categoryRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    const categorySnap = await getDoc(categoryRef);
    
    if (!categorySnap.exists()) {
      throw new Error('Categoría no encontrada');
    }
    
    const existingCategory = categorySnap.data() as Category;
    
    const updatedCategory: Category = {
      ...existingCategory,
      name: formData.name,
      description: formData.description,
      active: formData.active,
      order: formData.order || 0,
      color: formData.color,
      updatedAt: Timestamp.now(),
    };
    
    await setDoc(categoryRef, updatedCategory);
  } catch (error) {
    console.error('Error updating category:', error);
    throw new Error('Error al actualizar la categoría');
  }
};

export const deleteCategory = async (categoryId: string): Promise<void> => {
  try {
    const categoryRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    await deleteDoc(categoryRef);
  } catch (error) {
    console.error('Error deleting category:', error);
    throw new Error('Error al eliminar la categoría');
  }
};

export const getCategory = async (categoryId: string): Promise<Category | null> => {
  try {
    const categoryRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    const categorySnap = await getDoc(categoryRef);
    
    if (!categorySnap.exists()) {
      return null;
    }
    
    return categorySnap.data() as Category;
  } catch (error) {
    console.error('Error getting category:', error);
    throw new Error('Error al obtener la categoría');
  }
};

export const getCategories = async (): Promise<Category[]> => {
  try {
    const categoriesRef = collection(db, CATEGORIES_COLLECTION);
    const q = query(categoriesRef, orderBy('order', 'asc'), orderBy('name', 'asc'));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => doc.data() as Category);
  } catch (error) {
    console.error('Error getting categories:', error);
    throw new Error('Error al obtener las categorías');
  }
};

export const subscribeToCategories = (
  callback: (categories: Category[]) => void,
  activeOnly: boolean = false
): (() => void) => {
  try {
    const categoriesRef = collection(db, CATEGORIES_COLLECTION);
    
    const q = activeOnly
      ? query(
          categoriesRef,
          where('active', '==', true),
          orderBy('order', 'asc'),
          orderBy('name', 'asc')
        )
      : query(categoriesRef, orderBy('order', 'asc'), orderBy('name', 'asc'));
    
    return onSnapshot(
      q,
      (snapshot) => {
        const categories = snapshot.docs.map(doc => doc.data() as Category);
        callback(categories);
      },
      (error) => {
        console.error('Error in categories subscription:', error);
        callback([]);
      }
    );
  } catch (error) {
    console.error('Error subscribing to categories:', error);
    return () => {};
  }
};
