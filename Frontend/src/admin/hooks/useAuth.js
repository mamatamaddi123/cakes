const useAuth = () => {
  const isAuthenticated = !!localStorage.getItem('admin_token');
  return { isAuthenticated };
};

export default useAuth;
