"use client";

import { useSyncExternalStore } from "react";
import {
  BOTTOM_NAV_STORAGE_KEY,
  parseBottomNavEnabled,
} from "@/lib/mobile-nav";

/**
 * Preferensi "Navigasi bawah" (default tampil) yang dibagi antara drawer,
 * bottom nav, dan CTA lengket Tools. Aman bila localStorage diblokir.
 */
const listeners = new Set<() => void>();

function readPreference() {
  try {
    return parseBottomNavEnabled(
      window.localStorage.getItem(BOTTOM_NAV_STORAGE_KEY),
    );
  } catch {
    return true;
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function setBottomNavEnabled(enabled: boolean) {
  try {
    window.localStorage.setItem(BOTTOM_NAV_STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    // Mode privat / storage diblokir: preferensi hanya berlaku di sesi ini.
  }
  listeners.forEach((listener) => listener());
}

export function useBottomNavEnabled() {
  return useSyncExternalStore(subscribe, readPreference, () => true);
}
