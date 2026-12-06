const nextConfig = {
  // pg adalah modul node.js, biarkan dimuat langsung oleh server
  serverExternalPackages: ['pg'],
  poweredByHeader: false,
  experimental: {
    // form dokter mengirim foto lewat server action. batas ini harus lebih besar dari batas foto di lib/konstanta.js
        serverActions: { bodySizeLimit: '6mb' },
  },
  // foto dokter yang diunggah setelah build dilayani oleh route api (file yang sudah ada tetap langsung dari public)
  async rewrites() {
    return [{ source: '/uploads/dokter/:nama', destination: '/api/foto-dokter/:nama' }];
  },
};

export default nextConfig;