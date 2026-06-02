import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  LayoutChangeEvent,
  ListRenderItem,
  StyleSheet,
  View,
  ViewToken,
} from 'react-native';

import { Video } from '../../types';
import { colors } from '../../theme/colors';
import { VideoFeedItem } from './VideoFeedItem';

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
  const [feedHeight, setFeedHeight] = useState(0);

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

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    setFeedHeight(event.nativeEvent.layout.height);
  }, []);

  const renderItem: ListRenderItem<Video> = useCallback(
    ({ item, index }) => (
      <VideoFeedItem
        video={item}
        isActive={index === activeIndex}
        itemHeight={feedHeight}
        coinBalance={coinBalance}
        coinsLoading={coinsLoading}
        onSubmitOffer={onSubmitOffer}
        isSubmitting={isSubmitting}
      />
    ),
    [
      activeIndex,
      feedHeight,
      coinBalance,
      coinsLoading,
      onSubmitOffer,
      isSubmitting,
    ],
  );

  const getItemLayout = useCallback(
    (_data: ArrayLike<Video> | null | undefined, index: number) => ({
      length: feedHeight,
      offset: feedHeight * index,
      index,
    }),
    [feedHeight],
  );

  return (
    <View style={styles.container} onLayout={handleLayout}>
      {feedHeight > 0 ? (
        <FlatList
          data={videos}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          pagingEnabled
          snapToInterval={feedHeight}
          snapToAlignment="start"
          disableIntervalMomentum
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          windowSize={3}
          initialNumToRender={1}
          maxToRenderPerBatch={1}
          getItemLayout={getItemLayout}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
      ) : null}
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
