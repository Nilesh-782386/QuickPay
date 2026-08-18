const net = require('net');

const PortManager = {
  killPort: async (port) => {
    // Removed external dependency on 'kill-port' to avoid install issues.
    // For local development, we skip forcing kills and proceed.
    console.log(`🛠️  [PortManager]: Skipping kill for port ${port}`);
  },

  findAvailablePort: async (startPort, endPort) => {
    for (let port = startPort; port <= endPort; port++) {
      if (await PortManager.isPortAvailable(port)) {
        return port;
      }
    }
    throw new Error(`No available ports found in range ${startPort}-${endPort}`);
  },

  isPortAvailable: (port) => {
    return new Promise((resolve) => {
      const server = net.createServer();
      server.once('error', () => resolve(false));
      server.once('listening', () => {
        server.close();
        resolve(true);
      });
      server.listen(port);
    });
  }
};

module.exports = PortManager;