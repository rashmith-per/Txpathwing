/** A signed-in student or instructor's own profile. `role` is the first part of its address. */
import { useEffect, useSyncExternalStore } from "react";
import { apiRequest } from "../apiClient.js";
import { useAuth } from "../authContext.jsx";

export const readProfile = (role) => apiRequest(`/${role}/profile/`);
export const saveProfile = (role, body) => apiRequest(`/${role}/profile/`, { method: "PATCH", body });
export const removePhoto = (role) => apiRequest(`/${role}/profile/photo/`, { method: "DELETE" });

export function uploadPhoto(role, file) {
  const body = new FormData();
  body.append("photo", file, "photo.jpg");
  return apiRequest(`/${role}/profile/photo/`, { method: "POST", body });
}

/** The picture shown in the sidebar. Kept with its owner, so the next account never sees it. */
let mine = { owner: null, url: "" };
const listeners = new Set();
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function setMyPhoto(owner, url) {
  mine = { owner, url };
  listeners.forEach((listener) => listener());
}

export function useMyPhoto(role) {
  const { user } = useAuth();
  const stored = useSyncExternalStore(subscribe, () => mine);

  useEffect(() => {
    if (!user?.id) return;
    // Without the picture the initials are shown, so a failure here needs no message.
    readProfile(role).then((profile) => setMyPhoto(user.id, profile.photo)).catch(() => {});
  }, [role, user?.id]);

  return stored.owner === user?.id ? stored.url : "";
}
