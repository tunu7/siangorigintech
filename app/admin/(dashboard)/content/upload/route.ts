import { NextResponse } from "next/server";
import {
  handleUpload,
  type HandleUploadBody,
} from "@vercel/blob/client";
import { isAdmin } from "@/lib/auth";
import {
  isLogoPath,
  LOGO_TYPES,
  MAX_LOGO_BYTES,
} from "@/lib/media";

// Issues short-lived client tokens so admins upload the logo straight to
// Blob.
export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as HandleUploadBody;

    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!isLogoPath(pathname)) throw new Error("Invalid upload.");

        return {
          allowedContentTypes: LOGO_TYPES,
          maximumSizeInBytes: MAX_LOGO_BYTES,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60 * 1000,
        };
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("LOGO UPLOAD TOKEN ERROR:", error);

    return NextResponse.json(
      { error: "Unable to upload the logo. Please try again." },
      { status: 400 }
    );
  }
}
