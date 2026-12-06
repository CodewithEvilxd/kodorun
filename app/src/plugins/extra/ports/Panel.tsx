import React, { useState, useEffect, useCallback, memo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { X, RefreshCw, AlertTriangle, Wifi, Search, ExternalLink } from 'lucide-react-native';
import { innerApi } from '@/plugins/innerApi';
import Header, { useHeaderHeight } from "@/components/Header";
import EmptyStateCard from '@/components/EmptyStateCard';
import NotConnected from '@/components/NotConnected';
import Loading from '@/components/Loading';
import { useSessionRegistryActions } from '@/contexts/SessionRegistry';
import { useTheme } from '@/contexts/ThemeContext';
import { PluginPanelProps } from '../../types';
import { useApi, PortInfo, ApiError } from '@/hooks/useApi';

function PortsPanel({ instanceId, isActive, bottomBarHeight }: PluginPanelProps) {
  const { t } = useTranslation();
  const { colors, fonts, spacing, radius } = useTheme();
  const headerHeight = useHeaderHeight();
  const { ports: portsApi, isConnected } = useApi();
  const { register, unregister } = useSessionRegistryActions();

  const [portsList, setPortsList] = useState<PortInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [killingPorts, setKillingPorts] = useState<Set<number>>(new Set());
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadPorts = useCallback(async () => {
    if (!isConnected) {
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const result = await portsApi.list();
      setPortsList(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : t('ports.errorLoadPorts');
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [isConnected, portsApi]);

  const reconnectRefreshPorts = useCallback(async () => {
    setKillingPorts(new Set());
    try {
      await loadPorts();
    } finally {
      setLoading(false);
      setKillingPorts(new Set());
    }
  }, [loadPorts]);

  useEffect(() => {
    register('ports', {
      sessions: [],
      activeSessionId: null,
      onSessionPress: () => {},
      onSessionClose: () => {},
      onCreateSession: () => {},
      onReconnectRefreshAll: reconnectRefreshPorts,
    });
    return () => unregister('ports');
  }, [reconnectRefreshPorts, register, unregister]);

  useEffect(() => {
    if (isActive && isConnected) loadPorts();
  }, [isActive, isConnected, loadPorts]);

  useEffect(() => {
    if (!isActive || !isConnected) return;
    const interval = setInterval(loadPorts, 10000);
    return () => clearInterval(interval);
  }, [isActive, isConnected, loadPorts]);

  const killPort = async (port: number) => {
    setKillingPorts(prev => new Set(prev).add(port));
    try {
      await portsApi.kill(port);
      setPortsList(prev => prev.filter(p => p.port !== port));
      loadPorts();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : t('ports.errorKillPort');
      Alert.alert(t('common.error'), message);
    } finally {
      setKillingPorts(prev => {
        const next = new Set(prev);
        next.delete(port);
        return next;
      });
    }
  };

  const sortedPorts = [...portsList]
    .sort((a, b) => a.port - b.port)
    .filter(p => !searchQuery.trim() || p.port.toString().includes(searchQuery) || (p.process || '').toLowerCase().includes(searchQuery.toLowerCase()));

  if (!isConnected) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg.base }}>
        <Header title={t('nav.ports')} colors={colors} />
        <NotConnected colors={colors} fonts={fonts} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.ios.groupedBg, position: 'relative' }}>
      <Header
        title={t('nav.ports')}
        colors={colors}
        rightAccessory={
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => { setShowSearch(v => !v); setSearchQuery(''); }} style={{ padding: 8 }}>
              {showSearch ? <X size={18} color={colors.fg.muted} strokeWidth={2} /> : <Search size={18} color={colors.fg.muted} strokeWidth={2} />}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setLoading(true); loadPorts(); }} style={{ padding: 8 }}>
              <RefreshCw size={18} color={colors.fg.muted} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        }
        rightAccessoryWidth={80}
      />

      {/* Search Bar */}
      {showSearch && (
        <View style={{
          paddingHorizontal: spacing[4],
          paddingTop: spacing[2],
          paddingBottom: spacing[2],
        }}>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.ios.cardBg,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: colors.ios.glassBorder,
            borderRadius: 999,
            height: 40,
            paddingHorizontal: spacing[3],
            gap: spacing[2],
          }}>
            <Search size={16} color={colors.fg.default} strokeWidth={2} />
            <TextInput
              style={{
                flex: 1,
                fontSize: 14,
                fontFamily: fonts.sans.regular,
                color: colors.fg.default,
                outline: 'none',
              } as any}
              placeholder={t('ports.searchPlaceholder')}
              placeholderTextColor={colors.fg.subtle}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>
      )}

      {/* Error Banner */}
      {error && (
        <View style={{
          marginHorizontal: spacing[3],
          marginBottom: spacing[2],
          paddingHorizontal: spacing[3],
          paddingVertical: spacing[2],
          backgroundColor: '#ef4444' + '15',
          borderRadius: radius.md,
          flexDirection: 'row',
          alignItems: 'center',
        }}>
          <AlertTriangle size={14} color={'#ef4444'} strokeWidth={2} />
          <Text style={{
            flex: 1,
            marginLeft: spacing[2],
            fontSize: 14,
            fontFamily: fonts.sans.regular,
            color: '#ef4444',
          }}>
            {error}
          </Text>
          <TouchableOpacity onPress={() => setError(null)}>
            <X size={14} color={'#ef4444'} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <Loading />
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: bottomBarHeight + spacing[4], paddingHorizontal: spacing[4], paddingTop: spacing[1], width: '100%', maxWidth: 900, alignSelf: 'center' }}
          showsVerticalScrollIndicator={false}
        >
          {sortedPorts.length === 0 ? (
            <EmptyStateCard
              icon="ports"
              badgeColor={colors.ios.teal}
              title={t('ports.noListeningPorts')}
              subtitle="Start a local server in Terminal or AI to see active listening ports here."
              actionLabel={t('common.refresh', { defaultValue: 'Refresh' })}
              actionIcon="refresh"
              onAction={() => { setLoading(true); loadPorts(); }}
              bottomPadding={bottomBarHeight * 0.25}
            />
          ) : (() => {
            const groups: { process: string; ports: PortInfo[] }[] = [];
            for (const port of sortedPorts) {
              const name = port.process || 'unknown';
              const existing = groups.find(g => g.process === name);
              if (existing) existing.ports.push(port);
              else groups.push({ process: name, ports: [port] });
            }
            return (
              <View style={{ gap: spacing[3] }}>
                {groups.map(group => (
                  <View key={group.process}>
                    <Text style={{
                      fontSize: 12,
                      fontFamily: fonts.sans.semibold,
                      color: colors.fg.subtle,
                      textTransform: 'uppercase',
                      letterSpacing: 0.6,
                      paddingHorizontal: 6,
                      marginBottom: 6,
                    }}>
                      {group.process}
                    </Text>

                    <View style={{
                      backgroundColor: colors.ios.cardBg,
                      borderRadius: 18,
                      borderCurve: 'continuous',
                      borderWidth: StyleSheet.hairlineWidth,
                      borderColor: colors.ios.glassBorder,
                      borderTopColor: colors.ios.glassHighlight,
                      overflow: 'hidden',
                    }}>
                    {group.ports.map((port, portIdx) => (
                      <View
                        key={`${port.port}-${port.pid}-${portIdx}`}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: 14,
                          paddingVertical: 11,
                          borderTopWidth: portIdx === 0 ? 0 : StyleSheet.hairlineWidth,
                          borderTopColor: colors.ios.hairline,
                        }}
                      >
                        <View style={{
                          paddingHorizontal: 9,
                          paddingVertical: 4,
                          borderRadius: 999,
                          backgroundColor: colors.ios.blue + '18',
                          marginRight: 10,
                        }}>
                          <Text style={{
                            fontSize: 12.5,
                            fontFamily: fonts.mono.medium,
                            color: colors.ios.blue,
                          }}>
                            {`:${port.port}`}
                          </Text>
                        </View>

                        <View style={{ flex: 1, minWidth: 0 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                            <Text style={{
                              fontSize: 13,
                              fontFamily: fonts.mono.regular,
                              color: colors.fg.default,
                            }}>
                              {`PID ${port.pid}`}
                            </Text>
                            {port.address ? (
                              <>
                                <Text style={{ fontSize: 11, fontFamily: fonts.mono.regular, color: colors.fg.subtle }}>·</Text>
                                <Text numberOfLines={1} style={{
                                  fontSize: 12,
                                  fontFamily: fonts.mono.regular,
                                  color: colors.fg.subtle,
                                  flexShrink: 1,
                                }}>
                                  {port.address}
                                </Text>
                              </>
                            ) : null}
                          </View>
                        </View>

                        <TouchableOpacity
                          onPress={() => innerApi.openBrowserUrl(`http://localhost:${port.port}`)}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 4,
                            height: 30,
                            paddingHorizontal: 10,
                            borderRadius: 15,
                            backgroundColor: colors.ios.blue + '18',
                            marginLeft: spacing[2],
                          }}
                          hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                        >
                          <ExternalLink size={12} color={colors.ios.blue} strokeWidth={2.2} />
                          <Text style={{ fontSize: 12, fontFamily: fonts.sans.semibold, color: colors.ios.blue }}>
                            Open
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => killPort(port.port)}
                          disabled={killingPorts.has(port.port)}
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 15,
                            backgroundColor: colors.ios.red + '1A',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginLeft: spacing[2],
                          }}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          {killingPorts.has(port.port) ? (
                            <Loading size="small" color={colors.ios.red} />
                          ) : (
                            <X size={14} color={colors.ios.red} strokeWidth={2.3} />
                          )}
                        </TouchableOpacity>
                      </View>
                    ))}
                    </View>
                  </View>
                ))}
              </View>
            );
          })()}
        </ScrollView>
      )}
    </View>
  );
}

export default memo(PortsPanel);
