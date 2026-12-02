import { parseConversation } from "@/lib/chat";
import type { ChatRequest } from "@/lib/chat";
import { askAboutMe } from "@/lib/openrouter";
import { addressOf } from "@/lib/presence";
import { allowRequest, allowToday } from "@/lib/rate-limit";

const NO_STORE = { "Cache-Control": "no-store" };

const readBody = async (request: Request) => {
  try {
    // SAFETY: only a shape to check against; parseConversation validates every field
    return (await request.json()) as ChatRequest | null;
  } catch {
    return null;
  }
};

export const POST = async (request: Request) => {
  const messages = parseConversation(await readBody(request));

  if (!messages) {
    return Response.json(
      { error: "bad request" },
      { headers: NO_STORE, status: 400 }
    );
  }

  // The visitor's own address, as Cloudflare gives it: the proxy replaces
  // X-Forwarded-For with Cloudflare's, which would lump visitors together
  if (!allowRequest(addressOf(request))) {
    return Response.json(
      { error: "too many questions" },
      { headers: NO_STORE, status: 429 }
    );
  }

  if (!allowToday()) {
    return Response.json(
      { error: "done for today" },
      { headers: NO_STORE, status: 503 }
    );
  }

  try {
    return Response.json(
      { reply: await askAboutMe(messages) },
      { headers: NO_STORE }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "no answer" },
      { headers: NO_STORE, status: 502 }
    );
  }
};
