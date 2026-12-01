import StatusModal from "./StatusModal";

type LoginFailureModalProps = {
    isVisible: boolean,
    setIsVisible: (val: boolean) => void,
    content: string,
    title?: string,
    buttonText?: string,
}

// Red "!" version of StatusModal.
function FailureModal({ title, buttonText = "Try again", ...rest }: LoginFailureModalProps) {
    return <StatusModal variant="error" title={title!} buttonText={buttonText} {...rest} />;
}

export default FailureModal;
