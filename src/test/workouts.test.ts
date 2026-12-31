import { afterEach, describe, expect, it, vi } from "vitest";
import { createExerciseId, WORKOUT_DAYS } from "@/lib/workouts";

afterEach(() => vi.unstubAllGlobals());

describe("workout setup", () => {
  it("has six distinct workout days", () => {
    expect(WORKOUT_DAYS).toHaveLength(6);
    expect(new Set(WORKOUT_DAYS.map((day) => day.id)).size).toBe(6);
  });

  it("creates exercise IDs without requiring randomUUID", () => {
    vi.stubGlobal("crypto", {
      getRandomValues: (bytes: Uint8Array) => bytes.fill(15),
    });
    expect(createExerciseId()).toBe("0f".repeat(16));
  });
});
