import StatusModal from "./StatusModal";

// "danger" = red, for destructive actions (delete). "confirm" = green, for normal actions (save).
export type ConfirmVariant = "danger" | "confirm";

type ConfirmModalProps = {
    isVisible: boolean,
    setIsVisible: (val: boolean) => void,
    content: string,
    title: string,
    onConfirm: () => void,
    confirmText?: string,
    cancelText?: string,
    variant?: ConfirmVariant,
}

// StatusModal with Cancel + confirm buttons. onConfirm runs only if the user confirms.
function ConfirmModal({ confirmText = "Confirm", cancelText = "Cancel", variant = "danger", ...rest }: ConfirmModalProps) {
    return <StatusModal variant={variant} buttonText={confirmText} cancelText={cancelText} {...rest} />;
}

export default ConfirmModal;
