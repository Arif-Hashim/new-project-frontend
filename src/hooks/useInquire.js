import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { servicesApi } from '../api/marketplaceApi.js';
import { errMsg } from '../api/axiosClient.js';

/** Opens a chat pre-filled with a structured service_offer card. */
export default function useInquire() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: async (service) => {
      const res = await servicesApi.inquire(service._id);
      return { ...res, service };
    },
    onSuccess: ({ conversationId, offerCard, service }) => {
      const other = service.provider;
      navigate(`/messages?c=${conversationId}`, {
        state: {
          offer: offerCard,
          draft: `Hi, I'm interested in "${service.title}". Is it available?`,
          conversation: { _id: conversationId, other, unreadCount: 0 },
        },
      });
    },
    onError: (e) => toast.error(errMsg(e)),
  });
}

