import { secrets } from "base44:runtime";

export default async function (req) {
  try {
    const { query } = await req.json().catch(() => ({}));

    let apiKey = "";
    try {
      apiKey = secrets.get("TENOR_API_KEY") || "";
    } catch {
      apiKey = "";
    }

    if (!apiKey) {
      return Response.json({
        error: "GIF search isn't set up yet. Add a Tenor API key to the app's secrets to enable it.",
      });
    }

    const search = typeof query === "string" ? query.trim() : "";
    const endpoint = search ? "search" : "featured";
    const params = new URLSearchParams({
      key: apiKey,
      limit: "24",
      media_filter: "tinygif,gif",
      contentfilter: "high",
    });
    if (search) params.set("q", search);

    const res = await fetch(
      `https://tenor.googleapis.com/v2/${endpoint}?${params.toString()}`,
      { signal: AbortSignal.timeout(10000) }
    );

    if (!res.ok) {
      return Response.json({
        error: "GIFs can't load right now. Please try again later.",
      });
    }

    const data = await res.json();
    const results = (data.results || [])
      .map((gif) => ({
        id: gif.id,
        url:
          gif.media_formats?.tinygif?.url ||
          gif.media_formats?.gif?.url ||
          "",
        description: gif.content_description || "GIF",
      }))
      .filter((gif) => gif.url);

    return Response.json({ results });
  } catch (error) {
    return Response.json({
      error: "GIFs can't load right now. Please try again later.",
    });
  }
}