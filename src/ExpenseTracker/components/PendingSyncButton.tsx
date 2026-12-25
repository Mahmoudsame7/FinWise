import { TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Refresh2 } from "iconsax-react-nativejs";
import { usePendingTransactions } from "../hooks/useOutbox";
import { MainTabParamList } from "../navigator/types";
import { useColors } from "../utilities/Colors";

// Header icon that opens the Pending Transactions screen. Disabled when everything is sent.
function PendingSyncButton() {
    const Colors = useColors();
    const navigation = useNavigation<NativeStackNavigationProp<MainTabParamList>>();
    const count = usePendingTransactions().length;
    const isDisabled = count === 0;

    return (
        <TouchableOpacity
            onPress={() => navigation.navigate("PendingTransactions")}
            disabled={isDisabled}
            accessibilityRole="button"
            accessibilityLabel={isDisabled ? "No pending transactions" : `Pending transactions, ${count}`}
            accessibilityState={{ disabled: isDisabled }}
            style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: Colors.LightGreen,
                justifyContent: "center",
                alignItems: "center",
                opacity: isDisabled ? 0.4 : 1,
            }}
        >
            {/* Same black as the notification icon beside it, in both themes */}
            <Refresh2 size={18} color="black" />
        </TouchableOpacity>
    );
}

export default PendingSyncButton;
