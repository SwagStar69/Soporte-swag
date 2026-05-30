const { execSync } = require('child_process');

const PORT = process.env.PORT || 3000;

function freePortWindows(port) {
  try {
    const out = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    const pids = new Set();
    for (const line of out.split('\n')) {
      if (!line.includes('LISTENING')) continue;
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && pid !== '0') pids.add(pid);
    }
    for (const pid of pids) {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
        console.log(`Puerto ${port} liberado (proceso ${pid}).`);
      } catch { /* ya cerrado */ }
    }
  } catch {
    /* puerto libre */
  }
}

if (process.platform === 'win32') freePortWindows(PORT);
