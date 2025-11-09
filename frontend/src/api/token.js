let accessTokenInMemory = null;

export const getAccessToken = () =>
  accessTokenInMemory || localStorage.getItem('accessToken') || null;

export const setAccessToken = (token) => {
  accessTokenInMemory = token || null;
  if (token) localStorage.setItem('accessToken', token);
  else localStorage.removeItem('accessToken');
};
