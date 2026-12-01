import StatusModal from "./StatusModal";

type SuccessModalProps = {
    isVisible: boolean,
    setIsVisible: (val: boolean) => void,
    content: string,
    title?: string,
    buttonText?: string,
}

// Green check version of StatusModal.
function SuccessModal({  title,buttonText = "Done", ...rest }: SuccessModalProps) {
    return <StatusModal variant="success" title={title!} buttonText={buttonText} {...rest} />;
}

export default SuccessModal;
