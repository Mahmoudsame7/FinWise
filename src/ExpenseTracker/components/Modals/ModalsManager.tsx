import FailureModal from "./FailureModal";
import SuccessModal from "./SuccessModal";
import ConfirmModal from "./ConfirmModal";
import { useModalStore } from "./useModalStore";

// Mounted once in App.tsx, so its modals can appear over any screen.
function ModalsManager() {
    const { openModal, close,message,title,onConfirm,confirmText,confirmVariant } = useModalStore();

    // Pick the modal to draw based on the name that was passed to show().
    switch (openModal) {
        // Step 3 adds the first case:
        case "failure":
            return <FailureModal isVisible={true} setIsVisible={close}  content={message!} title={title!}/>;

        case "transactionSuccess":
            return <SuccessModal isVisible={true} setIsVisible={close} content={message!} title={title!} />;

        case "confirm":
            return <ConfirmModal isVisible={true} setIsVisible={close} content={message!} title={title!} onConfirm={onConfirm!} confirmText={confirmText ?? undefined} variant={confirmVariant} />;

        default:
            // No modal open (or an unknown name): draw nothing.
            return null;
    }
}

export default ModalsManager;
