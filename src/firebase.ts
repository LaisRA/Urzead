import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { Idioma } from './i18n/translations';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Validation constants synced verbatim with firebase-blueprint.json & firestore.rules
const CHOICE_ID_MIN_LENGTH = 2;
const CHOICE_ID_MAX_LENGTH = 64;
const CHOICE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const VALID_IDIOMAS: readonly Idioma[] = ['pt', 'en', 'es', 'th'];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };

  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export interface BallotInput {
  melhorLook: string;
  melhorMaquiagem: string;
  melhorPenteado: string;
  melhorEvento: string;
  melhorFotoCasual: string;
  idioma: Idioma;
}

function sanitizeChoiceId(raw: string, fieldName: string): string {
  const trimmed = raw.trim().slice(0, CHOICE_ID_MAX_LENGTH);
  if (
    trimmed.length < CHOICE_ID_MIN_LENGTH ||
    trimmed.length > CHOICE_ID_MAX_LENGTH ||
    !CHOICE_ID_PATTERN.test(trimmed)
  ) {
    throw new Error(`Valor inválido para ${fieldName}.`);
  }
  return trimmed;
}

/**
 * Grava uma única cédula completa (5 categorias) no Firestore de forma atômica e imutável.
 * Respeita integralmente o schema de firebase-blueprint.json e firestore.rules.
 */
export async function registrarCedulaFirestore(input: BallotInput): Promise<string> {
  const path = 'ballots';

  const idiomaSeguro: Idioma = VALID_IDIOMAS.includes(input.idioma) ? input.idioma : 'pt';
  const payload = {
    melhorLook: sanitizeChoiceId(input.melhorLook, 'melhorLook'),
    melhorMaquiagem: sanitizeChoiceId(input.melhorMaquiagem, 'melhorMaquiagem'),
    melhorPenteado: sanitizeChoiceId(input.melhorPenteado, 'melhorPenteado'),
    melhorEvento: sanitizeChoiceId(input.melhorEvento, 'melhorEvento'),
    melhorFotoCasual: sanitizeChoiceId(input.melhorFotoCasual, 'melhorFotoCasual'),
    idioma: idiomaSeguro,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, path), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
