import { WifiSquare } from "iconsax-react-nativejs";
import EmptyState from "./EmptyState";
import { useColors } from "../utilities/Colors";

type OfflineEmptyStateProps = {
    // What is missing, e.g. "Your transactions". Defaults to "This".
    subject?: string;
};

// Shown where a list or chart would be, when the app is offline and this data was never loaded on
// the device. The query refetches by itself when the connection is back, replacing this.
function OfflineEmptyState({ subject = "This" }: OfflineEmptyStateProps) {
    const Colors = useColors();
    return (
        <EmptyState
            icon={<WifiSquare size={40} color={Colors.DarkGreen} />}
            title="Not available offline"
            message={`${subject} hasn't been loaded on this device yet. It will appear when you're back online.`}
        />
    );
}

export default OfflineEmptyState;
