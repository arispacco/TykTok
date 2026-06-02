import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Video, { OnLoadData, VideoRef } from 'react-native-video';
import { WebView } from 'react-native-webview';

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

function getYouTubeVideoId(uri: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?.*[?&]?v=([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = uri.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

function getYouTubeHtml(videoId: string, shouldPause: boolean): string {
  const autoplay = shouldPause ? '0' : '1';
  const src =
    `https://www.youtube.com/embed/${videoId}` +
    `?autoplay=${autoplay}&mute=1&playsinline=1&controls=0` +
    `&modestbranding=1&rel=0&loop=1&playlist=${videoId}`;

  return `
    <!doctype html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          html, body, iframe {
            margin: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
            background: #000;
          }
        </style>
      </head>
      <body>
        <iframe
          src="${src}"
          frameborder="0"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen>
        </iframe>
      </body>
    </html>
  `;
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
  const [isReadyForDisplay, setIsReadyForDisplay] = useState(false);
  const shouldPause = paused || !isActive;
  const youtubeVideoId = getYouTubeVideoId(uri);

  useEffect(() => {
    if (!isActive && videoRef.current) {
      videoRef.current.seek(0);
    }
  }, [isActive]);

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    setIsReadyForDisplay(false);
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
    setIsReadyForDisplay(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    setIsReadyForDisplay(false);
  };

  const handleReadyForDisplay = () => {
    setIsLoading(false);
    setIsReadyForDisplay(true);
  };

  return (
    <View style={styles.container}>
      {youtubeVideoId ? (
        <WebView
          key={`${youtubeVideoId}-${shouldPause ? 'paused' : 'playing'}`}
          source={{ html: getYouTubeHtml(youtubeVideoId, shouldPause) }}
          style={styles.video}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          androidLayerType="hardware"
          scrollEnabled={false}
          bounces={false}
          pointerEvents="none"
          onLoadStart={handleLoadStart}
          onLoadEnd={handleReadyForDisplay}
          onError={handleError}
        />
      ) : (
        <Video
          ref={videoRef}
          source={{ uri }}
          style={styles.video}
          resizeMode="cover"
          repeat
          paused={shouldPause}
          muted={false}
          useTextureView
          shutterColor={colors.videoBg}
          onLoadStart={handleLoadStart}
          onLoad={handleLoad}
          onError={handleError}
          onReadyForDisplay={handleReadyForDisplay}
          playInBackground={false}
          playWhenInactive={false}
        />
      )}

      <View style={styles.contentOverlay} pointerEvents="box-none">
        <View style={styles.productBlock}>
          <Text style={styles.seller}>@{sellerName}</Text>
          <Text style={styles.productName}>{productName}</Text>
          <Text style={styles.price}>{formatFcfa(askingPrice)}</Text>
        </View>

        {(isLoading || hasError || !isReadyForDisplay) && (
          <View style={styles.statePill}>
            {(isLoading || !isReadyForDisplay) && !hasError ? (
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
