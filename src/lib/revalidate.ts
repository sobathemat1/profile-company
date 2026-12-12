export async function triggerRevalidate(paths?: string[]) {
  try {
    await fetch("/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(paths ? { paths } : {}),
    });
  } catch {
    // Non-fatal: public pages will still revalidate on next ISR cycle
  }
}
