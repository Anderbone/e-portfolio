export function installShutdownHandler(stop: () => Promise<void>) {
  const shutdown = () => {
    void stop().finally(() => process.exit(0));
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}
