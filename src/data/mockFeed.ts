import { Video } from '../types';

const mockSeller = {
  id: 'seller-1',
  username: 'amadou_ba',
  avatarUrl: 'https://i.pravatar.cc/150?u=amadou',
  displayName: 'Amadou Ba',
};

const mockGuarantorUsers = [
  {
    id: 'user-g1',
    username: 'fatou_d',
    avatarUrl: 'https://i.pravatar.cc/150?u=fatou',
    displayName: 'Fatou Diop',
  },
  {
    id: 'user-g2',
    username: 'moussa_k',
    avatarUrl: 'https://i.pravatar.cc/150?u=moussa',
    displayName: 'Moussa Koné',
  },
  {
    id: 'user-g3',
    username: 'aissatou_s',
    avatarUrl: 'https://i.pravatar.cc/150?u=aissatou',
    displayName: 'Aissatou Sow',
  },
];

export const MOCK_FEED_VIDEOS: Video[] = [
  {
    id: 'video-1',
    sellerId: mockSeller.id,
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    productName: 'Boubou wax premium',
    askingPrice: 45000,
    seller: mockSeller,
    guarantors: [
      {
        id: 'g-1',
        userId: mockGuarantorUsers[0].id,
        videoId: 'video-1',
        trustScore: 92,
        user: mockGuarantorUsers[0],
      },
      {
        id: 'g-2',
        userId: mockGuarantorUsers[1].id,
        videoId: 'video-1',
        trustScore: 78,
        user: mockGuarantorUsers[1],
      },
    ],
  },
  {
    id: 'video-2',
    sellerId: mockSeller.id,
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    productName: 'Bracelet touareg argent',
    askingPrice: 28000,
    seller: mockSeller,
    guarantors: [
      {
        id: 'g-3',
        userId: mockGuarantorUsers[2].id,
        videoId: 'video-2',
        trustScore: 85,
        user: mockGuarantorUsers[2],
      },
    ],
  },
  {
    id: 'video-3',
    sellerId: mockSeller.id,
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    productName: 'Théière artisanale',
    askingPrice: 15000,
    seller: mockSeller,
    guarantors: [
      {
        id: 'g-4',
        userId: mockGuarantorUsers[0].id,
        videoId: 'video-3',
        trustScore: 88,
        user: mockGuarantorUsers[0],
      },
      {
        id: 'g-5',
        userId: mockGuarantorUsers[1].id,
        videoId: 'video-3',
        trustScore: 71,
        user: mockGuarantorUsers[1],
      },
      {
        id: 'g-6',
        userId: mockGuarantorUsers[2].id,
        videoId: 'video-3',
        trustScore: 94,
        user: mockGuarantorUsers[2],
      },
    ],
  },
];

export const MOCK_INITIAL_COIN_BALANCE = 5000;
