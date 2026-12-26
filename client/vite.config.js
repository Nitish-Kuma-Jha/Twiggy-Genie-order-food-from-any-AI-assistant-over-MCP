export default {
  esbuild: { jsx: 'automatic' },
  server: { proxy: { '/api': 'http://localhost:3000', '/mcp': 'http://localhost:3000' } }
}
