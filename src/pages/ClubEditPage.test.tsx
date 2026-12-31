// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const state = vi.hoisted(() => ({ roles: [] as string[], uploads: [] as string[], clubs: [] as Record<string, unknown>[], saved: [] as Record<string, unknown>[], user: { id: "owner-1" } }));

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: state.user, loading: false }) }));
vi.mock("@/hooks/useLanguage", () => ({ useLanguage: () => ({ t: (key: string) => key, lang: "ru" }) }));
vi.mock("@/components/CoordinatePicker", () => ({ default: () => null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({
        eq: () =>
          table === "user_roles"
            ? Promise.resolve({ data: state.roles.map((role) => ({ role })), error: null })
            : {
                limit: () => Promise.resolve({ data: state.clubs, error: null }),
                order: () => Promise.resolve({ data: [], error: null }),
              },
      }),
      update: (row: Record<string, unknown>) => ({
        eq: (_column: string, id: string) => ({
          select: () => {
            state.saved.push(row);
            return Promise.resolve({ data: [{ id }], error: null });
          },
        }),
      }),
      insert: (row: { role: string }) => {
        state.roles.push(row.role);
        return Promise.resolve({ error: null });
      },
    }),
    // Same rule as the storage policies: only an owner, only in their own folder.
    storage: {
      from: () => ({
        upload: (path: string) => {
          if (!state.roles.includes("club_owner") || !path.startsWith(`${state.user.id}/`))
            return Promise.resolve({ error: { message: "new row violates row-level security policy" } });
          state.uploads.push(path);
          return Promise.resolve({ error: null });
        },
      }),
    },
  },
}));

import ClubEditPage from "./ClubEditPage";

const photo = () => {
  const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const file = new File([bytes], "photo.jpg", { type: "image/jpeg" });
  // jsdom's Blob has no arrayBuffer()
  file.slice = () => ({ arrayBuffer: () => Promise.resolve(bytes.buffer) }) as unknown as Blob;
  return file;
};

const pickPhoto = async (index: number) => {
  const { container } = render(<MemoryRouter><ClubEditPage /></MemoryRouter>);
  await waitFor(() => expect(container.querySelectorAll('input[type="file"]')).toHaveLength(2));
  fireEvent.change(container.querySelectorAll('input[type="file"]')[index], { target: { files: [photo()] } });
};

describe("center photo upload", () => {
  beforeEach(() => { state.uploads.length = 0; state.clubs = []; state.saved = []; });
  afterEach(cleanup);

  it("lets someone adding their first center upload an avatar before saving", async () => {
    state.roles = ["parent"];
    await pickPhoto(0);
    await waitFor(() => expect(state.uploads).toEqual(["owner-1/avatar.jpg"]));
  });

  it("saves an owner's gallery photo in their own folder", async () => {
    state.roles = ["club_owner"];
    await pickPhoto(1);
    await waitFor(() => expect(state.uploads).toHaveLength(1));
    expect(state.uploads[0]).toMatch(/^owner-1\/gallery_/);
    expect(state.roles).toEqual(["club_owner"]);
    expect(state.saved).toEqual([]);
  });

  it("stores photos of an existing center right away, without age and price, keeping the old ones", async () => {
    state.roles = ["club_owner"];
    state.clubs = [{ id: "club-1", name_ru: "Центр", gallery: ["https://x/old.jpg"], price_from: null }];
    await pickPhoto(1);
    await waitFor(() => expect(state.saved).toHaveLength(1));
    expect(Object.keys(state.saved[0])).toEqual(["gallery"]);
    expect(state.saved[0].gallery).toEqual(["https://x/old.jpg", expect.stringMatching(/\/owner-1\/gallery_.*\.jpg$/)]);
  });

  it("stores a new avatar of an existing center right away", async () => {
    state.roles = ["club_owner"];
    state.clubs = [{ id: "club-1", gallery: [] }];
    await pickPhoto(0);
    await waitFor(() => expect(state.saved).toHaveLength(1));
    expect(Object.keys(state.saved[0])).toEqual(["avatar_url"]);
  });
});
