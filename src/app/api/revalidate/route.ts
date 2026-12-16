import { revalidatePath, revalidateTag } from "next/cache";
import {
  PXLPEAK_CMS_TAG,
  PXLPEAK_SITE_KEY,
  SIGNATURE_HEADER,
  verifyRefreshSignature,
} from "@/lib/pxlpeak-cms";

export async function POST(req: Request): Promise<Response> {
  const secret = process.env.PXLPEAK_SITE_SECRET?.trim();
  if (!secret) {
    return Response.json(
      { error: "Revalidation is not configured" },
      { status: 503 },
    );
  }

  const body = await req.text();
  const valid = await verifyRefreshSignature(
    secret,
    body,
    req.headers.get(SIGNATURE_HEADER),
    PXLPEAK_SITE_KEY,
  );
  if (!valid) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag(PXLPEAK_CMS_TAG, { expire: 0 });
  revalidatePath("/portfolio");
  revalidatePath("/portfolio/[slug]", "page");
  revalidatePath("/sitemap.xml");

  return Response.json({ refreshed: true, tag: PXLPEAK_CMS_TAG });
}
