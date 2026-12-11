(function () {
  "use strict";
  const URL = "https://zczssstnolqlcrdbgpzr.supabase.co";
  const PUBLISHABLE_KEY = "sb_publishable_gLvo1HXcOfmMTkG1PVq89g_Nkq6hdAi";

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("[Vivos para Servir] No se pudo cargar supabase-js.");
    window.VPS_SUPABASE_READY = Promise.reject(new Error("SDK de Supabase no disponible"));
    return;
  }

  const client = window.supabase.createClient(URL, PUBLISHABLE_KEY, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  });

  window.vpsSupabase = client;
  window.VPS_SUPABASE_CONFIG = Object.freeze({ url: URL, project: "zczssstnolqlcrdbgpzr" });
  window.VPS_SUPABASE_READY = (async function () {
    const { data, error } = await client
      .from("courses")
      .select("id, slug, name, language, status")
      .eq("status", "published")
      .order("name");

    if (error) throw error;
    window.VPS_PUBLISHED_COURSES = data || [];
    window.dispatchEvent(new CustomEvent("vps:supabase-ready", {
      detail: { courses: window.VPS_PUBLISHED_COURSES }
    }));
    console.info("[Vivos para Servir] Conexión Supabase establecida.", {
      cursosPublicados: window.VPS_PUBLISHED_COURSES.length
    });
    return { client: client, courses: window.VPS_PUBLISHED_COURSES };
  })().catch(function (error) {
    console.error("[Vivos para Servir] Error de conexión:", error.message);
    window.dispatchEvent(new CustomEvent("vps:supabase-error", {
      detail: { message: error.message }
    }));
    throw error;
  });
})();