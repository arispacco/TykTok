import React, { useCallback, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  ListRenderItem,
  StyleSheet,
  View,
  ViewToken,
} from 'react-native';

import { Video } from '../../types';
import { colors } from '../../theme/colors';
import { VideoFeedItem } from './VideoFeedItem';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface TwoDimensionalFeedProps {
  videos: Video[];
  coinBalance: number;
  coinsLoading?: boolean;
  onSubmitOffer: (videoId: string, offeredPrice: number) => void;
  isSubmitting?: boolean;
}

function TwoDimensionalFeedComponent({
  videos,
  coinBalance,
  coinsLoading,
  onSubmitOffer,
  isSubmitting,
}: TwoDimensionalFeedProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 80,
  }).current;

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    },
  ).current;

  const keyExtractor = useCallback((item: Video) => item.id, []);

  const renderItem: ListRenderItem<Video> = useCallback(
    ({ item, index }) => (
      <VideoFeedItem
        video={item}
        isActive={index === activeIndex}
        itemHeight={SCREEN_HEIGHT}
        coinBalance={coinBalance}
        coinsLoading={coinsLoading}
        onSubmitOffer={onSubmitOffer}
        isSubmitting={isSubmitting}
      />
    ),
    [
      activeIndex,
      coinBalance,
      coinsLoading,
      onSubmitOffer,
      isSubmitting,
    ],
  );

  const getItemLayout = useCallback(
    (_data: ArrayLike<Video> | null | undefined, index: number) => ({
      length: SCREEN_HEIGHT,
      offset: SCREEN_HEIGHT * index,
      index,
    }),
    [],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={videos}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        pagingEnabled
        snapToInterval={SCREEN_HEIGHT}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        windowSize={3}
        removeClippedSubviews
        getItemLayout={getItemLayout}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />
    </View>
  );
}

export const TwoDimensionalFeed = React.memo(TwoDimensionalFeedComponent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.videoBg,
  },
});
