import {
  AndroidImportance,
  IosAuthorizationStatus,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type NotificationPermissionsStatus,
} from 'expo-notifications';
import { Platform, Vibration } from 'react-native';

const CHANNEL_ID = 'avisos';
const VIBRATION_PATTERN = [0, 400, 200, 400];

setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let channelReady = false;

export async function prepareNotifications(): Promise<void> {
  if (Platform.OS !== 'android' || channelReady) return;
  await setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Avisos do PegaBus',
    importance: AndroidImportance.HIGH,
    vibrationPattern: VIBRATION_PATTERN,
    lightColor: '#FFC400',
    sound: 'default',
  });
  channelReady = true;
}

function isGranted(permission: NotificationPermissionsStatus): boolean {
  return (
    permission.granted ||
    permission.ios?.status === IosAuthorizationStatus.PROVISIONAL
  );
}

export type PermissionState = 'granted' | 'denied' | 'undetermined';

export type PermissionInfo = {
  state: PermissionState;
  canAskAgain: boolean;
};

export async function getNotificationPermissionInfo(): Promise<PermissionInfo> {
  const permission = await getPermissionsAsync();
  const state: PermissionState = isGranted(permission)
    ? 'granted'
    : permission.status === 'undetermined'
      ? 'undetermined'
      : 'denied';
  return { state, canAskAgain: permission.canAskAgain };
}

export async function requestNotificationPermission(): Promise<boolean> {
  const current = await getPermissionsAsync();
  if (isGranted(current)) return true;
  if (!current.canAskAgain) return false;
  return isGranted(await requestPermissionsAsync());
}

export async function notifyNow(title: string, body: string): Promise<void> {
  await prepareNotifications();
  await scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: 'default',
      ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
    },
    trigger: null,
  });
  Vibration.vibrate(VIBRATION_PATTERN);
}
