import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import QRCode from 'qrcode'
import os from 'os'

// Get local IP address
function getLocalIpAddress(): string {
  const interfaces = os.networkInterfaces()
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address
      }
    }
  }
  return 'localhost'
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'qr-code-generator',
      configureServer(server) {
        server.httpServer?.once('listening', () => {
          const address = server.httpServer?.address()
          if (address && typeof address === 'object') {
            const ip = getLocalIpAddress()
            const port = address.port
            const url = `http://${ip}:${port}`
            
            console.log('\n\n')
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
            console.log('  📱 Scan this QR code with your phone:')
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
            
            QRCode.toString(url, { type: 'terminal', small: true }, (err, qr) => {
              if (!err) {
                console.log(qr)
                console.log(`  Local Network: ${url}`)
                console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
              }
            })
          }
        })
      },
    },
  ],
  server: {
    host: '0.0.0.0', // Allow external connections
    port: 5173,
  },
})
