/**
 * @fileOverview Service for managing certificate design settings in Firestore.
 */

import { db } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

const SYSTEM_COLLECTION = 'system';
const DESIGN_DOC = 'certificateDesign';

export type CertificateDesign = {
  platformName: string;
  logoUrl: string | null;
};

const defaultDesign: CertificateDesign = {
  platformName: 'LangoAI',
  logoUrl: 'https://i.postimg.cc/L8L14xz3/logo-lango-ai-removed-bg.png',
};

export async function getCertificateDesign(): Promise<CertificateDesign> {
  const docRef = doc(db, SYSTEM_COLLECTION, DESIGN_DOC);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { ...defaultDesign, ...docSnap.data() };
  } else {
    // If config doesn't exist, create it with default values
    await setDoc(docRef, { ...defaultDesign, createdAt: serverTimestamp() });
    return defaultDesign;
  }
}

export async function updateCertificateDesign(data: Partial<CertificateDesign>): Promise<void> {
  const docRef = doc(db, SYSTEM_COLLECTION, DESIGN_DOC);
  await setDoc(docRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
}
