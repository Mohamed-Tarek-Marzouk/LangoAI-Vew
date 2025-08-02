/**
 * @fileOverview Service for managing shop items in Firestore.
 */

import { db } from './firebase';
import { collection, getDocs, doc, setDoc, serverTimestamp, query, orderBy, updateDoc, deleteDoc, where } from 'firebase/firestore';
import type { ShopItem } from './curriculum/types';

const SHOP_ITEMS_COLLECTION = 'shop';

export async function getShopItems(): Promise<ShopItem[]> {
    const itemsCollectionRef = collection(db, SHOP_ITEMS_COLLECTION);
    const q = query(itemsCollectionRef, orderBy('price', 'asc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ShopItem));
}

export async function getPublishedShopItems(): Promise<ShopItem[]> {
    const itemsCollectionRef = collection(db, SHOP_ITEMS_COLLECTION);
    const q = query(itemsCollectionRef, where('published', '==', true), orderBy('price', 'asc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ShopItem));
}

export async function addShopItem(id: string, data: Omit<ShopItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    const docRef = doc(db, SHOP_ITEMS_COLLECTION, id);
    await setDoc(docRef, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
}

export async function updateShopItem(id: string, data: Partial<Omit<ShopItem, 'id' | 'createdAt'>>): Promise<void> {
    const docRef = doc(db, SHOP_ITEMS_COLLECTION, id);
    await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp(),
    });
}

export async function deleteShopItem(id: string): Promise<void> {
    const docRef = doc(db, SHOP_ITEMS_COLLECTION, id);
    await deleteDoc(docRef);
}
