import { create } from "zustand";
import { ConfirmVariant } from "./ConfirmModal";

// Every modal name ModalsManager knows about. Add a name here when you add a new case to its switch.
// show() only accepts these names, so a typo like show("loginFaliure") is a type error.
export type ModalName = "failure" | "transactionSuccess" | "confirm";

type ModalStore = {
    // Name of the modal currently on screen, or null when no modal is open.
    openModal: ModalName | null;

    title: string | null;

    message: string | null;
    // Runs once after the open modal has closed (e.g. navigation.goBack()).
    onClose: (() => void) | null;
    // Only for the "confirm" modal: runs when the user presses the confirm button.
    onConfirm: (() => void) | null;
    // Label of the confirm button (e.g. "Delete").
    confirmText: string | null;
    // Colour of the confirm modal: "danger" (red) or "confirm" (green).
    confirmVariant: ConfirmVariant;
    // Opens the modal with this name. onClose is optional.
    show: (name: ModalName, message: string, title: string,onClose?: () => void) => void;
    // Opens the confirm modal; onConfirm runs only if the user confirms.
    confirm: (title: string, message: string, onConfirm: () => void, confirmText?: string, variant?: ConfirmVariant) => void;
    // Closes the open modal, then runs its onClose.
    close: () => void;
};

export const useModalStore = create<ModalStore>((set, get) => ({
    openModal: null,
    message: null,
    title: null,
    onClose: null,
    onConfirm: null,
    confirmText: null,
    confirmVariant: "danger",
    show: (name, message, title,onClose) => set({ openModal: name, message: message,title: title, onClose: onClose ?? null }),
    confirm: (title, message, onConfirm, confirmText, variant) => set({ openModal: "confirm", title, message, onConfirm, confirmText: confirmText ?? null, confirmVariant: variant ?? "danger", onClose: null }),
    close: () => {
        const onClose = get().onClose;
        set({ openModal: null, message: null, onClose: null, title: null, onConfirm: null, confirmText: null });
        onClose?.();
    },
}));
