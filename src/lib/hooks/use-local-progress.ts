'use client';

import { useCallback, useSyncExternalStore } from 'react';

export interface McqAttemptRecord {
  questionId: string;
  subjectSlug: string;
  unitName: string;
  isCorrect: boolean;
  timestamp: string;
}

export interface LocalProgressState {
  completedQuestionIds: string[];
  bookmarkedQuestionIds: string[];
  completedPaperIds: string[];
  mcqAttempts: McqAttemptRecord[];
}

const STORAGE_KEY = 'icseprep_progress_v1';
const CHANGE_EVENT = 'icseprep-progress-change';

const EMPTY_STATE: LocalProgressState = {
  completedQuestionIds: [],
  bookmarkedQuestionIds: [],
  completedPaperIds: [],
  mcqAttempts: [],
};

let cachedRaw: string | null = null;
let cachedSnapshot: LocalProgressState = EMPTY_STATE;

function getSnapshot(): LocalProgressState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = EMPTY_STATE;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw) as Partial<LocalProgressState>;
    cachedSnapshot = {
      completedQuestionIds: Array.isArray(parsed.completedQuestionIds)
        ? parsed.completedQuestionIds
        : [],
      bookmarkedQuestionIds: Array.isArray(parsed.bookmarkedQuestionIds)
        ? parsed.bookmarkedQuestionIds
        : [],
      completedPaperIds: Array.isArray(parsed.completedPaperIds)
        ? parsed.completedPaperIds
        : [],
      mcqAttempts: Array.isArray(parsed.mcqAttempts) ? parsed.mcqAttempts : [],
    };
    return cachedSnapshot;
  } catch {
    return EMPTY_STATE;
  }
}

function getServerSnapshot(): LocalProgressState {
  return EMPTY_STATE;
}

function subscribe(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(CHANGE_EVENT, handler);
  };
}

export function useLocalProgress() {
  const progress = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const updateStorage = useCallback((next: LocalProgressState) => {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedSnapshot = next;
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, []);

  const toggleQuestionCompleted = useCallback(
    (questionId: string) => {
      const exists = progress.completedQuestionIds.includes(questionId);
      const completedQuestionIds = exists
        ? progress.completedQuestionIds.filter((id) => id !== questionId)
        : [...progress.completedQuestionIds, questionId];
      updateStorage({ ...progress, completedQuestionIds });
    },
    [progress, updateStorage]
  );

  const toggleQuestionBookmark = useCallback(
    (questionId: string) => {
      const exists = progress.bookmarkedQuestionIds.includes(questionId);
      const bookmarkedQuestionIds = exists
        ? progress.bookmarkedQuestionIds.filter((id) => id !== questionId)
        : [...progress.bookmarkedQuestionIds, questionId];
      updateStorage({ ...progress, bookmarkedQuestionIds });
    },
    [progress, updateStorage]
  );

  const recordMcqAttempts = useCallback(
    (newAttempts: McqAttemptRecord[]) => {
      const merged = [...progress.mcqAttempts, ...newAttempts].slice(-300);
      updateStorage({ ...progress, mcqAttempts: merged });
    },
    [progress, updateStorage]
  );

  const clearBookmarks = useCallback(() => {
    updateStorage({ ...progress, bookmarkedQuestionIds: [] });
  }, [progress, updateStorage]);

  return {
    progress,
    toggleQuestionCompleted,
    toggleQuestionBookmark,
    clearBookmarks,
    recordMcqAttempts,
  };
}
