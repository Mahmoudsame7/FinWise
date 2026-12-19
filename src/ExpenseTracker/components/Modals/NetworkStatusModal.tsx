import { useEffect, useState } from "react";
import { onlineManager } from "@tanstack/react-query";
import StatusModal from "./StatusModal";

// Mounted once in App.tsx. Shows "Back online" when the connection returns.
// While offline, OfflineBanner (in the shared Screen header) is shown instead of a modal.
//
// It follows React Query's onlineManager, which gets its state from NetInfo (see queryClient.ts),
// so it appears at the same moment queries start refetching.
function NetworkStatusModal() {
    const [isVisible, setIsVisible] = useState(false);

    // onlineManager starts as online and only reports changes, so this opens only after the app
    // was offline and the connection came back. Going offline again closes it (the banner takes over).
    useEffect(() => onlineManager.subscribe((online) => setIsVisible(online)), []);

    if (!isVisible) {
        return null;
    }

    return (
        <StatusModal
            variant="success"
            isVisible={true}
            setIsVisible={setIsVisible}
            title="Back online"
            content="Your connection is back and your data is being refreshed."
            buttonText="OK"
        />
    );
}

export default NetworkStatusModal;
