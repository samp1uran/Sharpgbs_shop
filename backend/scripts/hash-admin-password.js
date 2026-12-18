const bcrypt = require("bcryptjs");

function readHidden(prompt) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== "function") {
      reject(new Error("Run this command in an interactive terminal so the password can be entered privately."));
      return;
    }

    let value = "";
    process.stdout.write(prompt);
    input.setRawMode(true);
    input.resume();

    function finish(error) {
      input.setRawMode(false);
      input.pause();
      input.removeListener("data", onData);
      process.stdout.write("\n");
      if (error) reject(error);
      else resolve(value);
    }

    function onData(chunk) {
      const character = chunk.toString();
      if (character === "\u0003") {
        finish(new Error("Password entry cancelled."));
      } else if (character === "\r" || character === "\n") {
        finish();
      } else if (character === "\u007f" || character === "\b") {
        value = value.slice(0, -1);
      } else {
        value += character;
      }
    }

    input.on("data", onData);
  });
}

async function main() {
  const password = await readHidden("Admin password (minimum 12 characters): ");
  if (password.length < 12) throw new Error("Use a password with at least 12 characters.");
  const hash = await bcrypt.hash(password, 12);
  process.stdout.write(`Set this value as ADMIN_PASSWORD_HASH in Render:\n${hash}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
