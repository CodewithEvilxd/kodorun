import * as FileSystem from "expo-file-system/legacy";

export interface VoiceRecordingHandle {
  stop: () => Promise<string | null>;
}

/**
 * Starts a metered microphone recording with lazy expo-av loading so startup
 * never triggers eager native/deprecation overhead unless voice input is used.
 */
export async function startVoiceRecording(
  onStatus: (durationMillis: number, metering?: number) => void,
  onPermissionDenied?: () => void,
): Promise<VoiceRecordingHandle | null> {
  const { Audio } = await import("expo-av");
  const permission = await Audio.requestPermissionsAsync();
  if (!permission.granted) {
    onPermissionDenied?.();
    return null;
  }

  await Audio.setAudioModeAsync({
    allowsRecordingIOS: true,
    playsInSilentModeIOS: true,
  });

  const recording = new Audio.Recording();
  recording.setProgressUpdateInterval(100);
  recording.setOnRecordingStatusUpdate((status) => {
    if (!status.isRecording) {
      onStatus(status.durationMillis ?? 0, undefined);
      return;
    }
    onStatus(
      status.durationMillis ?? 0,
      typeof status.metering === "number" ? status.metering : undefined,
    );
  });

  await recording.prepareToRecordAsync({
    ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
    isMeteringEnabled: true,
  });
  await recording.startAsync();

  let stopped = false;
  return {
    stop: async () => {
      if (stopped) return recording.getURI();
      stopped = true;
      try {
        await recording.stopAndUnloadAsync();
      } catch {
        // Ignore stop errors if recording already ended.
      }
      recording.setOnRecordingStatusUpdate(null);
      const uri = recording.getURI();
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
        });
      } catch {
        // Ignore audio mode restore errors.
      }
      return uri;
    },
  };
}

/**
 * Reads a recorded audio file as base64 and sends it to the transcription endpoint.
 */
export async function transcribeRecordingUri(endpoint: string, uri: string): Promise<string> {
  const audioBase64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ audio: audioBase64 }),
  });
  if (!res.ok) {
    throw new Error(`Transcription failed (${res.status})`);
  }
  const data = (await res.json()) as { text?: string };
  return (data.text || "").trim();
}
