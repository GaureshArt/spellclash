import { networkInterfaces } from 'node:os'

// Only a direct local client should receive a suggested LAN address.
// Requests through a proxy keep their original browser origin.
export function wifiHost(request, interfaces = networkInterfaces()) {
  if (
    request.headers['x-forwarded-for'] ||
    request.headers.forwarded ||
    !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress)
  )
    return
  return Object.entries(interfaces)
    .filter(([name]) => !/^(docker|br-|veth|tun|tailscale|utun|wg)/i.test(name))
    .sort(([a], [b]) => Number(/^wl|wi-fi/i.test(b)) - Number(/^wl|wi-fi/i.test(a)))
    .flatMap(([, addresses]) => addresses ?? [])
    .find(
      (n) =>
        n.family === 'IPv4' &&
        !n.internal &&
        /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(n.address)
    )?.address
}
