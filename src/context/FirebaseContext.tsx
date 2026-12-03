import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { SEED_PG_LISTINGS } from '../data/seedListings';
import {
  FavoriteRecord,
  InquiryRecord,
  OccupancyType,
  PGListing,
  PGType,
  UserPrivateInfo,
  UserProfile,
  UserRole,
} from '../types';

export interface NewListingInput {
  name: string;
  city: string;
  locality: string;
  address: string;
  pgType: PGType;
  monthlyRent: number;
  securityDeposit: number;
  description: string;
  imageUrl: string;
  amenities: string[];
  roomTypes: string[];
  rules: string[];
  nearbyLandmarks: string[];
  ownerName: string;
}

export interface NewInquiryInput {
  listingId: string;
  listingName: string;
  city: string;
  fullName: string;
  phone: string;
  email: string;
  moveInDate: string;
  occupancyType: OccupancyType;
  message: string;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  userProfile: UserProfile | null;
  userPrivate: UserPrivateInfo | null;
  listings: PGListing[];
  listingsLoading: boolean;
  favorites: Record<string, FavoriteRecord>;
  inquiries: InquiryRecord[];
  isAdmin: boolean;
  signInWithGoogle: (preferredRole?: UserRole, preferredCity?: string) => Promise<void>;
  signOut: () => Promise<void>;
  toggleFavorite: (listing: PGListing) => Promise<'added' | 'removed' | 'auth-required'>;
  submitInquiry: (input: NewInquiryInput) => Promise<void>;
  closeInquiry: (inquiryId: string) => Promise<void>;
  submitContactMessage: (input: ContactMessageInput) => Promise<void>;
  createPGListing: (input: NewListingInput) => Promise<string>;
  deletePGListing: (listingId: string) => Promise<void>;
  updateUserProfileDetails: (updates: {
    displayName: string;
    role: UserRole;
    city: string;
    phone: string;
  }) => Promise<void>;
  seedCatalogToFirestore: () => Promise<number>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

const sanitizeId = (raw: string): string => {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `pg-${Date.now()}`;
};

const clampStr = (val: string, maxLen: number): string => val.trim().slice(0, maxLen);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [userPrivate, setUserPrivate] = useState<UserPrivateInfo | null>(null);
  const [firestoreListings, setFirestoreListings] = useState<PGListing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [favorites, setFavorites] = useState<Record<string, FavoriteRecord>>({});
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);

  const isAdmin = Boolean(
    user?.emailVerified && user?.email?.toLowerCase() === 'avisingh63075@gmail.com'
  );

  // Ensure user profile + private info docs exist (satisfies Master Gate on subcollections)
  const ensureUserDocuments = async (
    firebaseUser: User,
    preferredRole: UserRole = 'student',
    preferredCity = ''
  ): Promise<void> => {
    const userPath = `users/${firebaseUser.uid}`;
    const userRef = doc(db, 'users', firebaseUser.uid);
    const privatePath = `users/${firebaseUser.uid}/private/info`;
    const privateRef = doc(db, 'users', firebaseUser.uid, 'private', 'info');

    try {
      const existingSnap = await getDoc(userRef);
      if (!existingSnap.exists()) {
        const displayName = clampStr(
          firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'PGHub Member',
          100
        );
        const profilePayload = {
          uid: firebaseUser.uid,
          displayName,
          photoURL: clampStr(firebaseUser.photoURL || '', 500),
          role: preferredRole,
          city: clampStr(preferredCity, 60),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, profilePayload);
        setUserProfile({
          uid: firebaseUser.uid,
          displayName,
          photoURL: firebaseUser.photoURL || '',
          role: preferredRole,
          city: preferredCity,
        });
      } else {
        const data = existingSnap.data();
        setUserProfile({
          uid: data.uid,
          displayName: data.displayName,
          photoURL: data.photoURL || '',
          role: data.role === 'owner' ? 'owner' : 'student',
          city: data.city || '',
        });
      }

      const privSnap = await getDoc(privateRef);
      if (!privSnap.exists()) {
        const email = clampStr(firebaseUser.email || 'member@pghub.in', 160);
        await setDoc(privateRef, {
          userId: firebaseUser.uid,
          email,
          phone: '',
          preferredCity: clampStr(preferredCity, 60),
          updatedAt: serverTimestamp(),
        });
        setUserPrivate({
          userId: firebaseUser.uid,
          email,
          phone: '',
          preferredCity,
        });
      } else {
        const pdata = privSnap.data();
        setUserPrivate({
          userId: pdata.userId,
          email: pdata.email,
          phone: pdata.phone || '',
          preferredCity: pdata.preferredCity || '',
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${userPath} / ${privatePath}`);
    }
  };

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          await ensureUserDocuments(currentUser);
        } catch (err) {
          console.error('Failed to initialize user profile:', err);
        }
      } else {
        setUserProfile(null);
        setUserPrivate(null);
        setFavorites({});
        setInquiries([]);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Public published PG listings listener
  useEffect(() => {
    const listingsPath = 'pg_listings';
    const q = query(collection(db, listingsPath), where('isPublished', '==', true));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: PGListing[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: String(d.ownerId || ''),
            name: String(d.name || ''),
            city: String(d.city || ''),
            locality: String(d.locality || ''),
            address: String(d.address || ''),
            pgType: (d.pgType as PGType) || 'Co-living',
            monthlyRent: Number(d.monthlyRent || 0),
            securityDeposit: Number(d.securityDeposit || 0),
            rating: Number(d.rating || 4.5),
            reviewCount: Number(d.reviewCount || 0),
            description: String(d.description || ''),
            imageUrl: String(d.imageUrl || ''),
            gallery: Array.isArray(d.gallery) ? d.gallery.map(String) : [],
            amenities: Array.isArray(d.amenities) ? d.amenities.map(String) : [],
            roomTypes: Array.isArray(d.roomTypes) ? d.roomTypes.map(String) : [],
            rules: Array.isArray(d.rules) ? d.rules.map(String) : [],
            nearbyLandmarks: Array.isArray(d.nearbyLandmarks) ? d.nearbyLandmarks.map(String) : [],
            ownerName: String(d.ownerName || 'Verified Host'),
            featured: Boolean(d.featured),
            verified: Boolean(d.verified),
            isPublished: Boolean(d.isPublished),
            isFromFirestore: true,
          };
        });
        setFirestoreListings(docs);
        setListingsLoading(false);
      },
      (error) => {
        setListingsLoading(false);
        handleFirestoreError(error, OperationType.LIST, listingsPath);
      }
    );
    return () => unsubscribe();
  }, []);

  // User-scoped favorites & inquiries listeners (only attached when authReady && user)
  useEffect(() => {
    if (!authReady || !user) {
      setFavorites({});
      setInquiries([]);
      return;
    }

    const favPath = `users/${user.uid}/favorites`;
    const favQuery = query(collection(db, favPath), where('userId', '==', user.uid));
    const unsubFavs = onSnapshot(
      favQuery,
      (snapshot) => {
        const nextFavs: Record<string, FavoriteRecord> = {};
        snapshot.docs.forEach((docSnap) => {
          const d = docSnap.data();
          nextFavs[docSnap.id] = {
            userId: String(d.userId),
            listingId: String(d.listingId),
            listingName: String(d.listingName),
            city: String(d.city),
            monthlyRent: Number(d.monthlyRent || 0),
            createdAt: d.createdAt,
          };
        });
        setFavorites(nextFavs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, favPath);
      }
    );

    const inquiriesPath = 'inquiries';
    const inqQuery = query(collection(db, inquiriesPath), where('userId', '==', user.uid));
    const unsubInq = onSnapshot(
      inqQuery,
      (snapshot) => {
        const rows: InquiryRecord[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            userId: String(d.userId),
            listingId: String(d.listingId),
            listingName: String(d.listingName),
            city: String(d.city),
            fullName: String(d.fullName),
            phone: String(d.phone),
            email: String(d.email),
            moveInDate: String(d.moveInDate),
            occupancyType: (d.occupancyType as OccupancyType) || 'Double Sharing',
            message: String(d.message),
            status: (d.status as InquiryRecord['status']) || 'pending',
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
          };
        });
        setInquiries(rows);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, inquiriesPath);
      }
    );

    return () => {
      unsubFavs();
      unsubInq();
    };
  }, [authReady, user]);

  // Merge Firestore listings with bundled curated listings while keeping unique curated images
  const listings = useMemo(() => {
    const byId = new Map<string, PGListing>();
    SEED_PG_LISTINGS.forEach((item) => byId.set(item.id, item));
    firestoreListings.forEach((item) => {
      const seedMatch = byId.get(item.id);
      if (seedMatch) {
        byId.set(item.id, {
          ...item,
          locality: seedMatch.locality,
          address: seedMatch.address,
          description: seedMatch.description,
          nearbyLandmarks: seedMatch.nearbyLandmarks,
          imageUrl: seedMatch.imageUrl,
          gallery: seedMatch.gallery,
          occupancyPhotos: seedMatch.occupancyPhotos,
          occupancyRent: seedMatch.occupancyRent,
          primaryOccupancy: seedMatch.primaryOccupancy,
        });
      } else {
        byId.set(item.id, item);
      }
    });
    return Array.from(byId.values());
  }, [firestoreListings]);

  const signInWithGoogle = async (
    preferredRole: UserRole = 'student',
    preferredCity = ''
  ): Promise<void> => {
    const credential = await signInWithPopup(auth, googleProvider);
    if (credential.user) {
      await ensureUserDocuments(credential.user, preferredRole, preferredCity);
    }
  };

  const signOut = async (): Promise<void> => {
    await firebaseSignOut(auth);
  };

  const toggleFavorite = async (
    listing: PGListing
  ): Promise<'added' | 'removed' | 'auth-required'> => {
    if (!user) return 'auth-required';

    const favDocPath = `users/${user.uid}/favorites/${listing.id}`;
    const favRef = doc(db, 'users', user.uid, 'favorites', listing.id);

    try {
      if (favorites[listing.id]) {
        await deleteDoc(favRef);
        return 'removed';
      } else {
        await setDoc(favRef, {
          userId: user.uid,
          listingId: listing.id,
          listingName: clampStr(listing.name, 120),
          city: clampStr(listing.city, 60),
          monthlyRent: Math.min(Math.max(Number(listing.monthlyRent) || 5000, 1000), 200000),
          createdAt: serverTimestamp(),
        });
        return 'added';
      }
    } catch (error) {
      handleFirestoreError(
        error,
        favorites[listing.id] ? OperationType.DELETE : OperationType.CREATE,
        favDocPath
      );
    }
  };

  const submitInquiry = async (input: NewInquiryInput): Promise<void> => {
    if (!user) throw new Error('Please sign in with Google to send an inquiry.');
    const inquiriesPath = 'inquiries';
    try {
      await addDoc(collection(db, inquiriesPath), {
        userId: user.uid,
        listingId: sanitizeId(input.listingId),
        listingName: clampStr(input.listingName, 120),
        city: clampStr(input.city, 60),
        fullName: clampStr(input.fullName, 100),
        phone: clampStr(input.phone, 20),
        email: clampStr(input.email, 160),
        moveInDate: clampStr(input.moveInDate, 30),
        occupancyType: input.occupancyType,
        message: clampStr(input.message, 1000),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, inquiriesPath);
    }
  };

  const closeInquiry = async (inquiryId: string): Promise<void> => {
    if (!user) return;
    const inqPath = `inquiries/${inquiryId}`;
    try {
      await updateDoc(doc(db, 'inquiries', inquiryId), {
        status: 'closed',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, inqPath);
    }
  };

  const submitContactMessage = async (input: ContactMessageInput): Promise<void> => {
    if (!user) throw new Error('Please sign in with Google to submit your message.');
    const path = 'contact_messages';
    try {
      await addDoc(collection(db, path), {
        userId: user.uid,
        name: clampStr(input.name, 100),
        email: clampStr(input.email, 160),
        subject: clampStr(input.subject, 140),
        message: clampStr(input.message, 1500),
        status: 'new',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const createPGListing = async (input: NewListingInput): Promise<string> => {
    if (!user) throw new Error('Please sign in to publish a PG listing.');
    const listingId = `${sanitizeId(input.name)}-${Date.now().toString(36)}`;
    const listingPath = `pg_listings/${listingId}`;
    const safeAmenities = input.amenities.slice(0, 15);
    const safeRooms = input.roomTypes.length > 0 ? input.roomTypes.slice(0, 6) : ['Double Sharing'];
    const safeRules = input.rules.filter(Boolean).slice(0, 12);
    const safeLandmarks = input.nearbyLandmarks.filter(Boolean).slice(0, 10);

    try {
      await setDoc(doc(db, 'pg_listings', listingId), {
        id: listingId,
        ownerId: user.uid,
        name: clampStr(input.name, 120),
        city: clampStr(input.city, 60),
        locality: clampStr(input.locality, 120),
        address: clampStr(input.address, 240),
        pgType: input.pgType,
        monthlyRent: Math.min(Math.max(Number(input.monthlyRent) || 7500, 1500), 150000),
        securityDeposit: Math.min(Math.max(Number(input.securityDeposit) || 7500, 0), 300000),
        rating: 4.7,
        reviewCount: 1,
        description: clampStr(input.description, 2000),
        imageUrl: clampStr(input.imageUrl, 500),
        gallery: [clampStr(input.imageUrl, 500)],
        amenities: safeAmenities.length > 0 ? safeAmenities : ['WiFi'],
        roomTypes: safeRooms,
        rules: safeRules,
        nearbyLandmarks: safeLandmarks,
        ownerName: clampStr(input.ownerName || user.displayName || 'Verified Host', 100),
        featured: isAdmin,
        verified: isAdmin,
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return listingId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, listingPath);
    }
  };

  const deletePGListing = async (listingId: string): Promise<void> => {
    if (!user) return;
    const listingPath = `pg_listings/${listingId}`;
    try {
      await deleteDoc(doc(db, 'pg_listings', listingId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, listingPath);
    }
  };

  const updateUserProfileDetails = async (updates: {
    displayName: string;
    role: UserRole;
    city: string;
    phone: string;
  }): Promise<void> => {
    if (!user) return;
    const userPath = `users/${user.uid}`;
    const privPath = `users/${user.uid}/private/info`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: clampStr(updates.displayName, 100),
        role: updates.role,
        city: clampStr(updates.city, 60),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'users', user.uid, 'private', 'info'), {
        phone: clampStr(updates.phone, 20),
        preferredCity: clampStr(updates.city, 60),
        updatedAt: serverTimestamp(),
      });
      setUserProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: updates.displayName,
              role: updates.role,
              city: updates.city,
            }
          : prev
      );
      setUserPrivate((prev) =>
        prev
          ? {
              ...prev,
              phone: updates.phone,
              preferredCity: updates.city,
            }
          : prev
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${userPath} / ${privPath}`);
    }
  };

  const seedCatalogToFirestore = async (): Promise<number> => {
    if (!user || !isAdmin) return 0;
    let count = 0;
    for (const item of SEED_PG_LISTINGS) {
      const listingPath = `pg_listings/${item.id}`;
      try {
        await setDoc(doc(db, 'pg_listings', item.id), {
          id: item.id,
          ownerId: user.uid,
          name: item.name,
          city: item.city,
          locality: item.locality,
          address: item.address,
          pgType: item.pgType,
          monthlyRent: item.monthlyRent,
          securityDeposit: item.securityDeposit,
          rating: item.rating,
          reviewCount: item.reviewCount,
          description: item.description,
          imageUrl: item.imageUrl,
          gallery: item.gallery,
          amenities: item.amenities,
          roomTypes: item.roomTypes,
          rules: item.rules,
          nearbyLandmarks: item.nearbyLandmarks,
          ownerName: item.ownerName,
          featured: item.featured,
          verified: item.verified,
          isPublished: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        count += 1;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, listingPath);
      }
    }
    return count;
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        userProfile,
        userPrivate,
        listings,
        listingsLoading,
        favorites,
        inquiries,
        isAdmin,
        signInWithGoogle,
        signOut,
        toggleFavorite,
        submitInquiry,
        closeInquiry,
        submitContactMessage,
        createPGListing,
        deletePGListing,
        updateUserProfileDetails,
        seedCatalogToFirestore,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useFirebase must be used inside FirebaseProvider');
  return ctx;
}
