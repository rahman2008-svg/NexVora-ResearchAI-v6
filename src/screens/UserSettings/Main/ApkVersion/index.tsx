import { Text, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';

export default function ApkVersion() {
    return (
        <View className="flex flex-row items-end justify-between">
            <Text className="text-sm text-[#A5A9C5] light:text-[#6F6F71]">
                NexVora ResearchAI v{DeviceInfo.getVersion()}
            </Text>
        </View>
    );
}
