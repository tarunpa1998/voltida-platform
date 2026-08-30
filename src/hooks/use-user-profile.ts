import { useCallback, useEffect, useState } from "react";
import type { UpdateUserProfileInput, UserProfile } from "@/types/user-profile";
import { profileService } from "@/services/profileService";

export function useUserProfile(userId = "demo-user", siteId = "demo-site-klagenfurt") {
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    profileService.getSynchronousProfile(userId),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await profileService.getUserProfile(userId, siteId);
      setProfile(data);
    } catch (err) {
      console.error("Failed to fetch user profile:", err);
    } finally {
      setIsLoading(false);
    }
  }, [userId, siteId]);

  useEffect(() => {
    // Synchronously ensure state is aligned immediately on userId change
    setProfile(profileService.getSynchronousProfile(userId));
    fetchProfile();
  }, [fetchProfile, userId]);

  const updateProfile = useCallback(
    async (input: UpdateUserProfileInput): Promise<UserProfile> => {
      try {
        setIsSaving(true);
        const updated = await profileService.updateUserProfile(userId, siteId, input);
        setProfile(updated);
        return updated;
      } finally {
        setIsSaving(false);
      }
    },
    [userId, siteId],
  );

  return {
    profile,
    isLoading,
    isSaving,
    updateProfile,
    refresh: fetchProfile,
  };
}
