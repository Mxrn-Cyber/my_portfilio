import React from "react";

// Faint "code on screens" backdrop behind the whole site (every page).
// It is plain text painted once on a fixed layer: no canvas, no animation,
// no filters, so it costs nothing while scrolling. Purely decorative.

const lines = (...rows) => rows.join("\n");

const CODE_A = lines(
  "import hashlib",
  "import base64",
  "",
  "def derive_key(passphrase, salt):",
  "    material = passphrase.encode() + salt",
  "    return hashlib.sha256(material).digest()",
  "",
  "def seal(message, key):",
  '    block = bytearray(message, "utf-8")',
  "    for i in range(len(block)):",
  "        block[i] ^= key[i % len(key)]",
  "    return base64.b64encode(block)",
  "",
  'if __name__ == "__main__":',
  '    key = derive_key("portfolio", b"\\x13\\x37")',
  '    print(seal("access granted", key))',
  "",
  "# audit: 0 open findings",
  "# next scan in 06:00:00",
  "",
  'const routes = ["/", "/skillset", "/project"];',
  "routes.forEach((path) => prerender(path));",
  "",
  "function prerender(path) {",
  "  const html = shell.replace(TITLE, meta[path]);",
  '  write(join(BUILD, path, "index.html"), html);',
  "}"
);

const CODE_B = lines(
  "function decryptMessage(message, key) {",
  '  let decryptedMessage = "";',
  "  let keyLength = key.length;",
  "  let keyIndex = 0;",
  "  for (let i = 0; i < message.length; i++) {",
  "    let charCode = message.charCodeAt(i);",
  "    let shift = key.charCodeAt(keyIndex % keyLength);",
  "    decryptedMessage += String.fromCharCode(charCode ^ shift);",
  "    keyIndex++;",
  "  }",
  "  return decryptedMessage;",
  "}",
  "",
  'const session = await openChannel({ cipher: "aes-256" });',
  'session.on("ready", () => verify(fingerprint));',
  'if (!verified) throw new Error("handshake failed");'
);

const CODE_C = lines(
  "server {",
  "  listen 443 ssl http2;",
  "  add_header X-Frame-Options SAMEORIGIN;",
  "  add_header X-Content-Type-Options nosniff;",
  "  location / {",
  "    try_files $uri /index.html;",
  "  }",
  "}",
  "",
  "SELECT id, title, stack",
  "  FROM projects",
  " WHERE live = true",
  " ORDER BY shipped_at DESC;"
);

const TERMINAL = lines(
  "$ nmap -sV --top-ports 20 10.0.4.0/24",
  "22/tcp open ssh    443/tcp open https",
  "$ npm audit",
  "found 0 vulnerabilities"
);

const MIRRORED = lines(
  "generate a random 16-byte key",
  "const key = crypto.getRandomValues(new Uint8Array(16));",
  "const iv = crypto.getRandomValues(new Uint8Array(12));",
  "encrypt the message using AES-256 in GCM mode",
  "return { iv, data: await subtle.encrypt(algo, key, bytes) };"
);

const PIDS = lines("3276", "4738", "5142", "6217", "7291", "8032", "8421", "9015", "9261", "9821");

const PROCESSES = lines(
  "PID    COMMAND    %CPU   TIME      PORTS      STATE",
  "1323   postgres   0.4    01:25:14  5432/tcp   running",
  "3276   node       14.6   00:52:07  3000/tcp   running",
  "4738   vite       3.1    00:08:37  5173/tcp   running",
  "5142   nginx      0.2    03:11:29  443/tcp    running",
  "7291   scanner    22.8   00:00:51  -          sleeping"
);

const CodeBackdrop = () => (
  <div className="code-backdrop" aria-hidden="true">
    <span className="code-frame code-frame-a" />
    <span className="code-frame code-frame-b" />
    <pre className="code-a">{CODE_A}</pre>
    <pre className="code-pids">{PIDS}</pre>
    <pre className="code-table">{PROCESSES}</pre>
    <pre className="code-b">{CODE_B}</pre>
    <pre className="code-c">{CODE_C}</pre>
    <pre className="code-term">{TERMINAL}</pre>
    <pre className="code-mirror">{MIRRORED}</pre>
  </div>
);

export default CodeBackdrop;
