import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { usersApi } from '../api/usersApi.js';
import { authApi } from '../api/authApi.js';
import { errMsg } from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';

export function useRoleProfile(username) {
  return useQuery({ queryKey: ['profile', username], queryFn: () => usersApi.get(username), enabled: Boolean(username) });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const { updateUser } = useAuth();
  return useMutation({
    mutationFn: (formData) => authApi.updateProfile(formData),
    onSuccess: ({ user }) => {
      updateUser(user);
      qc.invalidateQueries({ queryKey: ['profile'] });
      qc.invalidateQueries({ queryKey: ['users'] });
      toast.success('Profile updated');
    },
    onError: (e) => toast.error(errMsg(e)),
  });
}

export function useSetAvailability() {
  const qc = useQueryClient();
  const { updateUser } = useAuth();
  return useMutation({
    mutationFn: (status) => authApi.setAvailability(status),
    onSuccess: ({ user }) => { updateUser(user); qc.invalidateQueries({ queryKey: ['profile'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
}
