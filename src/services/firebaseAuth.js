
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'

import { auth } from '../config/firebase'

export const firebaseAuthService = {
  async register({ fullName, email, password }) {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    )

    await updateProfile(credential.user, {
      displayName: fullName,
    })

    return credential.user
  },

  async login({ email, password }) {
    const credential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    )

    return credential.user
  },

  async logout() {
    await signOut(auth)
  },
}
