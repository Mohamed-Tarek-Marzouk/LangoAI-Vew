/**
 * @fileOverview This file provides the authentication and user stats context.
 * It handles user authentication state, fetches/updates user profile data from Firestore,
 * manages gamification stats (coins, streak), and orchestrates the new user
 * onboarding and learning progression flow. It also protects routes that require a logged-in user.
 */

'use client';

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useCallback,
} from 'react';
import { User, onAuthStateChanged, EmailAuthProvider, reauthenticateWithCredential, updateProfile } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  Timestamp,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, deleteUserAccount } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { getChallenges } from '@/lib/challenges-service';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getUnitsForCurriculum, getAllLessonsForCurriculum, getCurriculum, getLessonsForUnit, createCertificate } from '@/lib/curriculum-service';
import { getRewardSettings } from '@/lib/rewards-service';
import type { RewardSettings, SystemSettings, UserProfile, Challenge, ChallengeProgress, LessonProgress, UnitProgress, LevelAssessmentProgress, FinalExamProgress } from '@/lib/curriculum/types';
import { getSystemSettings } from '@/lib/system-settings-service';
import { ReauthenticationDialog } from '@/components/reauthentication-dialog';


type AuthContextType = {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  addCoins: (amount: number) => void;
  incrementStreak: () => void;
  purchaseItem: (itemId: string, price: number) => Promise<void>;
  purchaseCurriculum: (curriculumId: string, price: number) => Promise<void>;
  updateChallenge: (
    challengeId: string,
    options?: { increment?: number; absoluteValue?: number }
  ) => void;
  completeOnboarding: (answers: any) => Promise<void>;
  savePlacementTestResults: (
    scores: {
      grammar: number;
      reading: number;
      listening: number;
      specialized: number;
    },
    totals: {
      grammar: number;
      reading: number;
      listening: number;
      specialized: number;
    }
  ) => Promise<{
    grammar: number;
    reading: number;
    listening: number;
    specialized: number;
    overall: number;
  }>;
  uploadProfilePicture: (file: File) => Promise<void>;
  deleteCurrentUserAccount: () => Promise<void>;
  markLessonAsComplete: (
    curriculumId: string,
    lessonId: string,
    quizScore: number
  ) => Promise<void>;
  markUnitQuizAttempt: (
    curriculumId: string,
    unitId: string,
    score: number,
    passPercentage: number,
  ) => Promise<{ passed: boolean, nextUnitPath: string | null }>;
  markLevelAssessmentAttempt: (
    levelCode: string,
    score: number,
    passPercentage: number
  ) => Promise<{ passed: boolean }>;
   markFinalExamAttempt: (
    curriculumId: string,
    score: number,
    passPercentage: number
  ) => Promise<{ passed: boolean }>;
  saveLessonFeedback: (
    lessonId: string,
    rating: number,
    comment?: string
  ) => Promise<void>;
  saveCertificateVerificationData: (
    curriculumId: string,
    data: {
        certificateFullName: string;
        fatherName: string;
        dateOfBirth: string;
        country: string;
    }
  ) => Promise<void>;
  completeFlashcardSet: (lessonId: string) => void;
  completeGrammarTopic: (topic: string) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const protectedRoutes = [
  '/learn',
  '/challenges',
  '/shop',
  '/profile',
  '/admin',
];
const setupRoutes = ['/placement-test', '/verify-email', '/onboarding'];

/**
 * Recursively removes properties with undefined values from an object.
 * @param obj The object to sanitize.
 * @returns A new object with undefined values removed.
 */
function removeUndefinedValues(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(removeUndefinedValues).filter(v => v !== undefined);
  }
  return Object.entries(obj).reduce((acc, [key, value]) => {
    if (value !== undefined) {
      acc[key] = removeUndefinedValues(value);
    }
    return acc;
  }, {} as any);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [rewardSettings, setRewardSettings] = useState<RewardSettings | null>(null);
  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReauthDialog, setShowReauthDialog] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  const updateStatsInFirestore = useCallback(async (updates: any) => {
    if (user) {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, updates);
    }
  }, [user]);

  useEffect(() => {
    let unsubscribeProfile: () => void = () => {};

    // Fetch system-wide settings once on load
    getSystemSettings().then(setSystemSettings).catch(err => {
      console.error("Failed to fetch system settings on load", err);
    });
    getRewardSettings().then(setRewardSettings).catch(err => {
        console.error("Failed to fetch reward settings on load", err);
    });
    getChallenges().then(challenges => {
        setChallenges(challenges.filter(c => c.published));
    }).catch(err => {
        console.error("Failed to fetch challenges on load", err);
    });


    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      unsubscribeProfile();

      if (user) {
        setUser(user);
        const userDocRef = doc(db, 'users', user.uid);
        setLoading(true);

        const currentSystemSettings = await getSystemSettings();
        setSystemSettings(currentSystemSettings);

        unsubscribeProfile = onSnapshot(userDocRef, async (userDoc) => {
          let profileData: UserProfile;

          if (userDoc.exists()) {
            profileData = userDoc.data() as UserProfile;
          } else {
            profileData = {
              name: user.displayName || 'Anonymous Learner',
              email: user.email || '',
              photoURL: user.photoURL ?? '',
              streak: 0,
              coins: currentSystemSettings.defaultStartingCoins ?? 100,
              trackProgress: {},
              streakFreezes: 0,
              unitQuizRetakesAvailable: 0,
              levelAssessmentRetakesAvailable: 0,
              finalExamRetakesAvailable: 0,
              challengeProgress: {},
              challengesLastReset: {
                daily: Timestamp.now(),
                weekly: Timestamp.now(),
              },
              unlockedCurriculumIds: [],
              isAdmin: false,
            };
            await setDoc(userDocRef, profileData);
          }

          const resetUpdates = await handleChallengeResets(profileData);
          const providerUpdates = getProviderDataUpdates(user, profileData);
          const allUpdates = { ...resetUpdates, ...providerUpdates };

          if (Object.keys(allUpdates).length > 0) {
            await updateDoc(userDocRef, allUpdates);
          }
          
          setUserProfile(profileData);
          
          if (currentSystemSettings.emailVerificationRequired && !user.emailVerified) {
             if (pathname !== '/verify-email') router.push('/verify-email');
          } else if (pathname === '/login' || pathname === '/verify-email') {
             router.push('/');
          }
          
          setLoading(false);
        }, (error) => {
          console.error("Error listening to user profile:", error);
          setLoading(false);
        });
      } else {
        setUser(null);
        setUserProfile(null);
        if (protectedRoutes.some((route) => pathname.startsWith(route))) {
          router.push('/login');
        }
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      unsubscribeProfile();
    };
  }, [pathname, router]);

  const handleChallengeResets = async (profile: UserProfile): Promise<Partial<UserProfile>> => {
    const updates: any = {};
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lastDailyReset = profile.challengesLastReset?.daily?.toDate() || new Date(0);
    
    if (lastDailyReset < today) {
        updates.challengeProgress = { ...(profile.challengeProgress || {}) };
        challenges.filter(c => c.category?.toLowerCase() === 'daily').forEach(c => {
            updates.challengeProgress[c.id] = { ...updates.challengeProgress[c.id], progress: 0 };
        });
        updates.challengesLastReset = { ...(profile.challengesLastReset || {}), daily: Timestamp.now() };
    }

    const dayOfWeek = now.getDay();
    const firstDayOfWeek = new Date(now.setDate(now.getDate() - dayOfWeek));
    firstDayOfWeek.setHours(0, 0, 0, 0);
    const lastWeeklyReset = profile.challengesLastReset?.weekly?.toDate() || new Date(0);

    if (lastWeeklyReset < firstDayOfWeek) {
        updates.challengeProgress = updates.challengeProgress || { ...(profile.challengeProgress || {}) };
        challenges.filter(c => c.category?.toLowerCase() === 'weekly').forEach(c => {
            if (c.id !== 'consistent_learner') { // Special case for streak-based challenges
                 updates.challengeProgress[c.id] = { ...updates.challengeProgress[c.id], progress: 0 };
            }
        });
        updates.challengesLastReset = { ...(updates.challengesLastReset || {}), weekly: Timestamp.now() };
    }
    return updates;
};


  const getProviderDataUpdates = (user: User, profileData: UserProfile): Partial<UserProfile> => {
    const providerUpdates: Partial<UserProfile> = {};
    if (user.displayName && user.displayName !== profileData.name) providerUpdates.name = user.displayName;
    if (user.photoURL && user.photoURL !== profileData.photoURL) providerUpdates.photoURL = user.photoURL;
    return providerUpdates;
  };
  
  const completeOnboarding = useCallback(async (answers: any) => {
    if (user) {
        const dataToSend: any = {};
        
        // This is the fix: ensure profession is always correctly assigned.
        if (answers.profession) {
            dataToSend.profession = answers.profession;
        } else {
             const professionKey = Object.keys(answers).find(k => k.toLowerCase().includes('profession'));
             if (professionKey && answers[professionKey]) {
                dataToSend.profession = answers[professionKey];
             }
        }
        
        if (!dataToSend.profession) {
            toast({
                title: "Profession Required",
                description: "You must select a profession to complete onboarding.",
                variant: 'destructive',
            });
            throw new Error("Profession is a required field and was not provided.");
        }

        const sanitizedAnswers = removeUndefinedValues(answers);
        const finalData = { ...sanitizedAnswers, ...dataToSend };
        
        await updateStatsInFirestore(finalData);
        toast({ title: "Welcome!", description: "Your profile has been set up." });
        router.push('/');
    } else {
        throw new Error("User not found.");
    }
  }, [user, router, toast, updateStatsInFirestore]);


  const savePlacementTestResults = useCallback(
    async (scores, totals) => {
      if (!user || !userProfile) throw new Error('User not found');
      const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
      const totalQuestions = Object.values(totals).reduce((a, b) => a + b, 0);
      const overallPercentage = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
      const calculatePercentage = (score: number, total: number) => total > 0 ? Math.round((score / total) * 100) : 0;
      const scoresToSave = {
        grammar: calculatePercentage(scores.grammar, totals.grammar),
        reading: calculatePercentage(scores.reading, totals.reading),
        listening: calculatePercentage(scores.listening, totals.listening),
        specialized: calculatePercentage(scores.specialized, totals.specialized),
        overall: overallPercentage,
      };
      const weakAreas: ('grammar' | 'reading' | 'listening' | 'specialized')[] = [];
      const WEAKNESS_THRESHOLD = 60;
      if (scoresToSave.grammar < WEAKNESS_THRESHOLD) weakAreas.push('grammar');
      if (scoresToSave.reading < WEAKNESS_THRESHOLD) weakAreas.push('reading');
      if (scoresToSave.listening < WEAKNESS_THRESHOLD) weakAreas.push('listening');
      if (scoresToSave.specialized < WEAKNESS_THRESHOLD) weakAreas.push('specialized');
      const skillAnalysis = { weakAreas };
      await updateStatsInFirestore({ placementScores: scoresToSave, skillAnalysis });
      return scoresToSave;
    },
    [user, userProfile, updateStatsInFirestore]
  );

  const uploadProfilePicture = useCallback(
    async (file: File) => {
      if (!user) throw new Error('You must be logged in to upload a picture.');
      const storage = getStorage();
      const storageRef = ref(storage, `profile-pictures/${user.uid}`);
      try {
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        await updateProfile(user, { photoURL: downloadURL });
        await updateStatsInFirestore({ photoURL: downloadURL });
        toast({ title: 'Profile Picture Updated', description: 'Your new photo has been saved.' });
      } catch (error) {
        console.error('Error uploading profile picture:', error);
        toast({ title: 'Upload Failed', description: 'Could not upload your profile picture.', variant: 'destructive' });
        throw error;
      }
    },
    [user, updateStatsInFirestore, toast]
  );

  const deleteCurrentUserAccount = useCallback(async () => {
    try {
      await deleteUserAccount();
      toast({ title: 'Account Deleted', description: 'Your account has been successfully deleted.' });
    } catch (error) {
      console.error('Error deleting account in context:', error);
      const err = error as any;
      if (err?.code === 'auth/requires-recent-login') {
        setShowReauthDialog(true);
      } else {
        toast({ title: 'Error Deleting Account', description: 'An unexpected error occurred. Please try again.', variant: 'destructive' });
      }
    }
  }, [toast]);

  const reauthenticate = async (password: string) => {
    if (!user) throw new Error("No user to re-authenticate.");
    if (!user.email) throw new Error("User email is not available.");
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);
  }

  const handleReauthAndDelete = async (password: string) => {
    try {
        await reauthenticate(password);
        await deleteCurrentUserAccount();
        setShowReauthDialog(false);
    } catch(error) {
        console.error("Re-authentication failed", error);
        const err = error as any;
        if(err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
            toast({ title: 'Incorrect Password', description: 'The password you entered is incorrect. Please try again.', variant: 'destructive' });
        } else {
             toast({ title: 'Error', description: 'An error occurred during re-authentication.', variant: 'destructive' });
        }
    }
  }

  const saveLessonFeedback = useCallback(
    async (lessonId: string, rating: number, comment?: string) => {
      if (!userProfile?.lessonProgress?.[lessonId]?.completed) {
        toast({ title: 'Feedback Error', description: 'You can only leave feedback on completed lessons.', variant: 'destructive' });
        return;
      }
      if (userProfile.lessonProgress[lessonId].feedback) {
        toast({ title: 'Feedback Already Submitted', description: 'You have already left feedback for this lesson.', variant: 'destructive' });
        return;
      }
      const feedbackData = { rating, comment: comment || '', submittedAt: Timestamp.now() };
      const updatePath = `lessonProgress.${lessonId}.feedback`;
      await updateStatsInFirestore({ [updatePath]: feedbackData });
      toast({ title: 'Thank You!', description: 'Your feedback has been submitted successfully.' });
    },
    [userProfile, updateStatsInFirestore, toast]
  );

  const addCoins = useCallback((amount: number) => {
    if (userProfile) updateStatsInFirestore({ coins: (userProfile.coins || 0) + amount });
  }, [userProfile, updateStatsInFirestore]);

  const incrementStreak = useCallback(() => {
    if (userProfile) {
        const newStreak = (userProfile.streak || 0) + 1;
        updateStatsInFirestore({ streak: newStreak });
        updateChallenge('consistent_learner', { absoluteValue: newStreak });
    }
  }, [userProfile, updateStatsInFirestore]);

  const purchaseItem = useCallback(async (itemId: string, price: number) => {
    if (!userProfile || !user) throw new Error('You must be logged in to make a purchase.');
    if (userProfile.coins < price) throw new Error('You do not have enough coins.');
    const updates: any = { coins: userProfile.coins - price };
    
    switch(itemId) {
        case 'streak-freeze':
            if ((userProfile.streakFreezes ?? 0) >= 2) throw new Error('You have reached the maximum limit for Streak Freezes.');
            updates.streakFreezes = (userProfile.streakFreezes ?? 0) + 1;
            break;
        case 'unit-quiz-retake':
            updates.unitQuizRetakesAvailable = (userProfile.unitQuizRetakesAvailable ?? 0) + 1;
            break;
        case 'level-assessment-retake':
            updates.levelAssessmentRetakesAvailable = (userProfile.levelAssessmentRetakesAvailable ?? 0) + 1;
            break;
        case 'final-exam-retake':
            updates.finalExamRetakesAvailable = (userProfile.finalExamRetakesAvailable ?? 0) + 1;
            break;
        default:
             throw new Error('Unknown item ID.');
    }

    await updateStatsInFirestore(updates);
  }, [user, userProfile, updateStatsInFirestore]);

  const purchaseCurriculum = useCallback(async (curriculumId: string, price: number) => {
    if (!userProfile || !user) throw new Error('You must be logged in.');
    
    if (userProfile.coins < price) throw new Error('You do not have enough coins.');
    if (userProfile.unlockedCurriculumIds?.includes(curriculumId)) throw new Error('You already own this track.');

    const currentLearningPlans = userProfile.learningPlans || {};

    const updates: any = {
        coins: userProfile.coins - price,
        unlockedCurriculumIds: [...(userProfile.unlockedCurriculumIds || []), curriculumId],
    };
    
    // Set profession based on the first track purchased, if not already set.
    if (!userProfile.profession) {
        const curriculum = await getCurriculum(curriculumId);
        if (curriculum?.professions?.[0]) {
            updates.profession = curriculum.professions[0];
        }
    }
    
    const units = await getUnitsForCurriculum(curriculumId);
    if (units.length > 0) {
        const sortedUnits = units.sort((a,b) => a.order - b.order);
        updates.learningPlans = {
            ...currentLearningPlans,
            [curriculumId]: {
                currentUnitId: sortedUnits[0].id
            }
        };
    } else {
        console.warn(`Purchased curriculum ${curriculumId} has no units. Learning plan not set.`);
    }


    await updateStatsInFirestore(updates);
  }, [user, userProfile, updateStatsInFirestore]);

  const getChallengeUpdatePayload = useCallback((profile, challengeId, options) => {
    const challenge = challenges.find(c => c.id === challengeId);
    if (!challenge) return { updates: {}, rewardToast: null };
    const currentProgress = profile.challengeProgress?.[challengeId] || { progress: 0 };
    if (currentProgress.progress >= challenge.goal) return { updates: {}, rewardToast: null };
    let newProgressValue = currentProgress.progress;
    if (options.increment) newProgressValue += options.increment;
    if (options.absoluteValue !== undefined) newProgressValue = options.absoluteValue;
    newProgressValue = Math.min(newProgressValue, challenge.goal);
    if (newProgressValue === currentProgress.progress) return { updates: {}, rewardToast: null };
    const challengeUpdatePath = `challengeProgress.${challengeId}.progress`;
    let updates: any = { [challengeUpdatePath]: newProgressValue };
    let rewardToast = null;
    if (newProgressValue >= challenge.goal) {
      if (rewardSettings && challenge.coinReward > 0) {
        updates.coins = (profile.coins || 0) + challenge.coinReward;
        rewardToast = { title: 'Challenge Complete!', description: `You completed "${challenge.title}". Reward: +${challenge.coinReward} Coins` };
      }
    }
    return { updates, rewardToast };
  }, [rewardSettings, challenges]);

  const updateChallenge = useCallback(async (challengeId, options = {}) => {
    if (!userProfile || !user) return;
    const { updates, rewardToast } = getChallengeUpdatePayload(userProfile, challengeId, options);
    if (Object.keys(updates).length > 0) {
      await updateStatsInFirestore(updates);
      if (rewardToast) toast(rewardToast);
    }
  }, [user, userProfile, updateStatsInFirestore, toast, getChallengeUpdatePayload]);

  const markLessonAsComplete = useCallback(async (curriculumId: string, lessonId: string, quizScore: number) => {
    if (!userProfile || !rewardSettings || !user || !userProfile.learningPlans) throw new Error('User profile, plan or rewards not available.');
    const PASSING_THRESHOLD = 70;
    if (userProfile.lessonProgress?.[lessonId]?.completed) {
        toast({ title: 'Already Completed', description: 'You have already passed the quiz for this lesson.' });
        return;
    }
    if (quizScore < PASSING_THRESHOLD) {
        toast({ title: 'Try Again', description: `You need to score at least ${PASSING_THRESHOLD}% to pass.`, variant: 'destructive' });
        return;
    }
    
    if (!userProfile.unlockedCurriculumIds?.includes(curriculumId)) {
        console.error("User tried to complete a lesson from a track they have not unlocked.");
        return;
    }
    
    const coinsGained = (rewardSettings.lessonCompletion || 0) + (rewardSettings.quizAfterLesson || 0);
    const updates: any = {
        [`lessonProgress.${lessonId}`]: { completed: true, quizScore },
        coins: (userProfile.coins || 0) + coinsGained,
    };
    
    // Fetch all lessons for the specific curriculum to calculate progress correctly
    const allLessonsInTrack = await getAllLessonsForCurriculum(curriculumId);
    
    // Count completed lessons ONLY within this track
    const completedLessonsInTrack = allLessonsInTrack.filter(
        lesson => (userProfile.lessonProgress?.[lesson.id]?.completed || lesson.id === lessonId)
    ).length;

    if (allLessonsInTrack.length > 0) {
        updates[`trackProgress.${curriculumId}`] = Math.round((completedLessonsInTrack / allLessonsInTrack.length) * 100);
    }

    const dailyChallengesToUpdate = ['first_lesson_of_day', 'dedicated_learner'];
    dailyChallengesToUpdate.forEach(id => {
        const { updates: challengeUpdates, rewardToast } = getChallengeUpdatePayload(userProfile, id, { increment: 1 });
        Object.assign(updates, challengeUpdates);
        if(rewardToast) {
            // Delay toast slightly to not overwhelm the user
            setTimeout(() => toast(rewardToast), 500);
        }
    });

    if(quizScore >= 80) {
        const { updates: challengeUpdates, rewardToast } = getChallengeUpdatePayload(userProfile, 'quiz_ace', { increment: 1 });
        Object.assign(updates, challengeUpdates);
        if(rewardToast) {
            setTimeout(() => toast(rewardToast), 500);
        }
    }

    await updateStatsInFirestore(updates);
    incrementStreak(); // This will handle its own update + toast
    toast({ title: 'Lesson Complete!', description: `You earned +${coinsGained} Coins.` });
  }, [user, userProfile, rewardSettings, updateStatsInFirestore, toast, getChallengeUpdatePayload, incrementStreak]);
  
  const markUnitQuizAttempt = useCallback(async (curriculumId: string, unitId: string, score: number, passPercentage: number) => {
    if (!userProfile || !rewardSettings || !user) throw new Error('User profile or rewards not available.');

    const currentUnitProgress = userProfile.unitProgress?.[unitId] || { finalQuizAttempts: 0, passedQuiz: false };
    const userDocRef = doc(db, 'users', user.uid);
    const batch = writeBatch(db);
    const updates: any = {};
    const passed = score >= passPercentage;
    let nextUnitPath: string | null = null;

    updates[`unitProgress.${unitId}.finalQuizAttempts`] = (currentUnitProgress.finalQuizAttempts || 0) + 1;

    if (passed && !currentUnitProgress.passedQuiz) {
        updates[`unitProgress.${unitId}.passedQuiz`] = true;
        const coinsGained = rewardSettings.finalQuizCompletion || 0;
        if (coinsGained > 0) {
            updates.coins = (userProfile.coins || 0) + coinsGained;
        }
        toast({ title: 'Unit Passed!', description: `Congratulations! You earned ${coinsGained} coins.` });
        
        const allUnits = await getUnitsForCurriculum(curriculumId);
        const currentUnit = allUnits.find(u => u.id === unitId);
        if (currentUnit) {
            const nextUnit = allUnits.find(u => u.order === currentUnit.order + 1);
            if (nextUnit) {
                updates[`learningPlans.${curriculumId}.currentUnitId`] = nextUnit.id;
                const nextUnitLessons = await getLessonsForUnit(curriculumId, nextUnit.id);
                if (nextUnitLessons.length > 0) {
                   nextUnitPath = `/learn/${curriculumId}/${nextUnitLessons[0].slug}?unitId=${nextUnit.id}`;
                }
                toast({ title: 'Next Unit Unlocked!', description: `You can now start: ${nextUnit.title}` });
            } else {
                toast({ title: 'Curriculum Complete!', description: 'You have completed all units in this track!' });
            }
        }
    } else if (!passed) {
        if ((userProfile.unitQuizRetakesAvailable || 0) > 0) {
           updates.unitQuizRetakesAvailable = (userProfile.unitQuizRetakesAvailable ?? 0) - 1;
           toast({ title: 'Quiz Failed', description: `You scored ${score}%. A retry token was used.`, variant: 'destructive' });
        } else {
           toast({ title: 'Quiz Failed', description: `You scored ${score}%. You need ${passPercentage}% to pass.`, variant: 'destructive' });
        }
    }

    batch.update(userDocRef, updates);
    await batch.commit();
    return { passed, nextUnitPath };
  }, [user, userProfile, rewardSettings, toast]);

  const markLevelAssessmentAttempt = useCallback(async (levelCode, score, passPercentage) => {
      if (!userProfile || !rewardSettings || !user || !userProfile.learningPlans) throw new Error('User profile or rewards not available.');
      const curriculumId = Object.keys(userProfile.learningPlans)[0];
      const currentProgress = userProfile.levelAssessmentProgress?.[levelCode] || { attempts: 0, passed: false, score: 0 };
      const updates: any = {};
      const passed = score >= passPercentage;
      const userDocRef = doc(db, 'users', user.uid);
      const batch = writeBatch(db);

      updates[`levelAssessmentProgress.${levelCode}.attempts`] = (currentProgress.attempts || 0) + 1;
      updates[`levelAssessmentProgress.${levelCode}.score`] = score;

      if (passed && !currentProgress.passed) {
          updates[`levelAssessmentProgress.${levelCode}.passed`] = true;
          const coinsGained = rewardSettings.levelAssessmentCompletion || 0;
          if (coinsGained > 0) {
              updates.coins = (userProfile.coins || 0) + coinsGained;
          }
          toast({ title: 'Level Assessment Passed!', description: `Congratulations! You earned ${coinsGained} coins.` });
          
          const allUnitsInCurriculum = await getUnitsForCurriculum(curriculumId);
          const allUnitsInLevel = allUnitsInCurriculum.filter(u => u.unitCode.startsWith(levelCode));

          let lessonProgressSnapshot = { ...(userProfile.lessonProgress || {}) };
          
          for (const unit of allUnitsInLevel) {
              updates[`unitProgress.${unit.id}.passedQuiz`] = true;
              const lessonsInUnit = await getLessonsForUnit(curriculumId, unit.id);
              for (const lesson of lessonsInUnit) {
                  updates[`lessonProgress.${lesson.id}`] = { completed: true, quizScore: 100 };
                  lessonProgressSnapshot[lesson.id] = { completed: true, quizScore: 100, feedback: lessonProgressSnapshot[lesson.id]?.feedback };
              }
          }
          
          const allCurriculumLessons = await getAllLessonsForCurriculum(curriculumId);
          
          const completedLessonCount = Object.keys(lessonProgressSnapshot).filter(lessonId => 
             allCurriculumLessons.some(l => l.id === lessonId) && lessonProgressSnapshot[lessonId].completed
          ).length;

          if (allCurriculumLessons.length > 0) {
            updates[`trackProgress.${curriculumId}`] = Math.min(100, Math.round((completedLessonCount / allCurriculumLessons.length) * 100));
          }

          const lastUnitInLevel = allUnitsInLevel.sort((a,b) => b.order - a.order)[0];
          const nextUnit = allUnitsInCurriculum.find(u => u.order > lastUnitInLevel.order);
          
          if (nextUnit) {
              updates[`learningPlans.${curriculumId}.currentUnitId`] = nextUnit.id;
              toast({ title: 'Next Level Unlocked!', description: `You can now start: ${nextUnit.title}` });
          }

      } else if (!passed) {
          toast({ title: 'Assessment Failed', description: `You scored ${score}%. You need ${passPercentage}% to pass. Review the material and try again.`, variant: 'destructive' });
      }
      
      batch.update(userDocRef, updates);
      await batch.commit();
      return { passed };
  }, [user, userProfile, rewardSettings, toast]);
  
  const markFinalExamAttempt = useCallback(async (curriculumId, score, passPercentage) => {
      if (!userProfile || !rewardSettings || !user) throw new Error('User profile or rewards not available.');
      const currentProgress = userProfile.finalExamProgress?.[curriculumId] || { attempts: 0, passed: false, score: 0 };
      const updates: any = {};
      const passed = score >= passPercentage;

      updates[`finalExamProgress.${curriculumId}.attempts`] = (currentProgress.attempts || 0) + 1;
      updates[`finalExamProgress.${curriculumId}.score`] = score;

      if (passed && !currentProgress.passed) {
          updates[`finalExamProgress.${curriculumId}.passed`] = true;
          updates[`trackProgress.${curriculumId}`] = 100;

          const coinsGained = rewardSettings.finalTrackExamCompletion || 0;
          if (coinsGained > 0) {
              updates.coins = (userProfile.coins || 0) + coinsGained;
          }
          
          const curriculum = await getCurriculum(curriculumId);
          if (curriculum) {
              const certName = userProfile.certificateFullName || userProfile.name;
              await createCertificate(user.uid, certName, curriculumId, curriculum.title);
          }

          toast({ title: 'Track Mastered!', description: `Congratulations! You earned ${coinsGained} coins and are now eligible for a certificate.` });
      } else if (!passed) {
          toast({ title: 'Exam Failed', description: `You scored ${score}%. You need ${passPercentage}% to pass.`, variant: 'destructive' });
      }
      
      await updateStatsInFirestore(updates);
      return { passed };
  }, [user, userProfile, rewardSettings, toast, updateStatsInFirestore]);

  const saveCertificateVerificationData = useCallback(async (curriculumId: string, data) => {
    if (!user || !userProfile) throw new Error('User not found.');
    
    const updates = {
        ...data,
        isVerifiedForCertificate: true,
    };

    await updateStatsInFirestore(updates);

    // Now generate the certificate with the verified name
    const curriculum = await getCurriculum(curriculumId);
    if (curriculum) {
        await createCertificate(user.uid, data.certificateFullName, curriculumId, curriculum.title);
    }

    toast({ title: "Details Confirmed!", description: "Your certificate is now available on your profile page."});

  }, [user, userProfile, updateStatsInFirestore, toast]);
  
  const completeFlashcardSet = useCallback(async (lessonId: string) => {
    if (!userProfile || !rewardSettings || !user) {
        console.error("Cannot complete flashcard set: user or settings not loaded.");
        return;
    }
    
    // Prevent duplicate rewards
    if (userProfile.completedFlashcardSets?.includes(lessonId)) {
        return;
    }

    const coinsGained = rewardSettings.flashcardSetCompletion || 0;
    const updates: any = {};
    
    if (coinsGained > 0) {
        updates.coins = (userProfile.coins || 0) + coinsGained;
    }
    
    updates.completedFlashcardSets = [
        ...(userProfile.completedFlashcardSets || []),
        lessonId
    ];

    const { updates: challengeUpdates, rewardToast } = getChallengeUpdatePayload(userProfile, 'vocabulary_builder', { increment: 1 });
    Object.assign(updates, challengeUpdates);
    if(rewardToast) {
        setTimeout(() => toast(rewardToast), 500);
    }

    await updateStatsInFirestore(updates);
    
    if (coinsGained > 0) {
        toast({
            title: "🎉 Great job!",
            description: `You finished a set and earned ${coinsGained} coins!`,
        });
    }
  }, [user, userProfile, rewardSettings, updateStatsInFirestore, toast, getChallengeUpdatePayload]);

  const completeGrammarTopic = useCallback(async (topic: string) => {
    if (!userProfile || !rewardSettings || !user) {
        console.error("Cannot complete grammar topic: user or settings not loaded.");
        return;
    }
    
    // Prevent duplicate rewards
    if (userProfile.completedGrammarTopics?.includes(topic)) {
        return;
    }

    const updates: any = {
        completedGrammarTopics: [
            ...(userProfile.completedGrammarTopics || []),
            topic,
        ],
    };
    
    const { updates: challengeUpdates, rewardToast } = getChallengeUpdatePayload(userProfile, 'grammar_guru', { increment: 1 });
    Object.assign(updates, challengeUpdates);
    if(rewardToast) {
        setTimeout(() => toast(rewardToast), 500);
    }

    await updateStatsInFirestore(updates);
    
    toast({
        title: "Topic Mastered!",
        description: `You've completed all exercises for the "${topic.replace(/_/g, ' ')}" topic.`,
    });
  }, [user, userProfile, updateStatsInFirestore, toast, getChallengeUpdatePayload]);



  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const value: AuthContextType = {
    user,
    userProfile,
    loading,
    addCoins,
    incrementStreak,
    purchaseItem,
    purchaseCurriculum,
    updateChallenge,
    completeOnboarding,
    savePlacementTestResults,
    uploadProfilePicture,
    deleteCurrentUserAccount,
    markLessonAsComplete,
    markUnitQuizAttempt,
    markLevelAssessmentAttempt,
    markFinalExamAttempt,
    saveLessonFeedback,
    saveCertificateVerificationData,
    completeFlashcardSet,
    completeGrammarTopic,
  };

  return (
      <AuthContext.Provider value={value}>
        {children}
        <ReauthenticationDialog
            isOpen={showReauthDialog}
            onOpenChange={setShowReauthDialog}
            onConfirm={handleReauthAndDelete}
        />
      </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
