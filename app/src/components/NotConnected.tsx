import React from 'react';
import { Image, Text, View } from 'react-native';
import { ThemeColors } from '@/constants/themes';
import { useTranslation } from 'react-i18next';

interface NotConnectedProps {
  colors: ThemeColors;
  fonts: any;
}

export default function NotConnected({ colors, fonts }: NotConnectedProps) {
  const { t } = useTranslation();

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <View
        style={{
          width: 82,
          height: 82,
          borderRadius: 22,
          borderCurve: 'continuous',
          backgroundColor: colors.ios.cardBg,
          borderWidth: 1,
          borderColor: colors.ios.hairline,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
          overflow: 'hidden',
        }}
      >
        <Image
          source={require('@assets/images/icon.png')}
          style={{ width: 68, height: 68, borderRadius: 17 }}
          resizeMode="contain"
        />
      </View>
      <Text style={{
        fontSize: 20,
        fontFamily: fonts.sans.semibold,
        color: colors.fg.default,
        letterSpacing: -0.3,
      }}>
        {t('notConnected.appName')}
      </Text>
      <Text style={{
        fontSize: 13,
        fontFamily: fonts.sans.regular,
        color: colors.fg.subtle,
        marginTop: 4,
        letterSpacing: -0.1,
      }}>
        {t('notConnected.tagline')}
      </Text>
    </View>
  );
}
