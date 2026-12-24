// Pengganti AsyncStorage di browser: API sama (async), isinya localStorage.
export default {
  getItem: async (k) => localStorage.getItem(k),
  setItem: async (k, v) => localStorage.setItem(k, v),
  removeItem: async (k) => localStorage.removeItem(k),
}
