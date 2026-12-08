// Average output throughput over the full model request, including prompt processing.
export default function (pi) {
  let started;

  pi.on("session_start", (_event, ctx) => {
    started = undefined;
    ctx.ui.setStatus("tokens-per-second", "avg tok/s: --");
  });

  pi.on("message_start", (event, ctx) => {
    if (event.message.role !== "assistant") return;
    started = performance.now();
    ctx.ui.setStatus("tokens-per-second", "avg tok/s: measuring...");
  });

  pi.on("message_end", (event, ctx) => {
    if (event.message.role !== "assistant" || started === undefined) return;
    const seconds = (performance.now() - started) / 1000;
    started = undefined;
    const tokens = event.message.usage?.output;
    if (!Number.isFinite(tokens) || tokens <= 0 || seconds <= 0) {
      ctx.ui.setStatus("tokens-per-second", "avg tok/s: unavailable");
      return;
    }
    const rate = (tokens / seconds).toFixed(1);
    ctx.ui.setStatus(
      "tokens-per-second",
      `${rate} avg tok/s | ${tokens} output tokens | ${seconds.toFixed(1)}s`,
    );
  });
}
