import React, { useCallback, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Video } from '../../types';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { formatFcfa } from '../../utils/formatPrice';
import { PrimaryButton } from '../ui/PrimaryButton';

const THUMB_SIZE = 28;
const TRACK_HEIGHT = 8;
const MIN_PRICE_RATIO = 0.5;

interface FlashSaleSliderProps {
  video: Video;
  onSubmitOffer: (offeredPrice: number) => void;
  isSubmitting?: boolean;
}

function FlashSaleSliderComponent({
  video,
  onSubmitOffer,
  isSubmitting = false,
}: FlashSaleSliderProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const minPrice = Math.round(video.askingPrice * MIN_PRICE_RATIO);
  const maxPrice = video.askingPrice;

  const thumbX = useSharedValue(0);
  const startX = useSharedValue(0);

  const priceRange = maxPrice - minPrice;

  const getPriceFromPosition = useCallback(
    (x: number) => {
      if (trackWidth <= THUMB_SIZE) {
        return maxPrice;
      }
      const ratio = Math.min(
        1,
        Math.max(0, x / (trackWidth - THUMB_SIZE)),
      );
      return Math.round(minPrice + ratio * priceRange);
    },
    [trackWidth, minPrice, maxPrice, priceRange],
  );

  const [displayPrice, setDisplayPrice] = useState(maxPrice);

  const updateDisplayPrice = useCallback(
    (x: number) => {
      setDisplayPrice(getPriceFromPosition(x));
    },
    [getPriceFromPosition],
  );

  const onTrackLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    setTrackWidth(width);
    thumbX.value = width - THUMB_SIZE;
    setDisplayPrice(maxPrice);
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startX.value = thumbX.value;
    })
    .onUpdate(e => {
      const maxX = trackWidth - THUMB_SIZE;
      const next = Math.min(maxX, Math.max(0, startX.value + e.translationX));
      thumbX.value = next;
      runOnJS(updateDisplayPrice)(next);
    })
    .onEnd(() => {
      thumbX.value = withSpring(thumbX.value);
    });

  const fillStyle = useAnimatedStyle(() => ({
    width: thumbX.value + THUMB_SIZE / 2,
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

  const handleSubmit = useCallback(() => {
    onSubmitOffer(displayPrice);
  }, [displayPrice, onSubmitOffer]);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Marché Flash</Text>
      <Text style={styles.productName}>{video.productName}</Text>
      <Text style={styles.askingLabel}>
        Prix demandé : {formatFcfa(video.askingPrice)}
      </Text>

      <Text style={styles.offerLabel}>Votre offre</Text>
      <Text style={styles.offerPrice}>{formatFcfa(displayPrice)}</Text>

      <View style={styles.sliderWrapper} onLayout={onTrackLayout}>
        <View style={styles.track}>
          <Animated.View style={[styles.fill, fillStyle]} />
        </View>
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.thumb, thumbStyle]} />
        </GestureDetector>
      </View>

      <View style={styles.rangeLabels}>
        <Text style={styles.rangeText}>{formatFcfa(minPrice)}</Text>
        <Text style={styles.rangeText}>{formatFcfa(maxPrice)}</Text>
      </View>

      <PrimaryButton
        title="Valider l'offre"
        onPress={handleSubmit}
        loading={isSubmitting}
        style={styles.submitButton}
      />
    </View>
  );
}

export const FlashSaleSlider = React.memo(FlashSaleSliderComponent);

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  sectionTitle: {
    ...typography.title,
    marginBottom: 8,
  },
  productName: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 4,
  },
  askingLabel: {
    ...typography.label,
    marginBottom: 20,
  },
  offerLabel: {
    ...typography.label,
    marginBottom: 4,
  },
  offerPrice: {
    ...typography.heroNumber,
    color: colors.primary,
    marginBottom: 20,
  },
  sliderWrapper: {
    height: THUMB_SIZE + 16,
    justifyContent: 'center',
    marginBottom: 8,
  },
  track: {
    height: TRACK_HEIGHT,
    backgroundColor: colors.border,
    borderRadius: TRACK_HEIGHT / 2,
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.primary,
    borderRadius: TRACK_HEIGHT / 2,
  },
  thumb: {
    position: 'absolute',
    top: (TRACK_HEIGHT - THUMB_SIZE) / 2 + 4,
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.white,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  rangeText: {
    ...typography.caption,
  },
  submitButton: {
    marginTop: 8,
  },
});
