import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Video, { OnLoadData, VideoRef } from 'react-native-video';

import { colors } from '../../theme/colors';

interface VideoPlayerProps {
  uri: string;
  paused: boolean;
  isActive: boolean;
}

function VideoPlayerComponent({ uri, paused, isActive }: VideoPlayerProps) {
  const videoRef = useRef<VideoRef>(null);
  const shouldPause = paused || !isActive;

  useEffect(() => {
    if (!isActive && videoRef.current) {
      videoRef.current.seek(0);
    }
  }, [isActive]);

  const handleLoad = (_data: OnLoadData) => {
    if (!isActive && videoRef.current) {
      videoRef.current.seek(0);
    }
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
        onLoad={handleLoad}
        playInBackground={false}
        playWhenInactive={false}
      />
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
});
