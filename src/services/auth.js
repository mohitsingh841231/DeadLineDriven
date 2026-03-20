export const authStorage = {
  tokenKey: 'authToken',
  userKey: 'authUser',

  saveAuth(authData) {
    if (!authData?.token) return
    localStorage.setItem(this.tokenKey, authData.token)
    localStorage.setItem(this.userKey, JSON.stringify(authData.user || {}))
  },

  getToken() {
    return localStorage.getItem(this.tokenKey)
  },

  getUser() {
    const raw = localStorage.getItem(this.userKey)
    return raw ? JSON.parse(raw) : null
  },

  clear() {
    localStorage.removeItem(this.tokenKey)
    localStorage.removeItem(this.userKey)
  },
}
