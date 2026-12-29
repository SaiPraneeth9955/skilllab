import { freemem, totalmem } from "node:os";
import { spawn } from "node:child_process";
const available = () => Math.floor(freemem() / 1048576);
const free = available();
console.log(
  JSON.stringify({
    availableMiB: free,
    totalMiB: Math.floor(totalmem() / 1048576),
    requiredMiB: 6144,
    reserveMiB: 4096,
  }),
);
if (free < 6144) {
  console.error("Heavy workload deferred.");
  process.exit(2);
}
const [command, ...args] = process.argv.slice(2);
if (command) {
  const child = spawn(command, args, { stdio: "inherit", shell: false });
  const monitor = setInterval(() => {
    if (available() < 4352) {
      console.error(
        "Memory approaching reserve. Stopping the project process.",
      );
      child.kill("SIGTERM");
    }
  }, 500);
  child.on("exit", (code) => {
    clearInterval(monitor);
    process.exitCode = code ?? 1;
  });
}
