import { describe, expect, it } from "vitest";
import { MAX_IMAGE_BYTES, prepareImage } from "./uploadValidation";

const file = (head: number[], size = 16, name = "Фото без расширения", type = "") => {
  const bytes = new Uint8Array(size);
  bytes.set(head);
  return new File([bytes], name, { type });
};
const JPEG = [0xff, 0xd8, 0xff, 0xe0];
const GIF = [...new TextEncoder().encode("GIF89a")];
const HEIC = [0, 0, 0, 24, ...new TextEncoder().encode("ftypheic")];

describe("prepareImage", () => {
  it("passes a normal photo through and takes the extension from its content", async () => {
    const photo = file(JPEG);
    expect(await prepareImage(photo)).toEqual({ file: photo, mime: "image/jpeg", ext: "jpg" });
  });

  it("rejects a file that is not an image even when it claims to be one", async () => {
    expect(await prepareImage(file([0x3c, 0x68, 0x74], 16, "a.jpg", "image/jpeg"))).toHaveProperty("error");
  });

  // Node has no image decoder, which is what a browser without HEIC support looks like.
  it("explains what to do when the browser cannot read HEIC", async () => {
    expect(await prepareImage(file(HEIC))).toEqual({ error: expect.stringContaining("HEIC") });
  });

  it("does not turn a large animation into a still picture", async () => {
    expect(await prepareImage(file(GIF, MAX_IMAGE_BYTES + 1))).toEqual({ error: expect.stringContaining("GIF") });
  });
});
