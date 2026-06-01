import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Video, { OnLoadData, VideoRef } from 'react-native-video';

import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { formatFcfa } from '../../utils/formatPrice';

interface VideoPlayerProps {
  uri: string;
  paused: boolean;
  isActive: boolean;
  productName: string;
  askingPrice: number;
  sellerName: string;
}

function VideoPlayerComponent({
  uri,
  paused,
  isActive,
  productName,
  askingPrice,
  sellerName,
}: VideoPlayerProps) {
  const videoRef = useRef<VideoRef>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const shouldPause = paused || !isActive;

  useEffect(() => {
    if (!isActive && videoRef.current) {
      videoRef.current.seek(0);
    }
  }, [isActive]);

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
  }, [uri]);

  const handleLoad = (_data: OnLoadData) => {
    setIsLoading(false);
    setHasError(false);

    if (!isActive && videoRef.current) {
      videoRef.current.seek(0);
    }
  };

  const handleLoadStart = () => {
    setIsLoading(true);
    setHasError(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <View style={styles.container}>
      <Video
        ref={videoRef}
        source={{ uri }}
        style={styles.video}
        resizeMode="cover"
        repeat
        paused={shouldPause}
        muted={false}
        onLoadStart={handleLoadStart}
        onLoad={handleLoad}
        onError={handleError}
        playInBackground={false}
        playWhenInactive={false}
      />

      <View style={styles.contentOverlay} pointerEvents="none">
        <View style={styles.productBlock}>
          <Text style={styles.seller}>@{sellerName}</Text>
          <Text style={styles.productName}>{productName}</Text>
          <Text style={styles.price}>{formatFcfa(askingPrice)}</Text>
        </View>

        {(isLoading || hasError) && (
          <View style={styles.statePill}>
            {isLoading && !hasError ? (
              <ActivityIndicator color={colors.white} />
            ) : null}
            <Text style={styles.stateText}>
              {hasError
                ? 'Video indisponible. Verifiez la connexion.'
                : 'Chargement de la video...'}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export const VideoPlayer = React.memo(VideoPlayerComponent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.videoBg,
  },
  video: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  contentOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 56,
  },
  productBlock: {
    alignSelf: 'flex-start',
    maxWidth: '82%',
    padding: 14,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
  },
  seller: {
    ...typography.label,
    color: 'rgba(255, 255, 255, 0.82)',
    marginBottom: 6,
  },
  productName: {
    ...typography.title,
    color: colors.white,
    marginBottom: 8,
  },
  price: {
    ...typography.body,
    color: colors.white,
    fontWeight: '700',
  },
  statePill: {
    alignSelf: 'center',
    minHeight: 44,
    maxWidth: '88%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
  },
  stateText: {
    ...typography.caption,
    color: colors.white,
    flexShrink: 1,
  },
});
