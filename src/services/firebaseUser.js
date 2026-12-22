
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { db } from '../config/firebase'

export const firebaseUserService = {
  async createProfile(firebaseUser, additionalData = {}) {
    const userRef = doc(db, 'users', firebaseUser.uid)

    const profile = {
      uid: firebaseUser.uid,
      fullName: additionalData.fullName || firebaseUser.displayName || '',
      email: firebaseUser.email || '',
      phone: additionalData.phone || '',
      addresses: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }

    await setDoc(userRef, profile)

    return {
      ...profile,
      createdAt: null,
      updatedAt: null,
    }
  },

  async getProfile(uid) {
    const userRef = doc(db, 'users', uid)
    const snapshot = await getDoc(userRef)

    return snapshot.exists() ? snapshot.data() : null
  },

  async updateProfile(uid, updates) {
    const userRef = doc(db, 'users', uid)

    await setDoc(
      userRef,
      {
        ...updates,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )
  },
}
