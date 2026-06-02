import React, { useCallback, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Video } from '../../types';
import { colors } from '../../theme/colors';
import { ActionScreen } from '../action/ActionScreen';
import { VideoPlayer } from './VideoPlayer';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SPRING_CONFIG = { damping: 20, stiffness: 200 };

interface VideoFeedItemProps {
  video: Video;
  isActive: boolean;
  itemHeight: number;
  coinBalance: number;
  coinsLoading?: boolean;
  onSubmitOffer: (videoId: string, offeredPrice: number) => void;
  isSubmitting?: boolean;
}

function VideoFeedItemComponent({
  video,
  isActive,
  itemHeight,
  coinBalance,
  coinsLoading,
  onSubmitOffer,
  isSubmitting,
}: VideoFeedItemProps) {
  const translateX = useSharedValue(-SCREEN_WIDTH);
  const dragStartX = useSharedValue(-SCREEN_WIDTH);
  const [paused, setPaused] = useState(false);

  const setPausedState = useCallback((value: boolean) => {
    setPaused(value);
  }, []);

  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .failOffsetY([-20, 20])
    .onStart(() => {
      dragStartX.value = translateX.value;
    })
    .onUpdate(e => {
      const next = dragStartX.value + e.translationX;
      translateX.value = Math.min(0, Math.max(-SCREEN_WIDTH, next));
    })
    .onEnd(e => {
      const mid = -SCREEN_WIDTH / 2;
      const openByPosition = translateX.value > mid;
      const openByVelocity = e.velocityX > 800;
      const closeByVelocity = e.velocityX < -800;

      const shouldOpen =
        (openByPosition || openByVelocity) && !closeByVelocity;

      if (shouldOpen) {
        translateX.value = withSpring(0, SPRING_CONFIG);
        runOnJS(setPausedState)(true);
      } else {
        translateX.value = withSpring(-SCREEN_WIDTH, SPRING_CONFIG);
        runOnJS(setPausedState)(false);
      }
    });

  const overlayStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleSubmitOffer = useCallback(
    (offeredPrice: number) => {
      onSubmitOffer(video.id, offeredPrice);
    },
    [onSubmitOffer, video.id],
  );

  return (
    <GestureDetector gesture={panGesture}>
      <View style={[styles.container, { height: itemHeight }]}>
      <VideoPlayer
        uri={video.videoUrl}
        paused={paused}
        isActive={isActive}
        productName={video.productName}
        askingPrice={video.askingPrice}
        sellerName={video.seller.username}
      />

        <Animated.View
          style={[styles.overlay, overlayStyle]}
          pointerEvents="box-none">
          <View style={styles.panel}>
            <ActionScreen
              video={video}
              coinBalance={coinBalance}
              coinsLoading={coinsLoading}
              onSubmitOffer={handleSubmitOffer}
              isSubmitting={isSubmitting}
            />
          </View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

export const VideoFeedItem = React.memo(VideoFeedItemComponent);

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    backgroundColor: colors.videoBg,
    overflow: 'hidden',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  panel: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
    overflow: 'hidden',
  },
});
