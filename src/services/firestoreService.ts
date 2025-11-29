// src/services/firestoreService.ts
import { db } from '../lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  Timestamp,
} from 'firebase/firestore';
import type { UserProfile } from '../types/auth';

// ===============================
// 🔥 FUNCIONES DE USUARIO
// ===============================

/**
 * Obtiene el perfil de un usuario desde Firestore
 */
export async function getUserProfile(uid: string): Promise<UserProfile> {
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (!userDoc.exists()) {
    throw new Error('Usuario no encontrado en la base de datos');
  }
  return { id: userDoc.id, ...userDoc.data() } as UserProfile;
}

// ===============================
// 🔥 FUNCIONES DE LEADS
// ===============================

/**
 * Obtiene todos los leads de una organización
 * ⚠️ Doble capa de seguridad: filtro por organizationId
 */
export async function getLeads(organizationId: string) {
  const q = query(
    collection(db, 'leads'),
    where('organizationId', '==', organizationId)
  );
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

/**
 * Crea un nuevo lead
 * ⚠️ IMPORTANTE: Inyecta automáticamente el organizationId
 */
export async function addLead(data: any, organizationId: string) {
  const leadData = {
    ...data,
    organizationId, // 👈 Inyección obligatoria
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };
  
  const docRef = await addDoc(collection(db, 'leads'), leadData);
  return docRef.id;
}

/**
 * Actualiza un lead existente
 */
export async function updateLead(leadId: string, data: any, organizationId: string) {
  // Verificar que el lead pertenece a la organización
  const leadDoc = await getDoc(doc(db, 'leads', leadId));
  if (!leadDoc.exists()) {
    throw new Error('Lead no encontrado');
  }
  
  if (leadDoc.data()?.organizationId !== organizationId) {
    throw new Error('No tienes permiso para modificar este lead');
  }
  
  await updateDoc(doc(db, 'leads', leadId), {
    ...data,
    updatedAt: Timestamp.now(),
  });
}

/**
 * Elimina un lead
 */
export async function deleteLead(leadId: string, organizationId: string) {
  // Verificar que el lead pertenece a la organización
  const leadDoc = await getDoc(doc(db, 'leads', leadId));
  if (!leadDoc.exists()) {
    throw new Error('Lead no encontrado');
  }
  
  if (leadDoc.data()?.organizationId !== organizationId) {
    throw new Error('No tienes permiso para eliminar este lead');
  }
  
  await deleteDoc(doc(db, 'leads', leadId));
}

// ===============================
// 🔥 FUNCIONES GENÉRICAS
// ===============================

/**
 * Obtiene documentos de cualquier colección filtrados por organizationId
 * Útil para extender a otras colecciones (proyectos, clientes, etc.)
 */
export async function getCollectionByOrg(
  collectionName: string,
  organizationId: string
) {
  const q = query(
    collection(db, collectionName),
    where('organizationId', '==', organizationId)
  );
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

/**
 * Agrega un documento a cualquier colección con organizationId
 */
export async function addDocToCollection(
  collectionName: string,
  data: any,
  organizationId: string
) {
  const docData = {
    ...data,
    organizationId, // 👈 Inyección obligatoria
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };
  
  const docRef = await addDoc(collection(db, collectionName), docData);
  return docRef.id;
}
