export const authApi = {
  login: async (email: string, _password: string) => {
    await new Promise((r) => setTimeout(r, 600));
    const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    return {
      user:         { id: 'u1', email, name, role: 'admin' as const, tenantId: 't1' },
      token:        'mock_jwt_' + Date.now(),
      refreshToken: 'mock_refresh',
      tenant:       { id: 't1', name: 'Demo Corp', branding: { primaryColor: '#1A3C5E', secondaryColor: '#2980B9', fontFamily: 'Inter' } },
    };
  },
  logout: async () => {},
  verifyToken: async () => null,
};
