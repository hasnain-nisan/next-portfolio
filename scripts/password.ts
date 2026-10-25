import { emitKeypressEvents } from "node:readline";

export async function readPassword(label: string): Promise<string> {
  if (!process.stdin.isTTY)
    throw new Error(
      "Run this command in an interactive terminal, or provide ADMIN_PASSWORD through a temporary environment variable.",
    );
  emitKeypressEvents(process.stdin);
  process.stdout.write(label);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  return new Promise((resolve, reject) => {
    let password = "";
    function cleanup() {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdin.removeListener("keypress", keypress);
      process.stdout.write("\n");
    }
    function keypress(character: string, key: { name?: string; ctrl?: boolean }) {
      if (key.ctrl && key.name === "c") {
        cleanup();
        reject(new Error("Cancelled."));
      } else if (key.name === "return") {
        cleanup();
        resolve(password);
      } else if (key.name === "backspace") password = password.slice(0, -1);
      else if (character && !key.ctrl) password += character;
    }
    process.stdin.on("keypress", keypress);
  });
}
